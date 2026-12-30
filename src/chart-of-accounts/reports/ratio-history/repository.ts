import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { nextAccountingDay } from "../../shared/journal-validation";
import type { LedgerTransaction } from "../../shared/ledger-write";
import { findLedgerReportCompany } from "../../shared/report-currency";
import { financialRatioSnapshots } from "./db";
import type {
  RatioHistoryDashboardResponse,
  RatioHistoryRequest,
  RatioHistoryResponse,
} from "./definition";
import { RatioPeriodKind, type RatioPeriodKindValue } from "./enum";
import { scopedTranslation } from "./i18n";
import { ratioHistoryDashboard } from "./layout";
import {
  AMOUNT_KEYS,
  compareSeries,
  periodSpans,
  RATIO_FORMULA_VERSION,
  RATIO_KEYS,
  RATIO_POLARITY,
  RATIO_UNIT,
} from "./model";
import { loadPeriodRatios, type PeriodRatios } from "./server";

export function spanKind(
  kind: RatioPeriodKindValue,
): "year" | "quarter" | "month" {
  return kind === RatioPeriodKind.QUARTER
    ? "quarter"
    : kind === RatioPeriodKind.MONTH
      ? "month"
      : "year";
}

export function canManageRatios(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

export interface RatioHistoryData {
  currency: string;
  periods: PeriodRatios[];
}

/** Ratios of the requested periods, or null when the books mix currencies. */
export async function loadRatioHistory(
  tx: LedgerTransaction,
  company: { id: string; currency: string | null },
  kind: RatioPeriodKindValue,
  count: number,
  disclaimer: string,
  range?: { from: string; to: string },
): Promise<RatioHistoryData | null> {
  const today = new Date().toISOString().slice(0, 10);
  const end = range && range.to < today ? range.to : today;
  const spans = periodSpans(spanKind(kind), count, end).flatMap((span) =>
    range && span.end < range.from
      ? []
      : [
          {
            ...span,
            ...(range && span.start < range.from
              ? { start: range.from, partial: true }
              : {}),
          },
        ],
  );
  return loadPeriodRatios(tx, company, spans, disclaimer);
}

export class RatioHistoryRepository {
  static async openDashboard(
    data: RatioHistoryRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RatioHistoryDashboardResponse>> {
    const report = await this.history(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const first = report.data.columns[0];
    const last = report.data.columns.at(-1);
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: ratioHistoryDashboard,
      title: scopedTranslation.scopedT(locale).t("history.title"),
      companyId: data.companyId,
      canShare: report.data.canManage,
      defaultRange:
        first && last
          ? {
              from: new Date(first.start),
              to: nextAccountingDay(new Date(last.end)),
            }
          : undefined,
      sourceParams: {
        ratioHistoryKind: data.periodKind,
        ratioHistoryPeriods: data.periods,
      },
      defaultSourceParams: { ratioHistoryReportRange: true },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async history(
    data: RatioHistoryRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    range?: { from: string; to: string },
  ): Promise<ResponseType<RatioHistoryResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const history = await db.transaction(
        (tx) =>
          loadRatioHistory(
            tx,
            company,
            data.periodKind,
            data.periods,
            t("history.disclaimer"),
            range,
          ),
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
      if (!history) {
        return fail({
          message: t("history.errors.mixedCurrencies"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const ends = history.periods.map((period) => period.span.end);
      const snapshots =
        ends.length > 0
          ? await db
              .select()
              .from(financialRatioSnapshots)
              .where(
                and(
                  eq(financialRatioSnapshots.companyId, data.companyId),
                  eq(financialRatioSnapshots.periodKind, data.periodKind),
                  eq(
                    financialRatioSnapshots.formulaVersion,
                    RATIO_FORMULA_VERSION,
                  ),
                  inArray(financialRatioSnapshots.periodEnd, ends),
                ),
              )
          : [];
      const snapshotByEnd = new Map(
        snapshots.map((row) => [row.periodEnd, row]),
      );

      return success({
        currency: history.currency,
        formulaVersion: RATIO_FORMULA_VERSION,
        canManage: canManageRatios(member.data.role),
        columns: history.periods.map((period) => ({
          label: period.span.label,
          start: period.span.start,
          end: period.span.end,
          partial: period.span.partial,
          empty: period.empty,
          savedAt:
            snapshotByEnd
              .get(period.span.end)
              ?.createdAt.toISOString()
              .slice(0, 10) ?? null,
        })),
        ratios: RATIO_KEYS.map((key) => {
          const values = history.periods.map((period) =>
            period.empty ? null : period.ratios[key],
          );
          return {
            key,
            unit: RATIO_UNIT[key],
            higherIsBetter: RATIO_POLARITY[key] === 1,
            values,
            saved: history.periods.map(
              (period) =>
                snapshotByEnd.get(period.span.end)?.ratios[key] ?? null,
            ),
            ...compareSeries(values, RATIO_POLARITY[key]),
          };
        }),
        amounts: AMOUNT_KEYS.map((key) => ({
          key,
          values: history.periods.map((period) => period.amounts[key]),
        })),
      });
    } catch (error) {
      logger.error("Failed to load the ratio history", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
