/**
 * Chart of Accounts — Cash Flow Statement Repository (Indirect Method)
 * Reconciles opening and closing cash to the exact ledger unit from posted GL movements.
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
import { ledgerEntryStatuses } from "../../enum";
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
import { labelTemplateAccounts } from "../../templates/labels";
import {
  annualOpeningBoundary,
  carriedIntoPeriod,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
  isAnnualOpeningJournal,
} from "../../year-end/report-ledger";
import type {
  CashFlowRequestOutput,
  CashFlowResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { cashFlowDashboard } from "./layout";
import { type CashFlowAccountInput, computeIndirectCashFlow } from "./model";

interface AggregatedAccountRow {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  debitUnits: string;
  foreignSummary: string | null;
}

async function aggregateAccounts(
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

interface MergedAccountAccumulator {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  openingUnits: bigint;
  closingUnits: bigint;
  periodDebitUnits: bigint;
  foreignCodes: Set<string>;
}

function mergeAccountRows(
  openingRows: readonly AggregatedAccountRow[],
  closingRows: readonly AggregatedAccountRow[],
  periodRows: readonly AggregatedAccountRow[],
): CashFlowAccountInput[] {
  const byId = new Map<string, MergedAccountAccumulator>();

  const ensure = (row: AggregatedAccountRow): MergedAccountAccumulator => {
    let entry = byId.get(row.accountId);
    if (!entry) {
      entry = {
        accountId: row.accountId,
        code: row.code,
        name: row.name,
        type: row.type,
        subtype: row.subtype,
        openingUnits: BigInt(0),
        closingUnits: BigInt(0),
        periodDebitUnits: BigInt(0),
        foreignCodes: new Set<string>(),
      };
      byId.set(row.accountId, entry);
    }
    if (row.foreignSummary) {
      for (const code of row.foreignSummary.split(",")) {
        const trimmed = code.trim();
        if (trimmed) {
          entry.foreignCodes.add(trimmed);
        }
      }
    }
    return entry;
  };

  for (const row of openingRows) {
    ensure(row).openingUnits = BigInt(row.debitUnits);
  }
  for (const row of closingRows) {
    ensure(row).closingUnits = BigInt(row.debitUnits);
  }
  for (const row of periodRows) {
    ensure(row).periodDebitUnits = BigInt(row.debitUnits);
  }

  return [...byId.values()].map((entry) => {
    const foreignList = [...entry.foreignCodes].toSorted().join(", ");
    return {
      accountId: entry.accountId,
      code: entry.code,
      name: foreignList ? `${entry.name} (${foreignList})` : entry.name,
      type: entry.type,
      subtype: entry.subtype,
      openingUnits: entry.openingUnits,
      closingUnits: entry.closingUnits,
      periodDebitUnits: entry.periodDebitUnits,
    };
  });
}

export class CashFlowRepository {
  /** The statement under the numbers people can arrange. */
  static async open(
    data: CashFlowRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashFlowResponseOutput>> {
    const report = await this.getCashFlow(data, logger, user, locale);
    if (!report.success) {
      return report;
    }
    const companyId = report.data.reportCompanyId;
    const manager = await CompanyAuthRepository.requireMember(
      user.id,
      companyId,
      CompanyMemberRole.ADMIN,
      logger,
      locale,
    );
    const dashboard = await SenseDashboardRepository.open({
      shipped: cashFlowDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
      actor: { user, locale },
      companyId,
      canShare: manager.success,
      defaultRange: {
        from: new Date(report.data.fromResponse),
        to: nextAccountingDay(new Date(report.data.toResponse)),
      },
      period: data.period,
      editing: data.editing,
      sourceParams: data.currency
        ? { statementCurrency: data.currency }
        : undefined,
      defaultSourceParams: { statementExactRange: true },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getCashFlow(
    data: CashFlowRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<CashFlowResponseOutput>> {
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

      if (toDate.getTime() < fromDate.getTime()) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const nextToDay = nextAccountingDay(toDate);

      const baseConditions = [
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
            [...baseConditions, lt(journalEntries.date, nextToDay)],
            data.currency,
            tx,
          );
          if (!scope) {
            return null;
          }

          const scopedConditions = [
            ...baseConditions,
            ...(scope.filterCurrency
              ? [eq(journalEntryLines.currency, scope.filterCurrency)]
              : []),
          ];

          // Opening balances: strictly before `fromDate`, plus any annual opening
          // journal booked on `fromDate` when a finalized fiscal year ended the day before.
          const openingRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              annualOpeningBoundary(company.id, fromDate),
              carriedIntoPeriod(fromDate),
            ],
            scope,
          );

          // Closing balances: cumulative balances through `toDate`, matching Balance Sheet.
          const closingRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              annualOpeningBoundary(company.id, toDate),
              lt(journalEntries.date, nextToDay),
            ],
            scope,
          );

          // Period movements: all ordinary posted & reversed entries in [fromDate, toDate],
          // excluding period-close transfers and annual opening carry-forward entries.
          const periodRows = await aggregateAccounts(
            tx,
            [
              ...scopedConditions,
              excludePeriodClosing(),
              sql`not ${isAnnualOpeningJournal()}`,
              gte(journalEntries.date, fromDate),
              lt(journalEntries.date, nextToDay),
            ],
            scope,
          );

          return {
            reportCurrency: scope.reportCurrency,
            openingRows,
            closingRows,
            periodRows,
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

      const mergedAccounts = mergeAccountRows(
        labelTemplateAccounts(company, report.openingRows, locale),
        labelTemplateAccounts(company, report.closingRows, locale),
        labelTemplateAccounts(company, report.periodRows, locale),
      );
      const computed = computeIndirectCashFlow(mergedAccounts);

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: report.reportCurrency,
        fromResponse: fromDate,
        toResponse: toDate,
        ...computed,
      });
    } catch (error) {
      logger.error("Error computing cash flow statement", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
