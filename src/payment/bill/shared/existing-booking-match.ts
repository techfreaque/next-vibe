/**
 * Pure rules for "evidence mode": a supplier invoice whose bank payment was
 * already booked straight to an expense or prepaid account. The invoice then
 * becomes the evidence of that booking instead of a second posting.
 */

import { z } from "zod";

import { isEarlyBankMatch } from "@/finance/supplier-evidence/upload/bank-match";

import type { paymentBills } from "../../db";

/** Stored on the bill (metadata.settledByExistingBooking) once linked. */
export const existingBookingLinkSchema = z.object({
  bankStatementLineId: z.uuid(),
  journalEntryIds: z.array(z.uuid()).min(1),
  bookedDate: z.iso.date(),
  amount: z.string(),
  currency: z.string(),
  linkedAt: z.iso.datetime(),
  linkedBy: z.uuid(),
  vatReviews: z
    .array(
      z.object({
        useSupplierVat: z.boolean(),
        reason: z.string().min(3).max(500),
        reviewedAt: z.iso.datetime(),
        reviewedBy: z.uuid(),
      }),
    )
    .optional(),
});

export type ExistingBookingLink = z.output<typeof existingBookingLinkSchema>;

export function readExistingBookingLink(
  metadata: (typeof paymentBills.$inferSelect)["metadata"],
): ExistingBookingLink | null {
  const parsed = z
    .object({ settledByExistingBooking: existingBookingLinkSchema })
    .safeParse(metadata);
  return parsed.success ? parsed.data.settledByExistingBooking : null;
}

export interface BookedSplit {
  targetType: "journal_line" | "invoice" | "bill" | "account";
  amount: string;
  journalEntryId: string | null;
  journalNumber: string | null;
  /** Posted, not reversed and not itself a reversal. */
  journalLive: boolean;
  /** Expense account or prepaid asset. */
  costAccount: boolean;
}

/** Ten-thousandths, the bank amount scale. */
function units(amount: string): number {
  return Math.round(Number(amount) * 10_000);
}

/**
 * The journal entries that book a bank line completely to cost or prepaid
 * accounts, or null when the line is not (only) booked that way.
 */
export function costBookingEntries(
  lineAmount: string,
  splits: readonly BookedSplit[],
): { id: string; number: string | null }[] | null {
  if (
    splits.length === 0 ||
    splits.some(
      (split) =>
        split.targetType !== "account" ||
        !split.journalEntryId ||
        !split.journalLive ||
        !split.costAccount,
    ) ||
    splits.reduce((sum, split) => sum + units(split.amount), 0) !==
      units(lineAmount)
  ) {
    return null;
  }
  const entries = new Map<string, string | null>();
  for (const split of splits) {
    if (split.journalEntryId) {
      entries.set(split.journalEntryId, split.journalNumber);
    }
  }
  return [...entries].map(([id, number]) => ({ id, number }));
}

export interface ExistingBookingCandidate {
  lineId: string;
  bookedDate: string;
  amount: string;
  currency: string;
  counterparty: string | null;
  journalEntries: { id: string; number: string | null }[];
  /** 0 same amount, 1 converted amount within tolerance. */
  rank: number;
  dayDistance: number;
}

export type ExistingBookingPick =
  | { kind: "none" }
  | { kind: "one"; candidate: ExistingBookingCandidate }
  | { kind: "choose"; candidates: ExistingBookingCandidate[] }
  | { kind: "unknownChoice" };

/**
 * The booking this invoice belongs to: the chosen line, else the single best
 * candidate. Two equally good candidates need a choice. When a paid receipt
 * opens the historical search, proximity cannot resolve competing payments.
 */
export function pickExistingBooking(
  candidates: readonly ExistingBookingCandidate[],
  chosenLineId?: string,
): ExistingBookingPick {
  if (chosenLineId) {
    const chosen = candidates.find(({ lineId }) => lineId === chosenLineId);
    return chosen
      ? { kind: "one", candidate: chosen }
      : { kind: "unknownChoice" };
  }
  const sorted = candidates.toSorted(
    (left, right) =>
      left.rank - right.rank ||
      Math.abs(left.dayDistance) - Math.abs(right.dayDistance),
  );
  const [best, next] = sorted;
  if (!best) {
    return { kind: "none" };
  }
  if (
    next &&
    (sorted.some(({ dayDistance }) => isEarlyBankMatch(dayDistance)) ||
      (next.rank === best.rank &&
        Math.abs(next.dayDistance) === Math.abs(best.dayDistance)))
  ) {
    return { kind: "choose", candidates: sorted };
  }
  return { kind: "one", candidate: best };
}
