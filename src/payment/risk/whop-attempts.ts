import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { ownedByAccount } from "@/credits/deleted-account-reference";
import { subscriptions } from "@/subscription/db";

import { paymentTransactions, paymentWebhooks } from "../db";
import { PaymentProvider } from "../enum";
import { whopCheckoutIdSql, whopPaymentSchema } from "../providers/whop/api";
import {
  decryptWhopAttemptMailEvidence,
  whopAttemptEvidenceSchema,
  whopSavedMethodKey,
} from "../providers/whop/attempt-evidence";
import {
  type AttemptAddress,
  type AttemptCard,
  cardCheck,
  type providerAttemptSchema,
} from "./attempt-dossier/evidence";
import type { PaymentMethodObservation } from "./attempt-rules";
import { whopCardDisplayKey, whopCardNumberKey } from "./card-identity/whop";
import { preCaptureAttemptSnapshotSchema } from "./pre-capture-snapshot";
import { paymentEvidenceDate } from "./provider-evidence";

type AttemptResult = z.infer<typeof providerAttemptSchema>["status"];

export interface WhopMethodAttempt extends PaymentMethodObservation {
  id: string;
  membershipId: string | null;
  attemptedAt: Date;
  status: AttemptResult;
  result: string;
  failureCode: string | null;
  streetAvs: z.infer<typeof providerAttemptSchema>["streetAvs"];
  zipAvs: z.infer<typeof providerAttemptSchema>["zipAvs"];
  threeDs: boolean | null;
  riskScore: number | null;
  ip: string | null;
  /** Our account in the checkout metadata; stored declines lack it. */
  accountId: string | null;
  card: AttemptCard | null;
  /** As entered at the checkout: name and billing address. */
  billing: AttemptBilling | null;
}

export interface AttemptBilling extends AttemptAddress {
  name: string | null;
}

const results = {
  "payment.created": "pending",
  "payment.requires_action": "pending",
  "payment.pending": "pending",
  "payment.authorized": "pending",
  "payment.succeeded": "paid",
  "invoice.paid": "paid",
  "checkout.session.completed": "paid",
  "payment.failed": "failed",
  "payment_intent.payment_failed": "failed",
  "invoice.payment_failed": "failed",
  "payment.canceled": "canceled",
  "whop.payment.canceled": "canceled",
  "setup_intent.requires_action": "pending",
  "setup_intent.processing": "pending",
  "setup_intent.succeeded": "pending",
  "setup_intent.canceled": "canceled",
} satisfies Record<string, AttemptResult>;

const eventKinds = [
  "whop.ignored",
  "whop.payment.pending",
  "whop.payment.held",
  "whop.payment.canceled",
  "payment_intent.payment_failed",
  "invoice.payment_failed",
  "checkout.session.completed",
  "invoice.paid",
];

const storedBodySchema = z.union([z.string(), z.record(z.string(), z.json())]);

const deliverySchema = z.object({
  type: z.string().optional(),
  timestamp: z.string().nullish(),
  data: whopPaymentSchema.and(
    z.object({
      whopAttempt: whopAttemptEvidenceSchema
        .partial()
        .extend({
          preCaptureAttempt: preCaptureAttemptSnapshotSchema
            .partial()
            .nullish(),
        })
        .nullish()
        .catch(undefined),
      last_setup_error: z.object({ code: z.string().nullish() }).nullish(),
      // A stored decline keeps the buyer's details only in encrypted form.
      cardholderMail: z.string().nullish().catch(null),
    }),
  ),
});

export function readWhopMethodAttempt(
  body: z.infer<typeof storedBodySchema>,
  observedAt: Date,
  id: string,
  storedKind?: string,
): WhopMethodAttempt | null {
  let parsed;
  try {
    parsed = deliverySchema.safeParse(
      typeof body === "string" ? JSON.parse(body) : body,
    );
  } catch {
    return null;
  }
  if (!parsed.success) {
    return null;
  }
  const { data, timestamp } = parsed.data;
  const type = parsed.data.type ?? storedKind ?? "";
  const kind = Object.entries(results).find(([key]) => key === type)?.[1];
  if (
    !kind ||
    (!type.startsWith("setup_intent.") && !data.id.startsWith("pay_"))
  ) {
    return null;
  }
  const setup = type.startsWith("setup_intent.");
  const card = data.payment_instrument?.card;
  const address = data.billing_address;
  const kept = data.cardholderMail
    ? decryptWhopAttemptMailEvidence(data.cardholderMail)
    : undefined;
  const evidence = data.whopAttempt;
  const snapshot = evidence?.preCaptureAttempt;
  const method =
    data.payment_method_type ??
    data.payment_instrument?.payment_method_type ??
    snapshot?.paymentMethodType ??
    (card || evidence?.cardNumberKey ? "card" : null);
  const displayKey =
    evidence?.cardDisplayKey ?? whopCardDisplayKey(card) ?? null;
  const instrument = evidence?.cardNumberKey ?? whopCardNumberKey(card) ?? null;
  const methodToken =
    evidence?.methodKey ?? whopSavedMethodKey(data.payment_method_id) ?? null;
  return {
    id,
    observedAt,
    paymentId: data.id,
    checkoutId: data.checkout_configuration_id ?? null,
    membershipId: data.membership_id ?? null,
    submissionAt:
      paymentEvidenceDate(
        evidence?.attemptedAt ?? data.last_payment_attempt_at,
      ) ?? undefined,
    methodAt:
      paymentEvidenceDate(
        evidence?.attemptedAt ??
          data.last_payment_attempt_at ??
          (kind === "paid" ? data.created_at : null) ??
          timestamp ??
          data.created_at,
      ) ?? observedAt,
    attemptedAt:
      paymentEvidenceDate(
        (kind === "paid" ? data.paid_at : null) ??
          evidence?.attemptedAt ??
          data.last_payment_attempt_at ??
          timestamp ??
          data.created_at,
      ) ?? observedAt,
    method,
    instrument,
    methodToken,
    displayKey,
    setup,
    status: kind,
    result: setup ? type : (data.substatus ?? data.status ?? type),
    failureCode: data.decline_code ?? data.last_setup_error?.code ?? null,
    streetAvs:
      cardCheck(data.verification_checks?.address_line1 ?? null) ??
      (snapshot?.avsAddressFailed === true
        ? "fail"
        : snapshot?.avsAddressFailed === false
          ? "pass"
          : null),
    zipAvs:
      cardCheck(data.verification_checks?.zip_code ?? null) ??
      (snapshot?.avsZipFailed === true
        ? "fail"
        : snapshot?.avsZipFailed === false
          ? "pass"
          : null),
    threeDs: data.three_ds_verified ?? snapshot?.threeDsVerified ?? null,
    riskScore: data.risk_score ?? evidence?.riskScore ?? null,
    ip: data.ip_address ?? null,
    accountId:
      typeof data.metadata?.userId === "string" ? data.metadata.userId : null,
    card:
      card || kept?.last4
        ? {
            brand: card?.brand ?? kept?.brand ?? null,
            bin: card?.issuer_identification_number ?? kept?.bin ?? null,
            last4: card?.last4 ?? kept?.last4 ?? null,
            country: card?.issuing_country ?? kept?.cardCountry ?? null,
          }
        : null,
    billing:
      address || kept?.name
        ? {
            name: address?.name ?? kept?.name ?? null,
            line1: address?.line1 ?? null,
            postalCode: address?.postal_code ?? null,
            city: address?.city ?? null,
            country: address?.country ?? null,
          }
        : null,
  };
}

const webhook = paymentWebhooks;
const payload = sql`(case
  when jsonb_typeof(${webhook.data}) = 'object' then ${webhook.data}
  when pg_input_is_valid(${webhook.data} #>> '{}', 'jsonb')
    then (${webhook.data} #>> '{}')::jsonb
end)->'data'`;

export async function loadWhopMethodAttempts({
  intents,
  checkouts,
  memberships = [],
  since,
  until,
}: {
  intents: string[];
  checkouts: string[];
  memberships?: string[];
  since?: Date;
  until?: Date;
}): Promise<WhopMethodAttempt[]> {
  if (!intents.length && !checkouts.length && !memberships.length) {
    return [];
  }
  const rows = await db
    .select({
      id: webhook.id,
      body: webhook.data,
      kind: webhook.eventType,
      observedAt: webhook.createdAt,
    })
    .from(webhook)
    .where(
      and(
        inArray(webhook.eventType, eventKinds),
        sql`left(${webhook.providerEventId}, 5) = 'whop_'`,
        since ? gte(webhook.createdAt, since) : undefined,
        until ? lte(webhook.createdAt, until) : undefined,
        or(
          intents.length ? inArray(sql`${payload}->>'id'`, intents) : undefined,
          checkouts.length
            ? inArray(whopCheckoutIdSql(payload), checkouts)
            : undefined,
          memberships.length
            ? inArray(sql`${payload}->>'membership_id'`, memberships)
            : undefined,
        ),
      ),
    )
    .orderBy(desc(webhook.createdAt), desc(webhook.id));
  return rows.flatMap(({ id, body, kind, observedAt }) => {
    const input = storedBodySchema.safeParse(body);
    const attempt =
      input.success && readWhopMethodAttempt(input.data, observedAt, id, kind);
    return attempt ? [attempt] : [];
  });
}

/** Join a signed event to authoritative checkout, payment or membership ownership. */
export async function findWhopAttemptOwner(
  attempt: WhopMethodAttempt,
): Promise<{ paymentId: string; userId: string } | null> {
  const payment = paymentTransactions;
  const owners = await db
    .select({
      paymentId: payment.id,
      userId: payment.userId,
    })
    .from(payment)
    .where(
      and(
        eq(payment.provider, PaymentProvider.WHOP),
        or(
          attempt.checkoutId
            ? eq(payment.providerSessionId, attempt.checkoutId)
            : undefined,
          eq(payment.providerPaymentIntentId, attempt.paymentId),
          attempt.membershipId
            ? sql`${payment.metadata}->>'subscriptionId' = ${attempt.membershipId}`
            : undefined,
        ),
      ),
    )
    .orderBy(desc(payment.createdAt));
  const owner = owners[0];
  return owner?.userId && owners.every((row) => row.userId === owner.userId)
    ? { paymentId: owner.paymentId, userId: owner.userId }
    : null;
}

export async function loadAccountWhopMethodAttempts(
  userId: string,
  since: Date,
  until: Date,
): Promise<WhopMethodAttempt[]> {
  const payment = paymentTransactions;
  const [anchors, membership] = await Promise.all([
    db
      .select({
        intent: payment.providerPaymentIntentId,
        session: payment.providerSessionId,
        membership: sql<string | null>`${payment.metadata}->>'subscriptionId'`,
      })
      .from(payment)
      .where(
        and(
          ownedByAccount(payment, userId),
          eq(payment.provider, PaymentProvider.WHOP),
          or(
            isNotNull(payment.providerSessionId),
            isNotNull(payment.providerPaymentIntentId),
          ),
        ),
      ),
    db
      .select({ id: subscriptions.providerSubscriptionId })
      .from(subscriptions)
      .where(
        and(
          ownedByAccount(subscriptions, userId),
          eq(subscriptions.provider, PaymentProvider.WHOP),
        ),
      ),
  ]);
  return loadWhopMethodAttempts({
    intents: [
      ...new Set(anchors.flatMap(({ intent }) => (intent ? [intent] : []))),
    ],
    checkouts: [
      ...new Set(
        anchors.flatMap(({ session }) =>
          session && !session.startsWith("pay_") ? [session] : [],
        ),
      ),
    ],
    memberships: [
      ...new Set(
        [
          ...anchors.map((anchor) => anchor.membership),
          ...membership.map(({ id }) => id),
        ].filter((id) => id !== null),
      ),
    ],
    since,
    until,
  });
}
