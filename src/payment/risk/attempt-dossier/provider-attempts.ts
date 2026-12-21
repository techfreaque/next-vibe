import "server-only";

import { and, desc, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import type { IpNetwork } from "@/leads/geo/asn/network-type";

import { paymentWebhooks } from "../../db";
import { WHOP_PAYMENT_PREFIX } from "../provider-evidence";
import {
  attemptStatusSchema,
  cardCheck,
  failureCodeSchema,
  providerAttemptSchema,
  providerRiskLevelSchema,
  threeDsSchema,
} from "./evidence";

type Attempt = z.infer<typeof providerAttemptSchema>;
const isoTimestamp = z.iso.datetime({ offset: true });
const cardMethods = ["card", "apple_pay", "google_pay"];
const whopFailureKinds = [
  "invoice.payment_failed",
  "payment_intent.payment_failed",
  "whop.payment.canceled",
];
const stripeChargeKinds = [
  "charge.succeeded",
  "charge.failed",
  "charge.updated",
  "charge.pending",
];

const json = sql`case
  when jsonb_typeof(${paymentWebhooks.data}) = 'object' then ${paymentWebhooks.data}
  when pg_input_is_valid(${paymentWebhooks.data} #>> '{}', 'jsonb')
    then (${paymentWebhooks.data} #>> '{}')::jsonb
end`;
const whop = sql`(${json})->'data'`;
const stripe = sql`(${json})->'data'->'object'`;

function timestamp(value: string | null): string | null {
  const parsed = isoTimestamp.safeParse(value);
  return parsed.success ? new Date(parsed.data).toISOString() : null;
}

function append(
  result: Map<string, Map<string, Attempt>>,
  intent: string,
  key: string,
  attempt: Attempt,
): void {
  const attempts = result.get(intent) ?? new Map<string, Attempt>();
  // Rows arrive newest delivery first. Older duplicate deliveries can fill
  // missing checks only when the underlying attempt identity is the same.
  const latest = attempts.get(key);
  const newer =
    latest?.status === "pending" && attempt.status !== "pending"
      ? attempt
      : latest;
  const older = newer === attempt ? latest : attempt;
  attempts.set(
    key,
    newer && older
      ? {
          ...newer,
          reason: newer.reason ?? older.reason,
          streetAvs: newer.streetAvs ?? older.streetAvs,
          zipAvs: newer.zipAvs ?? older.zipAvs,
          threeDs: newer.threeDs ?? older.threeDs,
          providerRiskScore: newer.providerRiskScore ?? older.providerRiskScore,
          providerRiskLevel: newer.providerRiskLevel ?? older.providerRiskLevel,
          network: newer.network ?? older.network,
        }
      : attempt,
  );
  result.set(intent, attempts);
}

function ordered(
  attempts: Map<string, Map<string, Attempt>>,
): Map<string, Attempt[]> {
  return new Map(
    [...attempts].map(([key, values]) => [
      key,
      [...values.values()].toSorted(
        (a, b) =>
          (b.attemptedAt ?? b.recordedAt).localeCompare(
            a.attemptedAt ?? a.recordedAt,
          ) || b.id.localeCompare(a.id),
      ),
    ]),
  );
}

export async function loadWhopAttempts(
  ids: string[],
  lookup: (ip: string | null) => IpNetwork,
): Promise<Map<string, Attempt[]>> {
  if (!ids.length) {
    return new Map();
  }
  const webhook = paymentWebhooks;
  const payId = sql<string | null>`${whop}->>'id'`;
  const rows = await db
    .select({
      id: webhook.id,
      recordedAt: webhook.createdAt,
      eventId: webhook.providerEventId,
      kind: webhook.eventType,
      payId,
      method: sql<string | null>`${whop}->>'payment_method_type'`,
      checkoutIp: sql<string | null>`${whop}->>'ip_address'`,
      paidAt: sql<string | null>`${whop}->>'paid_at'`,
      failedAt: sql<
        string | null
      >`coalesce(${whop}#>>'{whopAttempt,attemptedAt}', ${whop}->>'last_payment_attempt_at')`,
      reason: sql<string | null>`${whop}->>'decline_code'`,
      street: sql<
        string | null
      >`${whop}#>>'{verification_checks,address_line1}'`,
      zip: sql<string | null>`${whop}#>>'{verification_checks,zip_code}'`,
      threeDs: sql`${whop}->'three_ds_verified'`,
      riskScore: sql`${whop}->'risk_score'`,
    })
    .from(webhook)
    .where(sql`
    (${inArray(
      webhook.providerEventId,
      ids.map((id) => WHOP_PAYMENT_PREFIX + id),
    )}
      and ${inArray(webhook.eventType, ["checkout.session.completed", "invoice.paid"])})
    or (${inArray(webhook.eventType, whopFailureKinds)}
      and left(${webhook.providerEventId}, 5) = 'whop_'
      and ${inArray(payId, ids)})
  `)
    .orderBy(desc(webhook.createdAt), desc(webhook.id));

  const result = new Map<string, Map<string, Attempt>>();
  for (const row of rows) {
    if (!row.payId || (row.method && !cardMethods.includes(row.method))) {
      continue;
    }
    const status =
      row.kind === "whop.payment.canceled"
        ? "canceled"
        : whopFailureKinds.includes(row.kind)
          ? "failed"
          : "paid";
    if (status === "paid" && row.eventId !== WHOP_PAYMENT_PREFIX + row.payId) {
      continue;
    }
    const at = timestamp(status === "paid" ? row.paidAt : row.failedAt);
    append(result, row.payId, `${status}:${at ?? row.id}`, {
      id: row.id,
      attemptedAt: at,
      recordedAt: row.recordedAt.toISOString(),
      status,
      reason:
        status === "paid"
          ? null
          : (failureCodeSchema.safeParse(row.reason).data ?? null),
      streetAvs: cardCheck(row.street),
      zipAvs: cardCheck(row.zip),
      threeDs:
        row.threeDs === true
          ? "authenticated"
          : row.threeDs === false
            ? "not_verified"
            : null,
      providerRiskScore:
        providerAttemptSchema.shape.providerRiskScore.safeParse(row.riskScore)
          .data ?? null,
      providerRiskLevel: null,
      network: row.checkoutIp ? lookup(row.checkoutIp) : undefined,
    });
  }
  return ordered(result);
}

export async function loadStripeAttempts(
  ids: string[],
): Promise<Map<string, Attempt[]>> {
  if (!ids.length) {
    return new Map();
  }
  const webhook = paymentWebhooks;
  const intent = sql<string>`coalesce(${stripe}#>>'{payment_intent,id}', ${stripe}->>'payment_intent')`;
  const card = sql`${stripe}#>'{payment_method_details,card}'`;
  const rows = await db
    .select({
      id: webhook.id,
      recordedAt: webhook.createdAt,
      intent,
      chargeId: sql<string | null>`${stripe}->>'id'`,
      created: sql`${stripe}->'created'`,
      status: sql<string | null>`${stripe}->>'status'`,
      kind: webhook.eventType,
      outcomeReason: sql<string | null>`${stripe}#>>'{outcome,reason}'`,
      failureCode: sql<string | null>`${stripe}->>'failure_code'`,
      street: sql<string | null>`${card}#>>'{checks,address_line1_check}'`,
      zip: sql<string | null>`${card}#>>'{checks,address_postal_code_check}'`,
      threeDs: sql<string | null>`${card}#>>'{three_d_secure,result}'`,
      riskScore: sql`${stripe}#>'{outcome,risk_score}'`,
      riskLevel: sql<string | null>`${stripe}#>>'{outcome,risk_level}'`,
    })
    .from(webhook)
    .where(
      and(
        inArray(webhook.eventType, stripeChargeKinds),
        sql`left(${webhook.providerEventId}, 4) = 'evt_'`,
        inArray(intent, ids),
        sql`(${stripe}#>>'{payment_method_details,type}' in ('card','apple_pay','google_pay')
      or jsonb_typeof(${card}) = 'object')`,
      ),
    )
    .orderBy(desc(webhook.createdAt), desc(webhook.id));

  const result = new Map<string, Map<string, Attempt>>();
  for (const row of rows) {
    if (!row.chargeId?.startsWith("ch_")) {
      continue;
    }
    const status =
      row.status === "succeeded" || row.kind === "charge.succeeded"
        ? "paid"
        : row.kind === "charge.failed"
          ? "failed"
          : attemptStatusSchema.safeParse(row.status).data;
    if (!status) {
      continue;
    }
    const created = z
      .number()
      .int()
      .min(0)
      .max(253402300799)
      .safeParse(row.created).data;
    append(result, row.intent, row.chargeId, {
      id: row.id,
      attemptedAt:
        created === undefined ? null : new Date(created * 1000).toISOString(),
      recordedAt: row.recordedAt.toISOString(),
      status,
      reason:
        failureCodeSchema.safeParse(row.outcomeReason).data ??
        failureCodeSchema.safeParse(row.failureCode).data ??
        null,
      streetAvs: cardCheck(row.street),
      zipAvs: cardCheck(row.zip),
      threeDs: threeDsSchema.safeParse(row.threeDs).data ?? null,
      providerRiskScore:
        providerAttemptSchema.shape.providerRiskScore.safeParse(row.riskScore)
          .data ?? null,
      providerRiskLevel:
        providerRiskLevelSchema.safeParse(row.riskLevel).data ?? null,
    });
  }
  return ordered(result);
}
