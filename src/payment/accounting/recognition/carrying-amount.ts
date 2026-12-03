import "server-only";

import { and, eq } from "drizzle-orm";

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import { JournalEntryStatus, LineType } from "@/chart-of-accounts/enum";
import { journalAmountUnits } from "@/chart-of-accounts/shared/journal-validation";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

import type { paymentAccountingPostings } from "../db";

export async function readSaleCarryingAmount(
  tx: LedgerTransaction,
  sale: typeof paymentAccountingPostings.$inferSelect,
  considerationAccountId: string,
  functionalCurrency: string,
): Promise<{ units: bigint; rate: number } | undefined> {
  const [line, duplicate] = await tx
    .select({ entry: journalEntryLines })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .where(
      and(
        eq(journalEntryLines.journalEntryId, sale.journalEntryId),
        eq(journalEntryLines.accountId, considerationAccountId),
        eq(journalEntryLines.type, LineType.CREDIT),
        eq(journalEntries.companyId, sale.companyId),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
      ),
    )
    .limit(2);
  const entry = line?.entry;
  if (
    !entry ||
    duplicate ||
    entry.amount !== sale.netMinor / 100 ||
    entry.currency !== sale.currency ||
    entry.functionalCurrency !== functionalCurrency ||
    !entry.exchangeRate ||
    !entry.functionalAmount
  ) {
    return undefined;
  }
  const units = journalAmountUnits(entry.functionalAmount);
  return units && entry.exchangeRate > 0
    ? { units, rate: entry.exchangeRate }
    : undefined;
}

/** Allocate storage units from the posted liability using cumulative native cents. */
export function releaseFunctionalAmount(
  totalUnits: bigint,
  saleMinor: number,
  beforeMinor: number,
  releaseMinor: number,
): number {
  const sale = BigInt(saleMinor);
  const roundedUnits = (minor: number): bigint =>
    (totalUnits * BigInt(minor) + sale / BigInt(2)) / sale;
  return (
    Number(
      roundedUnits(beforeMinor + releaseMinor) - roundedUnits(beforeMinor),
    ) / 10_000
  );
}
