/**
 * Break-even report: P&L movements per account for the period (posted
 * ledger, closing journals left out), each account's stored cost behaviour
 * or the subtype suggestion, optionally narrowed to one dimension weighted
 * by its allocation share.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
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

import { labelTemplateAccounts } from "@/chart-of-accounts/templates/labels";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getDocumentAccess } from "@/finance/document-company-scope";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import {
  accountingDimensions,
  journalLineDimensions,
} from "../../dimensions/db";
import { LineType } from "../../enum";
import { formatAccountingDateInput } from "../../shared/calendar-date";
import {
  accountingDay,
  nextAccountingDay,
} from "../../shared/journal-validation";
import {
  findLedgerReportCompany,
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "../../shared/report-currency";
import {
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import { accountCostProfiles } from "../db";
import { scopedTranslation } from "../i18n";
import { computeBreakEven } from "../model";
import type {
  BreakEvenDashboardResponse,
  BreakEvenReportRequest,
  BreakEvenReportResponse,
} from "./definition";
import { breakEvenDashboard } from "./layout";

export class BreakEvenReportRepository {
  static async openDashboard(
    data: BreakEvenReportRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BreakEvenDashboardResponse>> {
    const report = await this.calculate(data, user.id, logger, locale);
    if (!report.success) {
      return report;
    }
    const access = await getDocumentAccess(user.id, {
      companyId: data.companyId,
    });
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: breakEvenDashboard,
      title: scopedTranslation.scopedT(locale).t("report.title"),
      companyId: data.companyId,
      canShare: access?.canManage === true,
      defaultRange: {
        from: new Date(report.data.fromResponse),
        to: nextAccountingDay(new Date(report.data.toResponse)),
      },
      sourceParams: {
        ...(data.currency ? { breakEvenCurrency: data.currency } : {}),
        ...(data.dimensionId ? { breakEvenDimension: data.dimensionId } : {}),
      },
      defaultSourceParams: {
        breakEvenReportRange: true,
        ...(data.unitsSold ? { breakEvenUnitsSold: data.unitsSold } : {}),
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async calculate(
    data: BreakEvenReportRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BreakEvenReportResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.selectCompany"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const today = new Date();
      const fromDate = accountingDay(
        data.from
          ? new Date(data.from)
          : new Date(Date.UTC(today.getUTCFullYear(), 0, 1)),
      );
      const toDate = accountingDay(data.to ? new Date(data.to) : today);
      if (toDate.getTime() < fromDate.getTime()) {
        return fail({
          message: t("errors.invalidRange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const computed = await db.transaction(
        async (tx) => {
          if (data.dimensionId) {
            const [dimension] = await tx
              .select({ id: accountingDimensions.id })
              .from(accountingDimensions)
              .where(
                and(
                  eq(accountingDimensions.id, data.dimensionId),
                  eq(accountingDimensions.companyId, company.id),
                ),
              )
              .limit(1);
            if (!dimension) {
              return "dimension" as const;
            }
          }
          const conditions = [
            ...ledgerProfitLossConditions(
              company.id,
              fromDate,
              nextAccountingDay(toDate),
            ),
            excludeAnnualClosingJournals(),
            excludeAnnualOpeningBridgeLines(),
          ];
          const scope = await resolveLedgerReportScope(
            company.currency,
            conditions,
            data.currency,
            tx,
          );
          if (!scope) {
            return "currency" as const;
          }
          if (scope.filterCurrency) {
            conditions.push(
              eq(journalEntryLines.currency, scope.filterCurrency),
            );
          }
          const lineAmount = scope.useFunctionalAmount
            ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
            : sql`${journalEntryLines.amount}`;
          const weighted = data.dimensionId
            ? sql`(${lineAmount} * ${journalLineDimensions.percentage} / 100.0)`
            : lineAmount;
          const debitUnits = sql<string>`(
            sum(case
              when ${journalEntryLines.type} = ${LineType.DEBIT} then ${weighted}
              when ${journalEntryLines.type} = ${LineType.CREDIT} then -${weighted}
              else 0 end) * 10000
          )::numeric(30, 0)`;

          const base = tx
            .select({
              accountId: accountNodes.id,
              code: accountNodes.code,
              name: accountNodes.name,
              type: accountNodes.type,
              subtype: accountNodes.subtype,
              costBehavior: accountCostProfiles.costBehavior,
              costClass: accountCostProfiles.costClass,
              debitUnits,
            })
            .from(journalEntryLines)
            .innerJoin(
              journalEntries,
              eq(journalEntryLines.journalEntryId, journalEntries.id),
            )
            .innerJoin(
              accountNodes,
              eq(journalEntryLines.accountId, accountNodes.id),
            )
            .leftJoin(
              accountCostProfiles,
              and(
                eq(accountCostProfiles.accountId, accountNodes.id),
                eq(accountCostProfiles.companyId, company.id),
              ),
            );
          const scoped = data.dimensionId
            ? base.innerJoin(
                journalLineDimensions,
                and(
                  eq(
                    journalLineDimensions.journalEntryLineId,
                    journalEntryLines.id,
                  ),
                  eq(journalLineDimensions.companyId, company.id),
                  eq(journalLineDimensions.dimensionId, data.dimensionId),
                ),
              )
            : base;
          const rows = await scoped
            .where(and(...conditions))
            .groupBy(
              accountNodes.id,
              accountNodes.code,
              accountNodes.name,
              accountNodes.type,
              accountNodes.subtype,
              accountCostProfiles.costBehavior,
              accountCostProfiles.costClass,
            )
            .orderBy(accountNodes.code);
          return {
            reportCurrency: scope.reportCurrency,
            rows,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (computed === "dimension") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (computed === "currency") {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const result = computeBreakEven(
        labelTemplateAccounts(company, computed.rows, locale).map((row) => ({
          ...row,
          debitUnits: BigInt(row.debitUnits),
        })),
        data.unitsSold ?? null,
      );
      return success({
        reportCompanyName: company.name,
        reportCurrency: computed.reportCurrency,
        fromResponse: formatAccountingDateInput(fromDate) ?? "",
        toResponse: formatAccountingDateInput(toDate) ?? "",
        ...result,
      });
    } catch (error) {
      logger.error("Break-even report failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
