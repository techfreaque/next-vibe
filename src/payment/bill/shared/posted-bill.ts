/**
 * What the approval of a supplier bill booked: its ledger lines, the tax
 * answers saved with them and the two legs of its reverse charge.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import type { paymentBills } from "@/payment/db";

export const billSnapshot = z.object({
  inputVatDeductible: z.boolean().optional(),
  grniCleared: z
    .array(z.object({ poLineId: z.string(), quantity: z.number().optional() }))
    .optional(),
  reverseCharge: z
    .object({
      base: z.number(),
      amount: z.number(),
      ratePercent: z.number(),
      eurBase: z.number().optional(),
      eurAmount: z.number().optional(),
      scope: z.enum(["eu", "thirdCountry"]).nullish(),
      taxDate: z.string().optional(),
    })
    .nullish(),
});

export type PostingLine = Pick<
  typeof journalEntryLines.$inferSelect,
  | "id"
  | "accountId"
  | "type"
  | "amount"
  | "currency"
  | "exchangeRate"
  | "functionalAmount"
  | "description"
> & {
  accountType: (typeof accountNodes.$inferSelect)["type"];
  active: boolean;
  postable: boolean;
  subtype: (typeof accountNodes.$inferSelect)["subtype"];
};
export type BillPosting = Pick<
  typeof paymentBills.$inferSelect,
  "id" | "companyId" | "currency" | "journalEntryId" | "metadata"
>;

/** Posted, unreversed AP_BILL lines of a bill with their account subtype. */
export async function readBillPosting(
  tx: Pick<LedgerTransaction, "select">,
  bill: BillPosting,
): Promise<PostingLine[]> {
  if (!bill.journalEntryId) {
    return [];
  }
  return await tx
    .select({
      id: journalEntryLines.id,
      accountId: journalEntryLines.accountId,
      accountType: accountNodes.type,
      active: accountNodes.isActive,
      postable: accountNodes.isPostable,
      subtype: accountNodes.subtype,
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
      currency: journalEntryLines.currency,
      exchangeRate: journalEntryLines.exchangeRate,
      functionalAmount: journalEntryLines.functionalAmount,
      description: journalEntryLines.description,
    })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, bill.journalEntryId),
        eq(journalEntries.companyId, bill.companyId),
        eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
        eq(journalEntries.sourceId, bill.id),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        isNull(journalEntries.reversedById),
        eq(accountNodes.companyId, bill.companyId),
      ),
    )
    .orderBy(journalEntryLines.sortOrder, journalEntryLines.id);
}

/** The VAT the buyer owes on a reverse-charge bill and the cost it was added to. */
export function reverseChargeLegs(posting: readonly PostingLine[]): {
  tax: PostingLine | undefined;
  cost: PostingLine | undefined;
} {
  const index = posting.findIndex(
    (line) =>
      line.type === LineType.CREDIT &&
      line.subtype === AccountSubtype.VAT_PAYABLE,
  );
  const tax = posting[index];
  const cost = posting[index - 1];
  return {
    tax,
    cost:
      cost &&
      tax &&
      cost.type === LineType.DEBIT &&
      cost.accountType === AccountType.EXPENSE &&
      cost.amount === tax.amount &&
      cost.currency === tax.currency
        ? cost
        : undefined,
  };
}
