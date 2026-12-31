/**
 * Chart of Accounts — Statement of Changes in Equity Repository
 * Computes exact 1/10,000 BigInt equity roll-forward from posted general ledger entries.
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
import { AccountType, ledgerEntryStatuses, LineType } from "../../enum";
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
  EquityChangesRequestOutput,
  EquityChangesResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { equityDashboard } from "./layout";
import {
  computeEquityChanges,
  type EquityAccountInput,
  type EquityChangesComputation,
} from "./model";

interface AggregatedEquityRow {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  debitUnits: string;
  internalDebitUnits: string;
  foreignSummary: string | null;
}

const EQUITY_AND_PNL_TYPES = [
  AccountType.EQUITY,
  AccountType.REVENUE,
  AccountType.EXPENSE,
];

function internalEquityDebitUnits(
  scope: LedgerReportCurrencyScope,
): SQL<string> {
  const amount = scope.useFunctionalAmount
    ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
    : journalEntryLines.amount;
  const isInternalEquityEntry = sql`not exists (
    select 1
    from ${journalEntryLines} as other_line
    inner join ${accountNodes} as other_acct on other_acct.id = other_line.account_id
    where other_line.journal_entry_id = ${journalEntries.id}
      and other_acct.type <> ${AccountType.EQUITY}
  )`;
  return sql<string>`(
    coalesce(sum(case
      when ${accountNodes.type} = ${AccountType.EQUITY} and ${isInternalEquityEntry} then
        case
          when ${journalEntryLines.type} = ${LineType.DEBIT} then ${amount}
          when ${journalEntryLines.type} = ${LineType.CREDIT} then -${amount}
          else 0
        end
      else 0
    end), 0) * 10000
  )::numeric(30, 0)`;
}

async function aggregateEquityAccounts(
  tx: LedgerTransaction,
  conditions: SQL[],
  scope: LedgerReportCurrencyScope,
  splitInternal: boolean,
): Promise<AggregatedEquityRow[]> {
  return tx
    .select({
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      subtype: accountNodes.subtype,
      debitUnits: ledgerNetDebitUnits(scope),
      internalDebitUnits: splitInternal
        ? internalEquityDebitUnits(scope)
        : sql<string>`'0'`,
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
    .where(and(...conditions, inArray(accountNodes.type, EQUITY_AND_PNL_TYPES)))
    .groupBy(
      accountNodes.id,
      accountNodes.code,
      accountNodes.name,
      accountNodes.type,
      accountNodes.subtype,
    )
    .orderBy(accountNodes.code);
}

interface MergedEquityAccumulator {
  accountId: string;
  code: string;
  name: string;
  type: string;
  subtype: string;
  openingUnits: bigint;
  closingUnits: bigint;
  periodDebitUnits: bigint;
  internalPeriodDebitUnits: bigint;
  foreignCodes: Set<string>;
}

function mergeEquityAccountRows(
  openingRows: readonly AggregatedEquityRow[],
  closingRows: readonly AggregatedEquityRow[],
  periodRows: readonly AggregatedEquityRow[],
): EquityAccountInput[] {
  const byId = new Map<string, MergedEquityAccumulator>();

  const ensure = (row: AggregatedEquityRow): MergedEquityAccumulator => {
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
        internalPeriodDebitUnits: BigInt(0),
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
    const entry = ensure(row);
    entry.periodDebitUnits = BigInt(row.debitUnits);
    entry.internalPeriodDebitUnits = BigInt(row.internalDebitUnits);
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
      internalPeriodDebitUnits: entry.internalPeriodDebitUnits,
      externalPeriodDebitUnits:
        entry.periodDebitUnits - entry.internalPeriodDebitUnits,
    };
  });
}

/**
 * Shared read-only transaction helper so Financial Statement Notes can reuse
 * the exact same equity roll-forward computation inside its snapshot transaction.
 */
export async function computeEquityChangesInTx(
  tx: LedgerTransaction,
  params: {
    companyId: string;
    companyCurrency: string | null;
    country: string | null;
    locale: CountryLanguage;
    fromDate: Date;
    toDate: Date;
    requestedCurrency?: string;
  },
): Promise<{
  reportCurrency: string;
  scope: LedgerReportCurrencyScope;
  computation: EquityChangesComputation;
} | null> {
  const nextToDay = nextAccountingDay(params.toDate);

  const baseConditions = [
    eq(journalEntries.companyId, params.companyId),
    eq(accountNodes.companyId, params.companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
  ];

  const scope = await resolveLedgerReportScope(
    params.companyCurrency,
    [...baseConditions, lt(journalEntries.date, nextToDay)],
    params.requestedCurrency,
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

  const openingRows = await aggregateEquityAccounts(
    tx,
    [
      ...scopedConditions,
      annualOpeningBoundary(params.companyId, params.fromDate),
      carriedIntoPeriod(params.fromDate),
    ],
    scope,
    false,
  );

  const closingRows = await aggregateEquityAccounts(
    tx,
    [
      ...scopedConditions,
      annualOpeningBoundary(params.companyId, params.toDate),
      lt(journalEntries.date, nextToDay),
    ],
    scope,
    false,
  );

  const periodRows = await aggregateEquityAccounts(
    tx,
    [
      ...scopedConditions,
      excludePeriodClosing(),
      sql`not ${isAnnualOpeningJournal()}`,
      gte(journalEntries.date, params.fromDate),
      lt(journalEntries.date, nextToDay),
    ],
    scope,
    true,
  );

  const mergedAccounts = mergeEquityAccountRows(
    labelTemplateAccounts(params, openingRows, params.locale),
    labelTemplateAccounts(params, closingRows, params.locale),
    labelTemplateAccounts(params, periodRows, params.locale),
  );

  return {
    reportCurrency: scope.reportCurrency,
    scope,
    computation: computeEquityChanges(mergedAccounts),
  };
}

export class EquityChangesRepository {
  /** The statement under the numbers people can arrange. */
  static async open(
    data: EquityChangesRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<EquityChangesResponseOutput>> {
    const report = await this.getEquityChanges(data, logger, user, locale);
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
      shipped: equityDashboard,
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

  static async getEquityChanges(
    data: EquityChangesRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<EquityChangesResponseOutput>> {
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

      const report = await db.transaction(
        async (tx) =>
          computeEquityChangesInTx(tx, {
            companyId: company.id,
            companyCurrency: company.currency,
            country: company.country,
            locale,
            fromDate,
            toDate,
            requestedCurrency: data.currency,
          }),
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );

      if (!report) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        reportCurrency: report.reportCurrency,
        fromResponse: fromDate,
        toResponse: toDate,
        ...report.computation,
      });
    } catch (error) {
      logger.error(
        "Error computing statement of changes in equity",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
