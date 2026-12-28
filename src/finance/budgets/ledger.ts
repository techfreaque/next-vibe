import "server-only";

import { and, asc, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountType,
  ledgerEntryStatuses,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  excludeAnnualClosingJournals,
  excludeAnnualOpeningBridgeLines,
} from "@/chart-of-accounts/year-end/report-ledger";
import { excludePeriodClosing } from "@/finance/supplier-evidence/monthly";

import type { BudgetAccountType } from "./enum";
import { centsToMajor, ledgerUnitsToCents, resolveAccountKind } from "./model";
import { MONTHS } from "./plan";

/** Booked income and cost lines of a company in a time window. */
export function profitLineConditions(
  companyId: string,
  from: Date,
  before: Date,
): SQL[] {
  return [
    eq(journalEntries.companyId, companyId),
    eq(accountNodes.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    excludePeriodClosing(),
    excludeAnnualClosingJournals(),
    excludeAnnualOpeningBridgeLines(),
    gte(journalEntries.date, from),
    lt(journalEntries.date, before),
    inArray(accountNodes.type, [AccountType.REVENUE, AccountType.EXPENSE]),
  ];
}

export interface BudgetPlanAccount {
  accountId: string;
  code: string;
  name: string;
  accountType: BudgetAccountType;
  /** Booked amounts of the year before, January to December. */
  lastYear: number[];
}

/** Every account a budget can plan, with what was booked the year before. */
export async function loadPlanAccounts(
  companyId: string,
  year: number,
  currency: string,
): Promise<BudgetPlanAccount[]> {
  const amount = sql`case when ${journalEntryLines.currency} = ${currency} then ${journalEntryLines.amount} else ${journalEntryLines.functionalAmount} end`;
  const month = sql<number>`extract(month from ${journalEntries.date})::int`;
  const [accounts, booked] = await Promise.all([
    db
      .select({
        accountId: accountNodes.id,
        code: accountNodes.code,
        name: accountNodes.name,
        type: accountNodes.type,
      })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.companyId, companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
          inArray(accountNodes.type, [
            AccountType.REVENUE,
            AccountType.EXPENSE,
          ]),
        ),
      )
      .orderBy(asc(accountNodes.code)),
    db
      .select({
        accountId: accountNodes.id,
        month,
        debitUnits: sql<string>`(sum(case when ${journalEntryLines.type} = ${LineType.DEBIT} then ${amount} else -${amount} end) * 10000)::numeric(30, 0)`,
      })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntryLines.journalEntryId, journalEntries.id),
      )
      .innerJoin(accountNodes, eq(journalEntryLines.accountId, accountNodes.id))
      .where(
        and(
          ...profitLineConditions(
            companyId,
            new Date(Date.UTC(year - 1, 0, 1)),
            new Date(Date.UTC(year, 0, 1)),
          ),
          sql`(${journalEntryLines.currency} = ${currency} or (${journalEntryLines.functionalCurrency} = ${currency} and ${journalEntryLines.functionalAmount} is not null))`,
        ),
      )
      .groupBy(accountNodes.id, month),
  ]);

  const units = new Map(
    booked.map((row) => [`${row.accountId}:${row.month}`, row.debitUnits]),
  );
  return accounts.map(({ type, ...account }) => {
    const accountType = resolveAccountKind(type);
    return {
      ...account,
      accountType,
      lastYear: MONTHS.map((at) => {
        const debit = BigInt(units.get(`${account.accountId}:${at}`) ?? 0);
        return centsToMajor(
          ledgerUnitsToCents(accountType === "REVENUE" ? -debit : debit),
        );
      }),
    };
  });
}
