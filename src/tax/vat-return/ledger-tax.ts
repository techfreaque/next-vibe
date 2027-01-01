import "server-only";

import {
  and,
  countDistinct,
  eq,
  exists,
  gte,
  inArray,
  isNull,
  lt,
  or,
} from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  ledgerEntryStatuses,
} from "@/chart-of-accounts/enum";

/**
 * Purchases and sales with VAT that are in the books without an invoice or a
 * bill. The return adds up documents, so it cannot see their tax. Payments to
 * the tax office and settlements touch no cost, sale or asset and do not count.
 */
export async function countTaxWithoutDocument(
  companyId: string,
  start: Date,
  end: Date,
): Promise<number> {
  const goods = db
    .select({ id: journalEntryLines.id })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntryLines.journalEntryId, journalEntries.id),
        or(
          inArray(accountNodes.type, [
            AccountType.REVENUE,
            AccountType.EXPENSE,
          ]),
          inArray(accountNodes.subtype, [
            AccountSubtype.FIXED_ASSET,
            AccountSubtype.INVENTORY,
          ]),
        ),
      ),
    );
  const tax = db
    .select({ id: journalEntryLines.id })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntryLines.journalEntryId, journalEntries.id),
        inArray(accountNodes.subtype, [
          AccountSubtype.VAT_PAYABLE,
          AccountSubtype.VAT_RECEIVABLE,
        ]),
      ),
    );
  const [row] = await db
    .select({ count: countDistinct(journalEntries.id) })
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, JournalSourceType.MANUAL),
        inArray(journalEntries.status, ledgerEntryStatuses),
        gte(journalEntries.date, start),
        lt(journalEntries.date, end),
        isNull(journalEntries.reversalOfId),
        isNull(journalEntries.reversedById),
        exists(tax),
        exists(goods),
      ),
    );
  return row?.count ?? 0;
}
