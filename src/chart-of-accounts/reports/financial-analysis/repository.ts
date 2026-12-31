/**
 * Chart of Accounts — Financial Analysis & Ratios Repository
 * Computes deterministic liquidity, profitability, leverage, efficiency, DuPont ROE,
 * common-size vertical analysis, and draft health scores in a single read-only repeatable-read tx.
 */

import "server-only";

import { and, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { AccountType, ledgerEntryStatuses } from "../../enum";
import {
  accountingDay,
  nextAccountingDay,
} from "../../shared/journal-validation";
import type { LedgerTransaction } from "../../shared/ledger-write";
import {
  findLedgerReportCompany,
  ledgerNetDebitUnits,
  type LedgerReportCurrencyScope,
  resolveLedgerReportScope,
} from "../../shared/report-currency";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
  isAnnualOpeningJournal,
} from "../../year-end/report-ledger";
import type {
  FinancialAnalysisRequestOutput,
  FinancialAnalysisResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { financialAnalysisDashboard } from "./layout";
import {
  computeFinancialAnalysis,
  inclusivePeriodDays,
  type LedgerAccountUnits,
  priorYearEquivalentDate,
} from "./model";

export interface AggregatedAccountRow {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  debitUnits: string;
  foreignSummary: string | null;
}

export async function aggregateAccounts(
  tx: LedgerTransaction,
  conditions: SQL[],
  scope: LedgerReportCurrencyScope,
): Promise<AggregatedAccountRow[]> {
  return tx
    .select({
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
      debitUnits: ledgerNetDebitUnits(scope),
      foreignSummary: scope.useFunctionalAmount
        ? sql<
            string | null
          >`string_agg(distinct case when ${journalEntryLines.currency} <> ${scope.reportCurrency} then ${journalEntryLines.currency} else null end, ', ')`
        : sql<string | null>`null`,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .where(and(...conditions))
    .groupBy(
      accountNodes.id,
      accountNodes.code,
      accountNodes.name,
      accountNodes.type,
      accountNodes.subtype,
    )
    .orderBy(accountNodes.code);
}

export function toAccountUnits(
  rows: readonly AggregatedAccountRow[],
): LedgerAccountUnits[] {
  return rows.map((row) => ({
    accountId: row.accountId,
    code: row.code,
    name: row.foreignSummary ? `${row.name} (${row.foreignSummary})` : row.name,
    type: row.type,
    subtype: row.subtype,
    debitUnits: BigInt(row.debitUnits),
  }));
}

function resolveComparisonDates(
  fromDate: Date,
  toDate: Date,
  compareFromInput?: Date,
  compareToInput?: Date,
): { compareFromDate: Date; compareToDate: Date } {
  if (compareFromInput && compareToInput) {
    return {
      compareFromDate: accountingDay(compareFromInput),
      compareToDate: accountingDay(compareToInput),
    };
  }
  const spanMs = toDate.getTime() - fromDate.getTime();
  if (compareFromInput) {
    const start = accountingDay(compareFromInput);
    return {
      compareFromDate: start,
      compareToDate: accountingDay(new Date(start.getTime() + spanMs)),
    };
  }
  if (compareToInput) {
    const end = accountingDay(compareToInput);
    return {
      compareFromDate: accountingDay(new Date(end.getTime() - spanMs)),
      compareToDate: end,
    };
  }
  return {
    compareFromDate: priorYearEquivalentDate(fromDate),
    compareToDate: priorYearEquivalentDate(toDate),
  };
}

export class FinancialAnalysisRepository {
  static async openDashboard(
    data: FinancialAnalysisRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<FinancialAnalysisResponseOutput>> {
    const report = await this.getFinancialAnalysis(data, logger, user, locale);
    if (!report.success) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: financialAnalysisDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
      actor: { user, locale },
      companyId: report.data.reportCompanyId,
      canShare: await CompanyAuthRepository.managesCompany(
        user.id,
        report.data.reportCompanyId,
        logger,
        locale,
      ),
      defaultRange: {
        from: new Date(report.data.fromResponse),
        to: nextAccountingDay(new Date(report.data.toResponse)),
      },
      period: data.period,
      editing: data.editing,
      sourceParams: {
        financialAnalysisCurrency: report.data.reportCurrency,
        ...(data.recordsPage ? { recordsPage: data.recordsPage } : {}),
        ...(data.compareFrom
          ? {
              financialAnalysisCompareFrom: new Date(data.compareFrom)
                .toISOString()
                .slice(0, 10),
            }
          : {}),
        ...(data.compareTo
          ? {
              financialAnalysisCompareTo: new Date(data.compareTo)
                .toISOString()
                .slice(0, 10),
            }
          : {}),
      },
      defaultSourceParams: { financialAnalysisExactRange: true },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getFinancialAnalysis(
    data: FinancialAnalysisRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<FinancialAnalysisResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
      const authResult = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }
    }

    try {
      const company = await findLedgerReportCompany(user.id, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          user.id,
          company.id,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      const today = new Date();
      const fromDate = accountingDay(
        data.from
          ? new Date(data.from)
          : new Date(Date.UTC(today.getUTCFullYear(), 0, 1)),
      );
      const toDate = accountingDay(data.to ? new Date(data.to) : today);

      const { compareFromDate, compareToDate } = resolveComparisonDates(
        fromDate,
        toDate,
        data.compareFrom ? new Date(data.compareFrom) : undefined,
        data.compareTo ? new Date(data.compareTo) : undefined,
      );

      if (
        toDate.getTime() < fromDate.getTime() ||
        compareToDate.getTime() < compareFromDate.getTime()
      ) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const nextToDay = nextAccountingDay(toDate);
      const nextCompareToDay = nextAccountingDay(compareToDate);
      const maxNextToDay =
        nextToDay.getTime() >= nextCompareToDay.getTime()
          ? nextToDay
          : nextCompareToDay;

      const baseConditions: SQL[] = [
        eq(journalEntries.companyId, company.id),
        eq(accountNodes.companyId, company.id),
        inArray(journalEntries.status, ledgerEntryStatuses),
        excludeAnnualClosingJournals(),
        excludeAnnualOpeningBridgeLines(),
      ];

      const report = await db.transaction(
        async (tx) => {
          const scope = await resolveLedgerReportScope(
            company.currency,
            [...baseConditions, lt(journalEntries.date, maxNextToDay)],
            data.currency,
            tx,
          );
          if (!scope) {
            return null;
          }

          const scopedConditions: SQL[] = [
            ...baseConditions,
            ...(scope.filterCurrency
              ? [eq(journalEntryLines.currency, scope.filterCurrency)]
              : []),
          ];

          const pnlTypes = [AccountType.REVENUE, AccountType.EXPENSE];

          const currentBsRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              annualOpeningBoundary(company.id, toDate),
              lt(journalEntries.date, nextToDay),
            ],
            scope,
          );
          const currentPnlRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              excludePeriodClosing(),
              sql`not ${isAnnualOpeningJournal()}`,
              inArray(accountNodes.type, pnlTypes),
              gte(journalEntries.date, fromDate),
              lt(journalEntries.date, nextToDay),
            ],
            scope,
          );
          const priorBsRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              annualOpeningBoundary(company.id, compareToDate),
              lt(journalEntries.date, nextCompareToDay),
            ],
            scope,
          );
          const priorPnlRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              excludePeriodClosing(),
              sql`not ${isAnnualOpeningJournal()}`,
              inArray(accountNodes.type, pnlTypes),
              gte(journalEntries.date, compareFromDate),
              lt(journalEntries.date, nextCompareToDay),
            ],
            scope,
          );

          return {
            reportCurrency: scope.reportCurrency,
            currentBsRows,
            currentPnlRows,
            priorBsRows,
            priorPnlRows,
          };
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (!report) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const periodDays = inclusivePeriodDays(fromDate, toDate);
      const comparePeriodDays = inclusivePeriodDays(
        compareFromDate,
        compareToDate,
      );

      const computed = computeFinancialAnalysis({
        current: {
          balanceSheetRows: toAccountUnits(report.currentBsRows),
          pnlRows: toAccountUnits(report.currentPnlRows),
          periodDays,
        },
        prior: {
          balanceSheetRows: toAccountUnits(report.priorBsRows),
          pnlRows: toAccountUnits(report.priorPnlRows),
          periodDays: comparePeriodDays,
        },
        disclaimer: t("widget.riskDisclaimerBody"),
      });

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: report.reportCurrency,
        fromResponse: fromDate,
        toResponse: toDate,
        compareFromResponse: compareFromDate,
        compareToResponse: compareToDate,
        periodDays,
        comparePeriodDays,
        ...computed,
      });
    } catch (error) {
      logger.error("Error computing financial analysis", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
