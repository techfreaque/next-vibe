import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import { networkSchema } from "@/leads/geo/asn/network-type";

import { cardPaymentBlockReasons } from "../card-block/db";
import { PaymentRiskActionDB, PaymentRiskLevelDB } from "../enum";
import { paymentRiskSignalSchema } from "../rules";

export const cardCheckSchema = z.enum([
  "pass",
  "fail",
  "unavailable",
  "unchecked",
]);

export const threeDsSchema = z.enum([
  "authenticated",
  "not_verified",
  "attempt_acknowledged",
  "exempted",
  "failed",
  "not_supported",
  "processing_error",
]);

export const failureCodeSchema = z.enum([
  "3ds",
  "3ds_required",
  "3ds_failed",
  "3ds_authentication_failed",
  "authentication_failed",
  "authentication_not_handled",
  "authentication_required",
  "bank_declined",
  "card_declined",
  "card_velocity_exceeded",
  "do_not_honor",
  "expired",
  "expired_card",
  "fraud",
  "fraudulent",
  "generic",
  "generic_decline",
  "high_risk",
  "incorrect_cvc",
  "incorrect_number",
  "insufficient_funds",
  "invalid_account",
  "lost",
  "lost_card",
  "merchant_blacklist",
  "payment_intent_authentication_failure",
  "pickup",
  "pickup_card",
  "processing_error",
  "stolen",
  "stolen_card",
  "suspected_fraud",
  "three_d_secure_failed",
]);

export const providerRiskLevelSchema = z.enum([
  "normal",
  "elevated",
  "highest",
  "not_assessed",
  "unknown",
]);

export const attemptStatusSchema = z.enum([
  "paid",
  "failed",
  "pending",
  "canceled",
]);

export const providerAttemptSchema = z.object({
  id: z.uuid(),
  attemptedAt: z.iso.datetime().nullable(),
  recordedAt: z.iso.datetime(),
  status: attemptStatusSchema,
  method: z.string().nullish(),
  reason: failureCodeSchema.nullable(),
  streetAvs: cardCheckSchema.nullable(),
  zipAvs: cardCheckSchema.nullable(),
  threeDs: threeDsSchema.nullable(),
  providerRiskScore: z.number().min(0).max(100).nullable(),
  providerRiskLevel: providerRiskLevelSchema.nullable(),
  network: networkSchema.optional(),
});

const attemptCardSchema = z.object({
  brand: z.string().nullable(),
  bin: z.string().nullable(),
  last4: z.string().nullable(),
  country: z.string().nullable(),
});
export type AttemptCard = z.infer<typeof attemptCardSchema>;

const attemptAddressSchema = z.object({
  line1: z.string().nullable(),
  postalCode: z.string().nullable(),
  city: z.string().nullable(),
  country: z.string().nullable(),
});
export type AttemptAddress = z.infer<typeof attemptAddressSchema>;

const accountAttemptSchema = z.object({
  id: z.string(),
  paymentId: z.string().nullable(),
  attemptedAt: z.iso.datetime(),
  amount: z.number().nullable(),
  currency: z.enum(CurrenciesArr).nullable(),
  status: attemptStatusSchema,
  /** Our own risk policy refused the checkout before any card was charged. */
  refusedByUs: z.boolean(),
  declineCode: z.string().nullable(),
  method: z.string().nullable(),
  name: z.string().nullable(),
  /** The account's own name, which our checkout link fills in. */
  nameFilledIn: z.boolean(),
  card: attemptCardSchema.nullable(),
  address: attemptAddressSchema.nullable(),
  streetAvs: cardCheckSchema.nullable(),
  zipAvs: cardCheckSchema.nullable(),
  threeDs: z.boolean().nullable(),
  buyerCountry: z.string().nullable(),
  network: networkSchema.nullable(),
});
export type AccountAttempt = z.infer<typeof accountAttemptSchema>;

const accountLinkSchema = z.object({
  userId: z.uuid(),
  by: z.enum(["card", "profile", "device", "network"]),
  card: attemptCardSchema.nullable(),
});
export type AccountLink = z.infer<typeof accountLinkSchema>;

export const attemptReportSchema = z.object({
  attempts: z.array(accountAttemptSchema),
  links: z.array(accountLinkSchema),
  /** Distinct values in the last hours before the newest attempt. */
  summary: z.object({
    cards: z.number().int(),
    names: z.number().int(),
    addresses: z.number().int(),
    countries: z.number().int(),
    buyerCountries: z.number().int(),
    foreignAttempts: z.number().int(),
    fraudDeclines: z.number().int(),
    sharedCardAccounts: z.number().int(),
  }),
});
export type AttemptReport = z.infer<typeof attemptReportSchema>;

export const assessmentSchema = z.object({
  score: z.number().int(),
  level: z.enum(PaymentRiskLevelDB),
  action: z.enum(PaymentRiskActionDB),
  reasons: z.array(paymentRiskSignalSchema.pick({ code: true, points: true })),
  assessedAt: z.iso.datetime(),
});

export const blockReasonSchema = z.enum(cardPaymentBlockReasons);

export function cardCheck(
  value: string | null,
): z.infer<typeof cardCheckSchema> | null {
  switch (value?.toLowerCase()) {
    case "pass":
      return "pass";
    case "fail":
      return "fail";
    case "unavailable":
      return "unavailable";
    case "unchecked":
    case "unprocessed":
      return "unchecked";
    default:
      return null;
  }
}
