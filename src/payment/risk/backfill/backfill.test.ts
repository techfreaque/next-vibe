import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { paymentRiskAssessments } from "../db";
import { PaymentRiskAction, PaymentRiskLevel } from "../enum";
import { PAYMENT_RISK_RULES_VERSION } from "../rules";
import { paymentRiskBackfillAssessments } from "./db";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));

let runPaymentRiskBackfill: typeof import("./repository").runPaymentRiskBackfill;
const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  ({ runPaymentRiskBackfill } = await import("./repository"));
  await pg.exec(`
    create table payment_transactions (
      id uuid primary key default gen_random_uuid(), user_id uuid,
      provider_session_id text, provider_payment_intent_id text,
      amount numeric not null, currency text not null, status text not null,
      provider text not null, mode text not null, metadata jsonb,
      created_at timestamp not null default now(), updated_at timestamp not null default now(),
      provider_invoice_id text, failure_code text, failure_message text, deleted_user_ref text
    );
    create table payment_webhooks (
      id uuid primary key default gen_random_uuid(), provider_event_id text not null,
      event_type text not null, data jsonb not null, processed boolean not null default false,
      created_at timestamp not null default now(), processed_at timestamp
    );
    create table payment_risk_assessments (
      payment_transaction_id uuid primary key, score integer not null,
      level text not null, action text not null, signals jsonb not null,
      attempt_activity jsonb, rules_version integer not null,
      assessed_at timestamp not null default now()
    );
    create table payment_risk_backfill_assessments (
      payment_transaction_id uuid not null, rules_version integer not null,
      score integer not null, level text not null, suggested_action text not null,
      signals jsonb not null, attempt_activity jsonb, provider_evidence boolean not null,
      account_known boolean not null, paid_at timestamp not null,
      assessed_at timestamp not null default now(),
      primary key (payment_transaction_id, rules_version)
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

it("rescores Whop renewals and refunds by version without changing historical or live decisions", async () => {
  const renewal = crypto.randomUUID();
  const refunded = crypto.randomUUID();
  const paidAt = new Date("2026-12-09T12:00:00Z");
  const defaultPayment: typeof paymentTransactions.$inferInsert = {
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.PAYMENT,
    status: PaymentStatus.SUCCEEDED,
    amount: "20.00",
    currency: "EUR",
    createdAt: paidAt,
    updatedAt: paidAt,
  };
  await db.insert(paymentTransactions).values([
    {
      ...defaultPayment,
      id: renewal,
      mode: CheckoutMode.SUBSCRIPTION,
      providerInvoiceId: "whop_in_renewal",
      providerPaymentIntentId: "pay_renewal",
      metadata: { type: "subscription_renewal" },
    },
    { ...defaultPayment, id: refunded, status: PaymentStatus.REFUNDED,
      updatedAt: new Date("2026-12-20T12:00:00Z") },
    { ...defaultPayment, provider: PaymentProvider.STRIPE },
    { ...defaultPayment, provider: PaymentProvider.NOWPAYMENTS },
    { ...defaultPayment, status: PaymentStatus.FAILED },
    { ...defaultPayment, mode: CheckoutMode.SETUP },
    { ...defaultPayment, providerPaymentIntentId: "pay_noncard" },
  ]);
  await db.insert(paymentWebhooks).values([
    {
      providerEventId: "whop_payment_pay_renewal",
      eventType: "invoice.paid",
      data: { data: { paid_at: paidAt.toISOString(), payment_method_type: "card",
        risk_score: 97, three_ds_verified: false, verification_checks: { zip_code: "fail" } } },
    },
    {
      providerEventId: "whop_payment_pay_noncard",
      eventType: "checkout.session.completed",
      data: { data: { payment_method_type: "crypto" } },
    },
  ]);
  const live = {
    paymentTransactionId: renewal,
    score: 99,
    level: PaymentRiskLevel.CLEAR,
    action: PaymentRiskAction.REFUNDED,
    signals: [],
    rulesVersion: PAYMENT_RISK_RULES_VERSION - 1,
  };
  await db.insert(paymentRiskAssessments).values(live);
  await db.insert(paymentRiskBackfillAssessments).values({
    paymentTransactionId: renewal,
    score: live.score,
    level: live.level,
    suggestedAction: live.action,
    signals: [],
    providerEvidence: true,
    accountKnown: false,
    paidAt,
    rulesVersion: live.rulesVersion,
  });

  const first = await runPaymentRiskBackfill({ limit: 1 }, logger, t);
  expect(first).toMatchObject({ success: true, data: { scored: 1, remaining: 1 } });
  const second = await runPaymentRiskBackfill({ limit: 1 }, logger, t);
  expect(second).toMatchObject({
    success: true,
    data: { rulesVersion: PAYMENT_RISK_RULES_VERSION, scored: 1, remaining: 0, low: 0, highUnclear: 2, clear: 0 },
  });
  const repeat = await runPaymentRiskBackfill({ limit: 20 }, logger, t);
  expect(repeat).toMatchObject({ success: true, data: { scored: 0, remaining: 0 } });

  const assessments = await db.select().from(paymentRiskBackfillAssessments);
  expect(assessments).toHaveLength(3);
  expect(assessments).toEqual(expect.arrayContaining([
    expect.objectContaining({ paymentTransactionId: renewal, rulesVersion: live.rulesVersion, score: 99 }),
    expect.objectContaining({ paymentTransactionId: renewal, score: 78,
      suggestedAction: PaymentRiskAction.IDENTITY_REVIEW, providerEvidence: true }),
    expect.objectContaining({ paymentTransactionId: refunded, paidAt, providerEvidence: false }),
  ]));
  expect(await db.select().from(paymentRiskAssessments)).toEqual([
    expect.objectContaining(live),
  ]);
  const [payment] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, renewal));
  expect(payment?.status).toBe(PaymentStatus.SUCCEEDED);
});
