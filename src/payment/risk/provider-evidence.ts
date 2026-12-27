import "server-only";

import { and, desc, eq, inArray, isNotNull, lte, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type Stripe from "stripe";
import { z } from "zod";

import { paymentWebhooks } from "../db";
import {
  cardholderComparisonKey,
  decryptWhopAttemptMailEvidence,
} from "../providers/whop/attempt-evidence";
import { billingNameIssueSchema, classifyBillingName } from "./billing-name";
import { cardholderTokenKeys } from "./card-identity/name-tokens";
import {
  whopCardDisplayKey,
  whopCardFingerprint,
  whopCardNumberKey,
  whopFingerprintCardSchema,
} from "./card-identity/whop";
import { stripeChargeIntent, webhookPayload } from "./provider-payload";
import { avsCheckSchema, isGibberishBillingAddress } from "./rules";

export const WHOP_PAYMENT_PREFIX = "whop_payment_";
export const WHOP_PAID_EVIDENCE_EVENTS = [
  "checkout.session.completed",
  "invoice.paid",
];
export const CARD_PAYMENT_METHODS = ["card", "apple_pay", "google_pay"];
export const whopPaymentData = sql`${webhookPayload(paymentWebhooks.data)}->'data'`;
export const whopCard = sql`(${whopPaymentData}->'payment_instrument'->'card')`;
export const whopIin = sql`(${whopCard}->>'issuer_identification_number')`;
export const whopLastFour = sql`(${whopCard}->>'last4')`;
export const whopBillingAddress = sql`(${whopPaymentData}->'billing_address')`;
export const whopPaymentMethod = sql<string>`${whopPaymentData}->>'payment_method_type'`;
export const whopChecks = sql`(${whopPaymentData}->'verification_checks')`;
const stripeChargeData = sql`${webhookPayload(paymentWebhooks.data)}->'data'->'object'`;
const stripeChargeEvent = sql`${paymentWebhooks.eventType} in ('charge.succeeded', 'charge.updated')`;
const stripeAllChargeEvents = sql`${paymentWebhooks.eventType} in ('charge.succeeded', 'charge.updated', 'charge.failed', 'charge.pending')`;
const riskScoreSchema = z.number().min(0).max(100).nullish().catch(null);
const textField = z.string().nullish().catch(null);
const riskLevelSchema = z
  .enum(["normal", "elevated", "highest", "not_assessed", "unknown"])
  .nullish()
  .catch(null);

const cardEvidenceSchema = z.object({
  riskScore: riskScoreSchema,
  threeDsVerified: z.boolean().nullish().catch(null),
  country: textField,
  cardCountry: textField,
  last4: z
    .string()
    .regex(/^\d{4}$/u)
    .nullish()
    .catch(null),
  city: textField,
  state: textField,
  postal_code: textField,
  paidAt: textField,
  method: textField,
  cardIdentity: textField,
  /** Same card across attempts: Whop card number key, Stripe fingerprint. */
  attemptCardIdentity: textField,
  cardDisplayKey: textField,
  /** In-memory only for spelling/prefix name comparison; never persisted. */
  cardholderName: textField,
  cardholderTokens: z.array(z.string()).optional(),
  whopCard: whopFingerprintCardSchema.nullish().catch(null),
  cardholderKey: textField,
  providerAccount: textField,
  riskLevel: riskLevelSchema,
  // Used in memory to look up checkout country.
  checkoutIp: textField,
  avsAddressFailed: z.boolean().optional(),
  avsZipFailed: z.boolean().optional(),
  /** Merged address check; Whop only (Stripe leaves it unknown). */
  avsCheck: avsCheckSchema.optional(),
  billingNameIssue: billingNameIssueSchema.optional(),
  gibberishBillingAddress: z.boolean().optional(),
  cardholderNameCheckFailed: z.boolean().optional(),
});
export type CardPaymentEvidence = z.infer<typeof cardEvidenceSchema>;

const whopEvidenceRowSchema = cardEvidenceSchema.extend({
  cardholderName: textField,
  addressLine1: textField,
  avsAddressCheck: textField,
  avsZipCheck: textField,
  cardholderNameCheck: textField,
});

export function whopAvsFailed(value: string | null | undefined): boolean {
  return value?.toLowerCase() === "fail";
}

const whopEvidenceFields = {
  riskScore: sql`${whopPaymentData}->'risk_score'`,
  threeDsVerified: sql`${whopPaymentData}->'three_ds_verified'`,
  country: sql`${whopBillingAddress}->>'country'`,
  cardCountry: sql`${whopCard}->>'issuing_country'`,
  last4: whopLastFour,
  city: sql`${whopBillingAddress}->'city'`,
  state: sql`${whopBillingAddress}->>'state'`,
  postal_code: sql`${whopBillingAddress}->>'postal_code'`,
  paidAt: sql`${whopPaymentData}->>'paid_at'`,
  method: whopPaymentMethod,
  // Only used to count distinct instruments and profiles for this account.
  whopCard: sql`${whopCard}`,
  providerAccount: sql`${whopPaymentData}->'user'->>'id'`,
  cardholderName: sql`${whopBillingAddress}->'name'`,
  addressLine1: sql`${whopBillingAddress}->>'line1'`,
  checkoutIp: sql`${whopPaymentData}->'ip_address'`,
  avsAddressCheck: sql`${whopChecks}->'address_line1'`,
  avsZipCheck: sql`${whopChecks}->'zip_code'`,
  cardholderNameCheck: sql`${whopChecks}->'card_holder_name'`,
};

export async function loadWhopEvidence(
  paymentIds: readonly string[],
  options?: { includeAllEvents?: boolean; through?: Date },
): Promise<Map<string, CardPaymentEvidence>> {
  const evidence = new Map<string, CardPaymentEvidence>();
  if (paymentIds.length === 0) {
    return evidence;
  }
  const rows = await db
    .select({ id: paymentWebhooks.providerEventId, ...whopEvidenceFields })
    .from(paymentWebhooks)
    .where(
      and(
        inArray(
          paymentWebhooks.providerEventId,
          paymentIds.map((id) => `${WHOP_PAYMENT_PREFIX}${id}`),
        ),
        options?.through
          ? lte(paymentWebhooks.createdAt, options.through)
          : undefined,
        options?.includeAllEvents
          ? undefined
          : inArray(paymentWebhooks.eventType, WHOP_PAID_EVIDENCE_EVENTS),
      ),
    );
  // The signed body is recorded before fulfillment, which includes sending the mail.
  for (const row of rows) {
    const parsed = whopEvidenceFromRow(row);
    if (parsed) {
      evidence.set(row.id.slice(WHOP_PAYMENT_PREFIX.length), parsed);
    }
  }
  return evidence;
}

/** Match Whop failure snapshots by payment and attempt time; use creation only as a fallback. */
export async function loadWhopDeclineEvidence(
  attempts: ReadonlyMap<string, Date>,
): Promise<Map<string, CardPaymentEvidence>> {
  const evidence = new Map<string, CardPaymentEvidence>();
  if (attempts.size === 0) {
    return evidence;
  }
  const id = sql<string>`${whopPaymentData}->>'id'`;
  const envelope = webhookPayload(paymentWebhooks.data);
  const event = sql<string>`${envelope}->>'type'`;
  const cardholderMail = sql<
    string | null
  >`${whopPaymentData}->>'cardholderMail'`;
  const rows = await db
    .select({
      id,
      event,
      mail: cardholderMail,
      attemptedAt: sql<
        string | null
      >`${whopPaymentData}->'whopAttempt'->>'attemptedAt'`,
      ...whopEvidenceFields,
    })
    .from(paymentWebhooks)
    .where(
      and(
        inArray(paymentWebhooks.eventType, [
          "whop.ignored",
          "payment_intent.payment_failed",
          "invoice.payment_failed",
          "whop.payment.canceled",
        ]),
        inArray(id, [...attempts.keys()]),
        or(
          isNotNull(sql`${whopBillingAddress}->>'name'`),
          isNotNull(whopLastFour),
          isNotNull(cardholderMail),
        ),
      ),
    )
    .orderBy(desc(paymentWebhooks.createdAt));
  for (const row of rows) {
    if (row.event === "payment.created" && !evidence.has(row.id)) {
      const parsed = whopEvidenceFromRow(row);
      if (parsed) {
        evidence.set(row.id, parsed);
      }
    }
  }
  for (const row of rows.toReversed()) {
    if (
      !row.mail ||
      !row.attemptedAt ||
      Date.parse(row.attemptedAt) !== attempts.get(row.id)?.getTime()
    ) {
      continue;
    }
    const display = decryptWhopAttemptMailEvidence(row.mail);
    if (display) {
      const earlier = evidence.get(row.id);
      evidence.set(row.id, {
        ...earlier,
        cardholderName: display.name ?? earlier?.cardholderName,
        cardholderKey: display.name
          ? cardholderComparisonKey(display.name)
          : earlier?.cardholderKey,
        cardholderTokens: display.name
          ? cardholderTokenKeys(display.name)
          : earlier?.cardholderTokens,
        last4: display.last4 ?? earlier?.last4,
        cardCountry: display.country ?? earlier?.cardCountry,
      });
    }
  }
  return evidence;
}

function whopEvidenceFromRow(
  row: Parameters<typeof whopEvidenceRowSchema.safeParse>[0],
): CardPaymentEvidence | null {
  const parsed = whopEvidenceRowSchema.safeParse(row);
  if (!parsed.success) {
    return null;
  }
  const {
    cardholderName,
    addressLine1,
    avsAddressCheck,
    avsZipCheck,
    cardholderNameCheck,
    ...cardEvidence
  } = parsed.data;
  return {
    ...cardEvidence,
    cardIdentity: whopCardFingerprint(cardEvidence.whopCard),
    attemptCardIdentity: whopCardNumberKey(cardEvidence.whopCard),
    cardDisplayKey: whopCardDisplayKey(cardEvidence.whopCard),
    cardholderName,
    cardholderTokens: cardholderTokenKeys(cardholderName),
    cardholderKey: cardholderComparisonKey(cardholderName),
    avsAddressFailed: whopAvsFailed(avsAddressCheck),
    avsZipFailed: whopAvsFailed(avsZipCheck),
    avsCheck: whopAvsCheck(avsAddressCheck, avsZipCheck),
    cardholderNameCheckFailed: whopAvsFailed(cardholderNameCheck),
    billingNameIssue: classifyBillingName(cardholderName, cardEvidence.city),
    ...(isGibberishBillingAddress(addressLine1) && {
      gibberishBillingAddress: true,
    }),
  };
}

const jsonObject = z.record(z.string(), z.json());
type JsonObject = z.infer<typeof jsonObject>;

function child(value: JsonObject | null, key: string): JsonObject | null {
  const parsed = jsonObject.safeParse(value?.[key]);
  return parsed.success ? parsed.data : null;
}

/**
 * The same evidence loadWhopEvidence reads from a stored delivery, taken from
 * a signed Whop payment object in memory (a held payment has no stored
 * success delivery yet).
 */
export function whopEvidenceFromPayment(
  payment: JsonObject,
): CardPaymentEvidence | null {
  const card = child(child(payment, "payment_instrument"), "card");
  const billing = child(payment, "billing_address");
  const checks = child(payment, "verification_checks");
  return whopEvidenceFromRow({
    riskScore: payment.risk_score,
    threeDsVerified: payment.three_ds_verified,
    country: billing?.country,
    cardCountry: card?.issuing_country,
    city: billing?.city,
    state: billing?.state,
    postal_code: billing?.postal_code,
    paidAt: payment.paid_at,
    method: payment.payment_method_type,
    whopCard: card,
    last4: card?.last4,
    providerAccount: child(payment, "user")?.id,
    cardholderName: billing?.name,
    addressLine1: billing?.line1,
    checkoutIp: payment.ip_address,
    avsAddressCheck: checks?.address_line1,
    avsZipCheck: checks?.zip_code,
    cardholderNameCheck: checks?.card_holder_name,
  });
}

/**
 * Whop's merged address check (`avs_check`): PASS when every checked part
 * matched, PARTIAL when one of street / postal code matched and the other
 * failed, FAIL when no checked part matched.
 */
export function whopAvsCheck(
  addressCheck: string | null | undefined,
  zipCheck: string | null | undefined,
): "PASS" | "PARTIAL" | "FAIL" | "UNAVAILABLE" | "UNCHECKED" {
  const parts = [addressCheck, zipCheck].map((value) => value?.toUpperCase());
  const failed = parts.filter((value) => value === "FAIL").length;
  const passed = parts.filter((value) => value === "PASS").length;
  if (failed > 0) {
    return passed > 0 ? "PARTIAL" : "FAIL";
  }
  if (passed > 0) {
    return "PASS";
  }
  return parts.includes("UNAVAILABLE") ? "UNAVAILABLE" : "UNCHECKED";
}

const stripeChargeSchema = z.object({
  created: z.number().int().nonnegative(),
  paid: z.boolean(),
  payment_method_details: z.object({
    type: z.string(),
    card: z
      .object({
        country: textField,
        fingerprint: textField,
        last4: textField,
        three_d_secure: z.object({ result: textField }).nullish(),
      })
      .nullish(),
  }),
  billing_details: z
    .object({
      name: textField,
      address: z
        .object({
          line1: textField,
          country: textField,
          city: textField,
          state: textField,
          postal_code: textField,
        })
        .nullish(),
    })
    .nullish(),
  outcome: z
    .object({ risk_score: riskScoreSchema, risk_level: riskLevelSchema })
    .nullish(),
});

export function stripeCardEvidence(
  charge: z.infer<ReturnType<typeof z.json>> | StripeChargeInput,
  options?: { allowUnpaid?: boolean },
): CardPaymentEvidence | undefined {
  const parsed = stripeChargeSchema.safeParse(charge);
  if (!parsed.success || (!options?.allowUnpaid && !parsed.data.paid)) {
    return undefined;
  }
  const { created, billing_details, outcome, payment_method_details } =
    parsed.data;
  const card = payment_method_details.card;
  const threeDs = card?.three_d_secure?.result;
  return {
    paidAt: new Date(created * 1000).toISOString(),
    method: payment_method_details.type,
    riskScore: outcome?.risk_score,
    riskLevel: outcome?.risk_level,
    threeDsVerified: card ? threeDs === "authenticated" : null,
    cardCountry: card?.country,
    last4: card?.last4?.match(/^\d{4}$/u)?.[0],
    cardIdentity: card?.fingerprint,
    attemptCardIdentity: card?.fingerprint,
    cardholderName: billing_details?.name,
    cardholderTokens: cardholderTokenKeys(billing_details?.name),
    cardholderKey: cardholderComparisonKey(billing_details?.name),
    country: billing_details?.address?.country,
    city: billing_details?.address?.city,
    state: billing_details?.address?.state,
    postal_code: billing_details?.address?.postal_code,
    ...(isGibberishBillingAddress(billing_details?.address?.line1) && {
      gibberishBillingAddress: true,
    }),
  };
}

type StripeChargeInput = Pick<
  Stripe.Charge,
  "created" | "paid" | "billing_details" | "outcome" | "payment_method_details"
>;

export async function loadStripeEvidence(
  intentId: string,
  options?: { includeUnpaid?: boolean; through?: Date },
): Promise<CardPaymentEvidence | undefined> {
  const [row] = await db
    .select({
      charge: sql<z.infer<ReturnType<typeof z.json>>>`${stripeChargeData}`,
    })
    .from(paymentWebhooks)
    .where(
      and(
        options?.includeUnpaid ? stripeAllChargeEvents : stripeChargeEvent,
        eq(stripeChargeIntent(paymentWebhooks.data), intentId),
        options?.through
          ? lte(paymentWebhooks.createdAt, options.through)
          : undefined,
        options?.includeUnpaid
          ? undefined
          : sql`${stripeChargeData}->'paid' = 'true'::jsonb`,
      ),
    )
    .orderBy(desc(paymentWebhooks.createdAt))
    .limit(1);
  return row
    ? stripeCardEvidence(row.charge, { allowUnpaid: options?.includeUnpaid })
    : undefined;
}

export function paymentEvidenceDate(
  value: string | null | undefined,
): Date | null {
  const paidAt = value ? new Date(value) : null;
  return paidAt && Number.isFinite(paidAt.getTime()) ? paidAt : null;
}

export function isCardPaymentMethod(
  method: string | null | undefined,
): boolean {
  return typeof method === "string" && CARD_PAYMENT_METHODS.includes(method);
}
