import { createHmac } from "node:crypto";

import {
  decryptEnvValue,
  encryptEnvValue,
  isEncryptedValue,
} from "next-vibe/env/env-crypto";
import { identityEnv } from "next-vibe/identity/env";
import { z } from "zod";

import { paymentAttemptAmountSchema } from "../../risk/attempt-activity";
import { cardholderTokenKeys } from "../../risk/card-identity/name-tokens";
import {
  cardIdentityKey,
  whopCardDisplayKey,
  whopCardFingerprint,
  whopCardNumberKey,
} from "../../risk/card-identity/whop";
import {
  buildPreCaptureAttemptSnapshot,
  preCaptureAttemptSnapshotSchema,
} from "../../risk/pre-capture-snapshot";
import { type WhopPayment, whopPaymentFields } from "./api";

export const whopAttemptEvidenceSchema = z.object({
  cardFingerprint: z.string().optional(),
  methodKey: z.string().optional(),
  cardDisplayKey: z.string().optional(),
  /** Card number parts only; set on declines that carry no expiry too. */
  cardNumberKey: z.string().optional(),
  cardholderTokens: z.array(z.string()).optional(),
  providerAccount: z.string().optional(),
  riskScore: z.number().nonnegative().nullish().catch(null),
  cardholderKey: z.string().optional(),
  attemptedAt: z.iso.datetime(),
  price: paymentAttemptAmountSchema.optional(),
  preCaptureAttempt: preCaptureAttemptSnapshotSchema.optional(),
});

export type WhopAttemptEvidence = z.infer<typeof whopAttemptEvidenceSchema>;

/** Comparable across providers. Store only the HMAC of the normalized name. */
export function cardholderComparisonKey(
  name: string | null | undefined,
): string | undefined {
  const normalized = name
    ?.normalize("NFKC")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ");
  if (!normalized) {
    return undefined;
  }
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update("payment-cardholder:v1:")
    .update(normalized)
    .digest("hex");
}

export function whopSavedMethodKey(
  id: string | null | undefined,
): string | undefined {
  return id ? cardIdentityKey("whop-saved-method", id) : undefined;
}

export function whopAttemptEvidence(
  payment: WhopPayment,
  occurredAt: string | undefined,
): WhopAttemptEvidence {
  const card = payment.payment_instrument?.card;
  // The attempt timestamp is preferred over creation of the payment object.
  const attemptDate = [
    payment.last_payment_attempt_at,
    occurredAt,
    payment.created_at,
  ].find((value) => value && Number.isFinite(Date.parse(value)));
  return {
    cardFingerprint: whopCardFingerprint(card),
    methodKey: whopSavedMethodKey(payment.payment_method_id),
    cardDisplayKey: whopCardDisplayKey(card),
    cardNumberKey: whopCardNumberKey(card),
    cardholderTokens: cardholderTokenKeys(payment.billing_address?.name),
    providerAccount: payment.user?.id || undefined,
    riskScore: payment.risk_score,
    cardholderKey: cardholderComparisonKey(payment.billing_address?.name),
    attemptedAt: attemptDate
      ? new Date(attemptDate).toISOString()
      : new Date(0).toISOString(),
    preCaptureAttempt: buildPreCaptureAttemptSnapshot(
      payment,
      occurredAt,
      payment.decline_code,
    ),
  };
}

const attemptMailSchema = z.object({
  name: z.string().nullish(),
  last4: z
    .string()
    .regex(/^\d{4}$/u)
    .nullish(),
  country: z.string().nullish(),
  cardCountry: z.string().nullish(),
  brand: z.string().nullish(),
  bin: z.string().nullish(),
});
const attemptMailEnvelopeSchema = z.object({
  data: whopPaymentFields.pick({
    id: true,
    billing_address: true,
    payment_instrument: true,
  }),
});

function attemptMailKey(): Buffer {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update("whop-attempt-ops-mail:v1")
    .digest();
}

/** Keep only the signed-decline details used by risk comparisons and internal mail. */
export function encryptWhopAttemptMailEvidence(
  body: string,
  paymentId: string,
): string | undefined {
  try {
    const parsed = attemptMailEnvelopeSchema.safeParse(JSON.parse(body));
    if (!parsed.success || parsed.data.data.id !== paymentId) {
      return undefined;
    }
    const { billing_address, payment_instrument } = parsed.data.data;
    const card = payment_instrument?.card;
    const name = billing_address?.name?.trim();
    const last4 = card?.last4?.match(/^\d{4}$/u)?.[0];
    const country = card?.issuing_country ?? billing_address?.country;
    return name || last4 || country
      ? encryptEnvValue(
          JSON.stringify({
            name,
            last4,
            country,
            cardCountry: card?.issuing_country,
            brand: card?.brand,
            bin: card?.issuer_identification_number,
          }),
          attemptMailKey(),
        )
      : undefined;
  } catch {
    return undefined;
  }
}

export function decryptWhopAttemptMailEvidence(
  ciphertext: string,
): z.infer<typeof attemptMailSchema> | undefined {
  if (!isEncryptedValue(ciphertext)) {
    return undefined;
  }
  const plaintext = decryptEnvValue(ciphertext, attemptMailKey());
  if (!plaintext) {
    return undefined;
  }
  try {
    const parsed = attemptMailSchema.safeParse(JSON.parse(plaintext));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}
