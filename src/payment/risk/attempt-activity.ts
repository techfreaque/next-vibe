/**
 * Client-safe payment attempt window constants and activity schema.
 * Kept apart from attempt-rules.ts, whose cardholder-name helpers reach
 * server-only card identity hashing.
 */
import { z } from "zod";

export const ATTEMPT_REVIEW_WINDOW_MINUTES = 15;
export const RAPID_CARD_MIN_CARDS = 3;
export const CARD_IDENTITY_WINDOW_DAYS = 30;
/** Card testing: failed attempts under unrelated typed names on one account. */
export const CARD_TESTING_WINDOW_HOURS = 24;
export const CARD_TESTING_MIN_NAMES = 2;
export const CARD_TESTING_MIN_FAILURES = 2;

export const purchaseClusterSchema = z.object({
  payments: z.number().int().min(3),
  names: z.number().int().min(2),
});
export type PurchaseCluster = z.infer<typeof purchaseClusterSchema>;

export const paymentAttemptAmountSchema = z.object({
  amountMinor: z.number().int().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/u),
});
export type PaymentAttemptAmount = z.infer<typeof paymentAttemptAmountSchema>;

export const lowerAfterInsufficientFundsSchema = z.object({
  higherAmounts: z.number().int().positive(),
  cards: z.number().int().nonnegative(),
});

/** Entered by one account within ATTEMPT_REVIEW_WINDOW_MINUTES. */
export const checkoutIdentitiesSchema = z.object({
  addresses: z.number().int().nonnegative(),
  countries: z.number().int().nonnegative(),
  /** Names the buyer typed, without the account's own one. */
  names: z.number().int().nonnegative(),
});
export type CheckoutIdentities = z.infer<typeof checkoutIdentitiesSchema>;

export const paymentAttemptActivitySchema = z.object({
  purchaseCluster: purchaseClusterSchema.optional(),
  observedAt: z.number().int().nonnegative().optional(),
  processorBlockedAttempts: z.number().int().nonnegative(),
  hardFraudDeclines: z.number().int().nonnegative(),
  softDeclines: z.number().int().nonnegative(),
  cardProblemDeclines: z.number().int().nonnegative(),
  sameAmountAfterInsufficientFunds: z.number().int().positive().optional(),
  lowerAfterInsufficientFunds: lowerAfterInsufficientFundsSchema.optional(),
  sameCardRecovered: z.number().int().positive().optional(),
  otherDeclines: z.number().int().nonnegative(),
  rapidCardCount: z.number().int().min(RAPID_CARD_MIN_CARDS).optional(),
  recentCardCount: z.number().int().nonnegative(),
  recentWhopAccountCount: z.number().int().nonnegative(),
  differentCardholderNames: z.boolean(),
  differentWhopAccountNames: z.boolean().optional(),
  globalCardholderNames: z.number().int().nonnegative().optional(),
  /** Billing countries the current card was used with, on any account. */
  cardBillingCountries: z.number().int().nonnegative().optional(),
  /** Failed attempts of this account in the last CARD_TESTING_WINDOW_HOURS. */
  distinctCards24h: z.number().int().nonnegative().optional(),
  whopRiskScore24h: z.number().nonnegative().optional(),
  failedAttempts24h: z.number().int().nonnegative().optional(),
  failedCardholderNames24h: z.number().int().nonnegative().optional(),
  failedDistinctCards24h: z.number().int().nonnegative().optional(),
  /** Distinct cardholders across this account's attempts in that window. */
  cardholderNames24h: z.number().int().nonnegative().optional(),
});
export type PaymentAttemptActivity = z.infer<
  typeof paymentAttemptActivitySchema
>;

/** Two people typed at one account's checkouts, with failed attempts. The
 * account's own name is filled in for the buyer and counts for nobody. */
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
