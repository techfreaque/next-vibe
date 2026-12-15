import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { paymentTransactions, paymentWebhooks } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { loadEarlyPurchaseActivity } from "./repository";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db }));

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, provider text,
      provider_session_id text, provider_payment_intent_id text, created_at timestamp,
      updated_at timestamp, status text, amount numeric(10, 2), currency text,
      metadata jsonb, mode text, deleted_user_ref text, provider_invoice_id text,
      failure_code text, failure_message text
    );
    CREATE TABLE payment_webhooks (id uuid DEFAULT gen_random_uuid(), provider_event_id text, event_type text, data jsonb, processed boolean DEFAULT false, created_at timestamp DEFAULT now(), processed_at timestamp);
  `);
});
afterAll(async () => pg.close());

it("counts the second distinct purchase within 15 minutes by settlement time", async () => {
  const userId = crypto.randomUUID();
  const signedUpAt = new Date("2026-01-03T12:00:00Z");
  const at = (minute: number): Date =>
    new Date(signedUpAt.getTime() + minute * 60_000);
  const base: Omit<typeof paymentTransactions.$inferInsert, "amount"> = {
    userId,
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.PAYMENT,
    status: PaymentStatus.SUCCEEDED,
    currency: "EUR",
  };
  await db.insert(paymentTransactions).values([
    {
      ...base,
      providerSessionId: "ch_first",
      providerPaymentIntentId: "pay_first",
      amount: "12.00",
      createdAt: at(1),
      updatedAt: at(2),
    },
    {
      ...base,
      providerSessionId: "ch_second",
      providerPaymentIntentId: "pay_second",
      amount: "5.00",
      createdAt: at(3),
      updatedAt: at(6),
    },
    {
      ...base,
      providerSessionId: "pay_retry",
      providerPaymentIntentId: "pay_retry",
      amount: "12.00",
      createdAt: at(4),
      updatedAt: at(4),
      status: PaymentStatus.FAILED,
      metadata: { checkoutSessionId: "ch_first" },
    },
    {
      ...base,
      providerSessionId: "ch_late",
      providerPaymentIntentId: "pay_late",
      amount: "5.00",
      createdAt: at(10),
      updatedAt: at(25),
    },
  ]);
  await db.insert(paymentWebhooks).values({
    providerEventId: "whop_payment_pay_late",
    eventType: "checkout.session.completed",
    data: JSON.stringify({ data: { paid_at: at(25).toISOString() } }),
  });
  expect(await loadEarlyPurchaseActivity(userId, signedUpAt, at(5))).toEqual({
    earlyRisingAttempts: 1,
    earlyPaidPurchases: 1,
  });
  expect(
    await loadEarlyPurchaseActivity(userId, signedUpAt, at(6), {
      sessionId: "ch_second",
      amountMinor: 500,
      currency: "EUR",
      paidAt: at(6),
    }),
  ).toEqual({ earlyRisingAttempts: 1, earlyPaidPurchases: 2 });
  expect(await loadEarlyPurchaseActivity(userId, signedUpAt, at(25))).toEqual({
    earlyRisingAttempts: 1,
    earlyPaidPurchases: 2,
  });
});

it("removes recovered checkout rows and keeps other declines in the ladder", async () => {
  const userId = crypto.randomUUID();
  const signup = new Date("2026-01-03T12:00:00Z");
  const paidAt = new Date("2026-01-03T12:05:00Z");
  const base: Omit<typeof paymentTransactions.$inferInsert, "amount"> = {
    userId,
    provider: PaymentProvider.WHOP,
    mode: CheckoutMode.PAYMENT,
    currency: "USD",
  };
  const recoveredId = crypto.randomUUID();
  const otherId = crypto.randomUUID();
  await db.insert(paymentTransactions).values([
    {
      ...base, status: PaymentStatus.EXPIRED, amount: "5.00",
      providerSessionId: "ch_recovered_fixture", createdAt: new Date("2026-01-03T12:01:00Z"),
    },
    {
      ...base, id: recoveredId, status: PaymentStatus.FAILED, amount: "5.00",
      providerSessionId: "pay_recovered_fixture", createdAt: new Date("2026-01-03T12:02:00Z"),
      metadata: { checkoutSessionId: "ch_recovered_fixture" },
    },
    {
      ...base, id: otherId, status: PaymentStatus.FAILED, amount: "10.00",
      providerSessionId: "ch_other_card_fixture", createdAt: new Date("2026-01-03T12:03:00Z"),
      failureCode: "stolen_card",
    },
    {
      ...base, status: PaymentStatus.SUCCEEDED, amount: "15.00",
      providerSessionId: "ch_paid_fixture", createdAt: new Date("2026-01-03T12:04:00Z"), updatedAt: paidAt,
    },
  ]);
  expect(await loadEarlyPurchaseActivity(userId, signup, paidAt)).toEqual({
    earlyRisingAttempts: 3, earlyPaidPurchases: 1,
  });
  expect(await loadEarlyPurchaseActivity(userId, signup, paidAt, undefined, [recoveredId])).toEqual({
    earlyRisingAttempts: 2, earlyPaidPurchases: 1,
  });
});
