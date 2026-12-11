/**
 * Monthly revenue and expense movements per account from the posted ledger
 * (closing journals and opening bridge lines left out), in the company
 * currency or one requested currency, optionally narrowed to one accounting
 * dimension weighted by its allocation share.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  accountingDimensions,
  journalLineDimensions,
} from "@/chart-of-accounts/dimensions/db";
import { AccountType, LineType } from "@/chart-of-accounts/enum";
import {
  ledgerProfitLossConditions,
  resolveLedgerReportScope,
} from "@/chart-of-accounts/shared/report-currency";
import {
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "@/chart-of-accounts/year-end/report-ledger";

import { type AccountMonthAmount, type MonthAmounts, monthKey } from "./model";

type Reader = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface LedgerMonthSeries {
  reportCurrency: string;
  byMonth: MonthAmounts[];
  byAccount: AccountMonthAmount[];
  /** First month with any revenue or expense booking, or null. */
  firstBookedMonth: string | null;
}

/**
 * Movements from `from` (inclusive) to `until` (exclusive). Returns
 * "dimension" when the dimension is not the company's, "currency" when the
 * books mix currencies without company-currency values.
 */
export async function loadLedgerMonthSeries(
  tx: Reader,
  company: { id: string; currency: string | null },
  from: Date,
  until: Date,
  currency: string | undefined,
  dimensionId: string | undefined,
): Promise<LedgerMonthSeries | "dimension" | "currency"> {
  if (dimensionId) {
    const [dimension] = await tx
      .select({ id: accountingDimensions.id })
      .from(accountingDimensions)
      .where(
        and(
          eq(accountingDimensions.id, dimensionId),
          eq(accountingDimensions.companyId, company.id),
        ),
      )
      .limit(1);
    if (!dimension) {
      return "dimension";
    }
  }
  const conditions = [
    ...ledgerProfitLossConditions(company.id, from, until),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
  ];
  const scope = await resolveLedgerReportScope(
    company.currency,
    conditions,
    currency,
    tx,
  );
  if (!scope) {
    return "currency";
  }
  if (scope.filterCurrency) {
    conditions.push(eq(journalEntryLines.currency, scope.filterCurrency));
  }
  const lineAmount = scope.useFunctionalAmount
    ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
    : sql`${journalEntryLines.amount}`;
  const weighted = dimensionId
    ? sql`(${lineAmount} * ${journalLineDimensions.percentage} / 100.0)`
    : lineAmount;
  const debitUnits = sql<string>`(
    sum(case
      when ${journalEntryLines.type} = ${LineType.DEBIT} then ${weighted}
      when ${journalEntryLines.type} = ${LineType.CREDIT} then -${weighted}
      else 0 end) * 10000
  )::numeric(30, 0)`;
  const month = sql<string>`to_char(date_trunc('month', ${journalEntries.date}), 'YYYY-MM')`;

  const base = tx
    .select({
      month,
      accountId: accountNodes.id,
      code: accountNodes.code,
      name: accountNodes.name,
      type: accountNodes.type,
      debitUnits,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id));
  const scoped = dimensionId
    ? base.innerJoin(
        journalLineDimensions,
        and(
          eq(journalLineDimensions.journalEntryLineId, journalEntryLines.id),
          eq(journalLineDimensions.companyId, company.id),
          eq(journalLineDimensions.dimensionId, dimensionId),
        ),
      )
    : base;
  const rows = await scoped
    .where(and(...conditions))
    .groupBy(
      month,
      accountNodes.id,
      accountNodes.code,
      accountNodes.name,
      accountNodes.type,
    );

  const totals = new Map<string, MonthAmounts>();
  const byAccount: AccountMonthAmount[] = [];
  let firstBookedMonth: string | null = null;
  for (const row of rows) {
    const units = BigInt(row.debitUnits);
    const isRevenue = row.type === AccountType.REVENUE;
    // Revenue is a credit balance, expenses a debit balance.
    const amount = Number(isRevenue ? -units : units) / 10_000;
    const entry = totals.get(row.month) ?? {
      month: row.month,
      revenue: 0,
      expenses: 0,
    };
    if (isRevenue) {
      entry.revenue += amount;
    } else {
      entry.expenses += amount;
    }
    totals.set(row.month, entry);
    byAccount.push({
      month: row.month,
      accountId: row.accountId,
      code: row.code,
      name: row.name,
      amount,
      isRevenue,
    });
    if (
      units !== BigInt(0) &&
      (!firstBookedMonth || row.month < firstBookedMonth)
    ) {
      firstBookedMonth = row.month;
    }
  }
  return {
    reportCurrency: scope.reportCurrency,
    byMonth: [...totals.values()],
    byAccount,
    firstBookedMonth,
  };
}

/** Last complete calendar month before `today` (UTC). */
export function lastCompleteMonth(today: Date): string {
  return monthKey(
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1)),
  );
}
