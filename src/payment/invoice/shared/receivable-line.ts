import "server-only";

import { and, eq } from "drizzle-orm";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

/** The receivable an issued invoice was booked to, with its booking rate. */
export async function findReceivableLine(
  tx: Pick<LedgerTransaction, "select">,
  invoice: {
    id: string;
    companyId: string;
    currency: string;
    journalEntryId: string | null;
  },
): Promise<
  | {
      accountId: string;
      amount: number;
      exchangeRate: number | null;
      functionalAmount: number | null;
    }
  | undefined
> {
  if (!invoice.journalEntryId) {
    return undefined;
  }
  const rows = await tx
    .select({
      accountId: journalEntryLines.accountId,
      amount: journalEntryLines.amount,
      exchangeRate: journalEntryLines.exchangeRate,
      functionalAmount: journalEntryLines.functionalAmount,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, invoice.journalEntryId),
        eq(journalEntries.companyId, invoice.companyId),
        eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
        eq(journalEntries.sourceId, invoice.id),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        eq(journalEntryLines.type, LineType.DEBIT),
        eq(journalEntryLines.currency, invoice.currency),
        eq(accountNodes.companyId, invoice.companyId),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_RECEIVABLE),
      ),
    );
  return rows.length === 1 ? rows[0] : undefined;
}
