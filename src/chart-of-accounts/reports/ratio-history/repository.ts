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
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import type { LedgerTransaction } from "../../shared/ledger-write";
import { findLedgerReportCompany } from "../../shared/report-currency";
import { financialRatioSnapshots } from "./db";
import type { RatioHistoryRequest, RatioHistoryResponse } from "./definition";
import { RatioPeriodKind, type RatioPeriodKindValue } from "./enum";
import { scopedTranslation } from "./i18n";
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
): Promise<RatioHistoryData | null> {
  const today = new Date().toISOString().slice(0, 10);
  return loadPeriodRatios(
    tx,
    company,
    periodSpans(spanKind(kind), count, today),
    disclaimer,
  );
}

export class RatioHistoryRepository {
  static async history(
    data: RatioHistoryRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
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
