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
