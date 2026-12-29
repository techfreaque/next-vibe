import "server-only";

import { and, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { listWorkspaceMemberships } from "@/companies/_shared/workspace-company.repository";
import { companies } from "@/companies/db";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { AccountType, ledgerEntryStatuses, LineType } from "../enum";

export async function findLedgerReportCompany(
  userId: string,
  companyId?: string,
): Promise<
  | {
      id: string;
      name: string;
      currency: string | null;
      country: string | null;
    }
  | undefined
> {
  if (companyId) {
    const [company] = await db
      .select({
        id: companies.id,
        name: companies.name,
        currency: companies.currency,
        country: companies.country,
      })
      .from(companies)
      .where(eq(companies.id, companyId));
    return company;
  }

  const candidates = await listWorkspaceMemberships(userId);
  const [company] = candidates;
  return candidates.length === 1 && company
    ? { ...company, country: company.country ?? null }
    : undefined;
}

export interface LedgerReportCurrencyScope {
  reportCurrency: string;
  useFunctionalAmount: boolean;
  filterCurrency: string | null;
}

/**
 * An explicit currency reports original amounts. Without a filter, use the
 * company's functional currency when each line can be stated in that currency.
 * Historical entries in a single original currency can still be read as booked.
 */
export async function resolveLedgerReportScope(
  companyCurrency: string | null,
  conditions: SQL[],
  requestedCurrency?: string,
  reader: Pick<typeof db, "selectDistinct"> = db,
): Promise<LedgerReportCurrencyScope | null> {
  if (requestedCurrency) {
    const code = requestedCurrency.trim().toUpperCase();
    return {
      reportCurrency: code,
      useFunctionalAmount: false,
      filterCurrency: code,
    };
  }

  const currencies = await reader
    .selectDistinct({
      currency: journalEntryLines.currency,
      functionalCurrency: journalEntryLines.functionalCurrency,
      hasFunctionalAmount: sql<boolean>`${journalEntryLines.functionalAmount} is not null`,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntryLines.journalEntryId, journalEntries.id),
    )
    .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
    .where(and(...conditions));

  const functionalCurrency = (companyCurrency ?? "EUR").toUpperCase();
  const originalCurrencies = new Set(currencies.map((row) => row.currency));
  const useFunctionalAmount =
    originalCurrencies.size > 1 ||
    currencies.some(
      (row) =>
        row.currency !== functionalCurrency &&
        row.hasFunctionalAmount &&
        row.functionalCurrency === functionalCurrency,
    );
  if (useFunctionalAmount) {
    const hasUnvaluedLines = currencies.some(
      (row) =>
        (row.hasFunctionalAmount ? row.functionalCurrency : row.currency) !==
        functionalCurrency,
    );
    if (hasUnvaluedLines) {
      return null;
    }
    return {
      reportCurrency: functionalCurrency,
      useFunctionalAmount: true,
      filterCurrency: null,
    };
  }

  const [historical] = originalCurrencies;
  const reportCurrency = historical ?? functionalCurrency;
  return {
    reportCurrency,
    useFunctionalAmount: false,
    filterCurrency: reportCurrency,
  };
}

/** Operating entries include both sides of any posted reversal at its booking date. */
export function ledgerProfitLossConditions(
  companyId: string,
  from: Date,
  until: Date,
): SQL[] {
  return [
    eq(journalEntries.companyId, companyId),
    eq(accountNodes.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludePeriodClosing(),
    gte(journalEntries.date, from),
    lt(journalEntries.date, until),
    inArray(accountNodes.type, [AccountType.REVENUE, AccountType.EXPENSE]),
  ];
}

/** Aggregate the booked ledger precision before either report rounds for display. */
export function ledgerNetDebitUnits(
  scope: LedgerReportCurrencyScope,
): SQL<string> {
  const amount = scope.useFunctionalAmount
    ? sql`coalesce(${journalEntryLines.functionalAmount}, ${journalEntryLines.amount})`
    : journalEntryLines.amount;
  return sql<string>`(
    sum(case
      when ${journalEntryLines.type} = ${LineType.DEBIT} then ${amount}
      when ${journalEntryLines.type} = ${LineType.CREDIT} then -${amount}
      else 0 end) * 10000
  )::numeric(30, 0)`;
}
