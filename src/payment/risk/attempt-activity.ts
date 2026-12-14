/**
 * Client-safe payment attempt window constants and activity schema.
 * Kept apart from attempt-rules.ts, whose cardholder-name helpers reach
 * server-only card identity hashing.
 */
import { z } from "zod";

export const ATTEMPT_REVIEW_WINDOW_MINUTES = 15;
export const CARD_IDENTITY_WINDOW_DAYS = 30;

export const paymentAttemptActivitySchema = z.object({
  observedAt: z.number().int().nonnegative().optional(),
  processorBlockedAttempts: z.number().int().nonnegative(),
  hardFraudDeclines: z.number().int().nonnegative(),
  softDeclines: z.number().int().nonnegative(),
  cardProblemDeclines: z.number().int().nonnegative(),
  otherDeclines: z.number().int().nonnegative(),
  recentCardCount: z.number().int().nonnegative(),
  recentWhopAccountCount: z.number().int().nonnegative(),
  differentCardholderNames: z.boolean(),
  differentWhopAccountNames: z.boolean().optional(),
  globalCardholderNames: z.number().int().nonnegative().optional(),
});
export type PaymentAttemptActivity = z.infer<
  typeof paymentAttemptActivitySchema
>;
