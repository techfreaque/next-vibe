/**
 * Realized FX when foreign supplier credit meets a bill booked at another
 * rate. Both documents sit on payables at their own booking rate; matching
 * them clears the foreign amount but leaves the functional difference, which
 * is realized gain or loss.
 */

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
import type { AutoPostLine } from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

import type { paymentBills } from "../db";
import type { vendorCreditNotes } from "./db";

export interface PayableCarrying {
  accountId: string;
  /** Functional units per document unit, as booked. */
  rate: number;
}

function carryingRate(line: {
  amount: number;
  functionalAmount: number | null;
  exchangeRate: number | null;
}): number | undefined {
  // The booked functional amount is the truth; the rate column may be the
  // rounded input rate of a multi-line entry.
  if (line.functionalAmount !== null && line.amount > 0) {
    return line.functionalAmount / line.amount;
  }
  return line.exchangeRate ?? undefined;
}

async function payableLine(
  tx: LedgerTransaction,
  companyId: string,
  journalEntryId: string,
  sourceType:
    | typeof JournalSourceType.AP_CREDIT_NOTE
    | typeof JournalSourceType.AP_BILL,
  sourceId: string,
  type: typeof LineType.DEBIT | typeof LineType.CREDIT,
  currency: string,
): Promise<PayableCarrying | undefined> {
  const rows = await tx
    .select({
      accountId: journalEntryLines.accountId,
      amount: journalEntryLines.amount,
      functionalAmount: journalEntryLines.functionalAmount,
      exchangeRate: journalEntryLines.exchangeRate,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, journalEntryId),
        eq(journalEntries.companyId, companyId),
        eq(journalEntries.sourceType, sourceType),
        eq(journalEntries.sourceId, sourceId),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        eq(journalEntryLines.type, type),
        eq(journalEntryLines.currency, currency),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
      ),
    );
  const [row] = rows;
  const rate = row && rows.length === 1 ? carryingRate(row) : undefined;
  return row && rate !== undefined && rate > 0
    ? { accountId: row.accountId, rate }
    : undefined;
}

/** Payable debit of a posted credit note at its booked functional rate. */
export function notePayable(
  tx: LedgerTransaction,
  note: typeof vendorCreditNotes.$inferSelect,
): Promise<PayableCarrying | undefined> {
  return note.journalEntryId
    ? payableLine(
        tx,
        note.companyId,
        note.journalEntryId,
        JournalSourceType.AP_CREDIT_NOTE,
        note.id,
        LineType.DEBIT,
        note.currency,
      )
    : Promise.resolve(undefined);
}

/** Payable credit of an approved bill at its booked functional rate. */
export function billPayable(
  tx: LedgerTransaction,
  bill: typeof paymentBills.$inferSelect,
): Promise<PayableCarrying | undefined> {
  return bill.journalEntryId
    ? payableLine(
        tx,
        bill.companyId,
        bill.journalEntryId,
        JournalSourceType.AP_BILL,
        bill.id,
        LineType.CREDIT,
        bill.currency,
      )
    : Promise.resolve(undefined);
}

/**
 * Dr payable at the bill's rate / Cr payable at the note's rate for the
 * allocated amount, the functional difference to FX gain or loss. Null when
 * both rates give the same functional amount (nothing to settle).
 */
export function crossRateSettlementLines(input: {
  amount: number;
  currency: string;
  functionalCurrency: string;
  bill: PayableCarrying;
  note: PayableCarrying;
}): AutoPostLine[] | null {
  const billUnits = Math.round(input.amount * input.bill.rate * 10_000);
  const noteUnits = Math.round(input.amount * input.note.rate * 10_000);
  const imbalance = billUnits - noteUnits;
  if (imbalance === 0) {
    return null;
  }
  const fx = Math.abs(imbalance) / 10_000;
  const pair = `${input.currency.toUpperCase()}/${input.functionalCurrency}`;
  return [
    {
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      accountNodeId: input.bill.accountId,
      type: LineType.DEBIT,
      amount: input.amount,
      currency: input.currency,
      functionalAmount: billUnits / 10_000,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: input.bill.rate,
    },
    {
      subtype: AccountSubtype.ACCOUNTS_PAYABLE,
      accountNodeId: input.note.accountId,
      type: LineType.CREDIT,
      amount: input.amount,
      currency: input.currency,
      functionalAmount: noteUnits / 10_000,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: input.note.rate,
    },
    {
      // Debits above credits: the bill owed more than the credit relieved
      // in functional terms, so settling it is a gain.
      subtype:
        imbalance > 0
          ? AccountSubtype.FINANCIAL_INCOME
          : AccountSubtype.FINANCIAL_EXPENSE,
      type: imbalance > 0 ? LineType.CREDIT : LineType.DEBIT,
      amount: fx,
      currency: input.functionalCurrency,
      functionalAmount: fx,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: 1,
      description:
        imbalance > 0
          ? `Realized FX gain (${pair})`
          : `Realized FX loss (${pair})`,
    },
  ];
}
