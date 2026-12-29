/** Conditions on ledger lines that more than one theme reads. */

import "server-only";

import { and, eq, inArray, lt, type SQL, sql } from "drizzle-orm";

import { accountNodes, journalEntries, journalEntryLines } from "../db";
import { ledgerEntryStatuses, LineType } from "../enum";
import type { Scope } from "./shared";

/** Debit less credit of a ledger line. */
export const debitMovement = sql`case
  when ${journalEntryLines.type} = ${LineType.DEBIT} then ${journalEntryLines.amount}
  when ${journalEntryLines.type} = ${LineType.CREDIT} then -${journalEntryLines.amount}
  else 0 end`;

export function postedLines({ companyId, tomorrow }: Scope): SQL | undefined {
  return and(
    eq(journalEntries.companyId, companyId),
    eq(accountNodes.companyId, companyId),
    inArray(journalEntries.status, ledgerEntryStatuses),
    lt(journalEntries.date, tomorrow),
  );
}
