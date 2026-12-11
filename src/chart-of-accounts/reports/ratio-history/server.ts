/**
 * Ratios per period from the posted ledger, with the same aggregation and
 * formulas as the financial analysis report (one source for both).
 */

import "server-only";

import { eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";

import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { AccountType, ledgerEntryStatuses } from "../../enum";
import { nextAccountingDay } from "../../shared/journal-validation";
import type { LedgerTransaction } from "../../shared/ledger-write";
import { resolveLedgerReportScope } from "../../shared/report-currency";
import {
  annualOpeningBoundary,
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "../../year-end/report-ledger";
import {
  computeFinancialAnalysis,
  inclusivePeriodDays,
} from "../financial-analysis/model";
import {
  aggregateAccounts,
  isAnnualOpeningJournal,
  toAccountUnits,
} from "../financial-analysis/repository";
import {
  type AmountKey,
  type PeriodSpan,
  type RatioKey,
  readAmounts,
  readRatios,
} from "./model";

export interface PeriodRatios {
  span: PeriodSpan;
  /** No booking touches the period's balance sheet or P&L. */
  empty: boolean;
  ratios: Record<RatioKey, number | null>;
  amounts: Record<AmountKey, number>;
}

function day(iso: string): Date {
  return new Date(`${iso}T00:00:00.000Z`);
}

export async function loadPeriodRatios(
  tx: LedgerTransaction,
  company: { id: string; currency: string | null },
  spans: readonly PeriodSpan[],
  disclaimer: string,
): Promise<{ currency: string; periods: PeriodRatios[] } | null> {
  const last = spans.at(-1);
  if (!last) {
    return { currency: (company.currency ?? "EUR").toUpperCase(), periods: [] };
  }
  const baseConditions: SQL[] = [
    eq(journalEntries.companyId, company.id),
    eq(accountNodes.companyId, company.id),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
  ];
  const scope = await resolveLedgerReportScope(
    company.currency,
    [
      ...baseConditions,
      lt(journalEntries.date, nextAccountingDay(day(last.end))),
    ],
    undefined,
    tx,
  );
  if (!scope) {
    return null;
  }
  const scoped: SQL[] = [
    ...baseConditions,
    ...(scope.filterCurrency
      ? [eq(journalEntryLines.currency, scope.filterCurrency)]
      : []),
  ];
  const periods: PeriodRatios[] = [];
  for (const span of spans) {
    const start = day(span.start);
    const end = day(span.end);
    const nextEnd = nextAccountingDay(end);
    const bsRows = await aggregateAccounts(
      tx,
      [
        ...scoped,
        annualOpeningBoundary(company.id, end),
        lt(journalEntries.date, nextEnd),
      ],
      scope,
    );
    const pnlRows = await aggregateAccounts(
      tx,
      [
        ...scoped,
        excludePeriodClosing(),
        sql`not ${isAnnualOpeningJournal()}`,
        inArray(accountNodes.type, [AccountType.REVENUE, AccountType.EXPENSE]),
        gte(journalEntries.date, start),
        lt(journalEntries.date, nextEnd),
      ],
      scope,
    );
    const input = {
      balanceSheetRows: toAccountUnits(bsRows),
      pnlRows: toAccountUnits(pnlRows),
      periodDays: inclusivePeriodDays(start, end),
    };
    const analysis = computeFinancialAnalysis({
      current: input,
      prior: input,
      disclaimer,
    });
    periods.push({
      span,
      empty: bsRows.length === 0 && pnlRows.length === 0,
      ratios: readRatios(analysis),
      amounts: readAmounts(analysis),
    });
  }
  return { currency: scope.reportCurrency, periods };
}
