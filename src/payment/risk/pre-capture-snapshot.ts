import { z } from "zod";

import type { WhopPayment } from "../providers/whop/api";
import {
  avsCheckSchema,
  knownCountry,
  paymentRiskFactsSchema,
  paymentRiskSignalSchema,
} from "./rules";

export const PRE_CAPTURE_SNAPSHOT_METADATA_KEY = "preCaptureSnapshot";

export const preCaptureCheckoutSnapshotSchema = z.object({
  capturedAt: z.iso.datetime(),
  rulesVersion: z.number().int(),
  provider: z.string(),
  offerProductId: z.string().nullable(),
  offerInterval: z.string(),
  amountMinor: z.number().int().nonnegative(),
  currency: z.string(),
  accountAgeMinutes: z.number().nullable(),
  usageCredits: z.number().nullable(),
  checkoutIpCountry: z.string().nullable(),
  checkoutNetworkKind: z.string().nullable(),
  signupNetworkKind: z.string().nullable(),
  highRiskOfferDeclined: z.boolean(),
  cardBlocked: z.boolean(),
  checkoutRiskReason: z.string().nullable(),
  relatedAccounts: z.number().int().nonnegative(),
  strongRelatedAccounts: z.number().int().nonnegative(),
});
export type PreCaptureCheckoutSnapshot = z.infer<
  typeof preCaptureCheckoutSnapshotSchema
>;

export const preCaptureAttemptSnapshotSchema = z.object({
  capturedAt: z.iso.datetime(),
  providerPaymentId: z.string(),
  riskScore: z.number().nullable(),
  riskLevel: z.string().nullable(),
  threeDsVerified: z.boolean().nullable(),
  avsCheck: avsCheckSchema.nullable(),
  avsAddressFailed: z.boolean().nullable(),
  avsZipFailed: z.boolean().nullable(),
  cardCountry: z.string().nullable(),
  billingCountry: z.string().nullable(),
  paymentMethodType: z.string().nullable(),
  failureCode: z.string().nullable(),
});
export type PreCaptureAttemptSnapshot = z.infer<
  typeof preCaptureAttemptSnapshotSchema
>;

export const preCaptureHoldSnapshotSchema = z.object({
  capturedAt: z.iso.datetime(),
  rulesVersion: z.number().int(),
  providerPaymentId: z.string(),
  decision: z.string().nullable(),
  reason: z.string().nullable(),
  score: z.number().nullable(),
  level: z.string().nullable(),
  highRiskOfferDeclined: z.boolean().optional(),
  admissionOutcome: z.string().nullable().optional(),
  facts: paymentRiskFactsSchema.nullable(),
  signals: z.array(paymentRiskSignalSchema),
});
export type PreCaptureHoldSnapshot = z.infer<
  typeof preCaptureHoldSnapshotSchema
>;

export const preCaptureSnapshotSchema = z.object({
  checkout: preCaptureCheckoutSnapshotSchema.optional(),
  attempt: preCaptureAttemptSnapshotSchema.optional(),
  authorization: preCaptureHoldSnapshotSchema.optional(),
});
export type PreCaptureSnapshot = z.infer<typeof preCaptureSnapshotSchema>;

const avsValues = new Set([
  "PASS",
  "PARTIAL",
  "FAIL",
  "UNAVAILABLE",
  "UNCHECKED",
]);

function parseAvsCheck(
  value: string | null | undefined,
): z.infer<typeof avsCheckSchema> | null {
  const upper = value?.trim().toUpperCase();
  if (!upper || !avsValues.has(upper)) {
    return null;
  }
  const parsed = avsCheckSchema.safeParse(upper);
  return parsed.success ? parsed.data : null;
}

function parseAvsFailed(value: string | null | undefined): boolean | null {
  const upper = value?.trim().toUpperCase();
  if (!upper) {
    return null;
  }
  if (upper === "FAIL") {
    return true;
  }
  if (upper === "PASS") {
    return false;
  }
  return null;
}

/** Extract non-PII pre-capture provider signals from a Whop payment attempt. */
export function buildPreCaptureAttemptSnapshot(
  payment: WhopPayment,
  occurredAt: string | undefined,
  failureCode: string | null | undefined,
): PreCaptureAttemptSnapshot {
  const attemptDate = [
    payment.last_payment_attempt_at,
    occurredAt,
    payment.created_at,
  ].find((value) => value && Number.isFinite(Date.parse(value)));
  const checks = payment.verification_checks;
  const card = payment.payment_instrument?.card;
  return {
    capturedAt: attemptDate
      ? new Date(attemptDate).toISOString()
      : new Date().toISOString(),
    providerPaymentId: payment.id,
    riskScore:
      typeof payment.risk_score === "number" ? payment.risk_score : null,
    riskLevel: payment.risk_level ?? null,
    threeDsVerified:
      typeof payment.three_ds_verified === "boolean"
        ? payment.three_ds_verified
        : null,
    avsCheck: parseAvsCheck(payment.avs_check),
    avsAddressFailed: parseAvsFailed(checks?.address_line1),
    avsZipFailed: parseAvsFailed(checks?.zip_code),
    cardCountry: knownCountry(card?.issuing_country),
    billingCountry: knownCountry(payment.billing_address?.country),
    paymentMethodType: payment.payment_method_type ?? null,
    failureCode: failureCode ?? payment.decline_code ?? null,
  };
}
