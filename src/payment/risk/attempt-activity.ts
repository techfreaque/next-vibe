/**
 * Client-safe payment attempt window constants and activity schema.
 * Kept apart from attempt-rules.ts, whose cardholder-name helpers reach
 * server-only card identity hashing.
 */
import { z } from "zod";

export const ATTEMPT_REVIEW_WINDOW_MINUTES = 15;
export const CARD_IDENTITY_WINDOW_DAYS = 30;
/** Card testing: failed attempts under unrelated cardholder names on one account. */
export const CARD_TESTING_WINDOW_HOURS = 24;
export const CARD_TESTING_MIN_NAMES = 3;
export const CARD_TESTING_MIN_FAILURES = 2;

export const purchaseClusterSchema = z.object({
  payments: z.number().int().min(3),
  names: z.number().int().min(2),
});
export type PurchaseCluster = z.infer<typeof purchaseClusterSchema>;

export const paymentAttemptActivitySchema = z.object({
  purchaseCluster: purchaseClusterSchema.optional(),
  observedAt: z.number().int().nonnegative().optional(),
  processorBlockedAttempts: z.number().int().nonnegative(),
  hardFraudDeclines: z.number().int().nonnegative(),
  softDeclines: z.number().int().nonnegative(),
  cardProblemDeclines: z.number().int().nonnegative(),
  sameCardRecovered: z.number().int().positive().optional(),
  otherDeclines: z.number().int().nonnegative(),
  recentCardCount: z.number().int().nonnegative(),
  recentWhopAccountCount: z.number().int().nonnegative(),
  differentCardholderNames: z.boolean(),
  differentWhopAccountNames: z.boolean().optional(),
  globalCardholderNames: z.number().int().nonnegative().optional(),
  /** Failed attempts of this account in the last CARD_TESTING_WINDOW_HOURS. */
  failedAttempts24h: z.number().int().nonnegative().optional(),
  /** Distinct cardholders across this account's attempts in that window. */
  cardholderNames24h: z.number().int().nonnegative().optional(),
});
export type PaymentAttemptActivity = z.infer<
  typeof paymentAttemptActivitySchema
>;

/** Several unrelated cardholder names with failed attempts on one account. */
export function isCardTesting(
  activity: Pick<
    PaymentAttemptActivity,
    "failedAttempts24h" | "cardholderNames24h"
  >,
): boolean {
  return (
    (activity.cardholderNames24h ?? 0) >= CARD_TESTING_MIN_NAMES &&
    (activity.failedAttempts24h ?? 0) >= CARD_TESTING_MIN_FAILURES
  );
}
