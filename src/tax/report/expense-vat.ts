/**
 * Input VAT of posted expense reports for the VAT reports. The posting is
 * the snapshot: its journal date is the tax period and a VAT receivable leg
 * means the receipt VAT was deducted (domestic receipts under a deducting
 * regime); otherwise the VAT stayed in the expense.
 */

import "server-only";

import { and, eq, gte, inArray, lt, type SQL, sql } from "drizzle-orm";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
} from "@/chart-of-accounts/enum";
import { expenseReports } from "@/expenses/db";
import { ExpenseReportStatus } from "@/expenses/enum";

/** True when the report's posting deducted input VAT. */
export const expenseInputVatDeducted: SQL<boolean> = sql<boolean>`exists (
  select 1 from ${journalEntryLines}
  inner join ${accountNodes} on ${accountNodes.id} = ${journalEntryLines.accountId}
  where ${journalEntryLines.journalEntryId} = ${journalEntries.id}
    and ${accountNodes.subtype} = ${AccountSubtype.VAT_RECEIVABLE}
)`;

/** Join condition: the live EXPENSE_REPORT posting of a report. */
export const expensePostingJoin: SQL | undefined = and(
  eq(journalEntries.id, expenseReports.journalEntryId),
  eq(journalEntries.companyId, expenseReports.companyId),
  eq(journalEntries.sourceId, expenseReports.id),
  eq(journalEntries.sourceType, JournalSourceType.EXPENSE_REPORT),
  eq(journalEntries.status, JournalEntryStatus.POSTED),
);

/** Posted or paid reports of a company and currency booked in [start, end). */
export function postedExpenseScope(
  companyId: string,
  currency: string,
  start: Date,
  end: Date,
): SQL | undefined {
  return and(
    eq(expenseReports.companyId, companyId),
    sql`${expenseReports.currency} = ${currency}`,
    inArray(expenseReports.status, [
      ExpenseReportStatus.POSTED,
      ExpenseReportStatus.PAID,
    ]),
    gte(journalEntries.date, start),
    lt(journalEntries.date, end),
  );
}
