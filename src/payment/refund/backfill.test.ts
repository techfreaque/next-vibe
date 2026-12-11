/**
 * Refund backfill from the webhook log (real DB): processed Whop refund
 * deliveries stored before refunds were recorded become payment_refunds
 * rows, a first payment that a second payment on the same checkout link
 * overwrote gets its row back (refunded), and reruns change nothing.
 */

import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { expect, it } from "vitest";

import { paymentRefunds, paymentTransactions, paymentWebhooks } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../enum";
import type { WhopRefund, WhopResult } from "../providers/whop/api";
import { backfillRefundsFromWebhooks, type WhopRefundFetcher } from "./backfill";

const logger = createEndpointLogger(false, defaultLocale);

const uid = (): string => crypto.randomUUID().replaceAll("-", "").slice(0, 14);

const eur = (amount: string): { amount: string; currency: string; decimals: number } => ({
  amount,
  currency: "eur",
  decimals: 2,
});

/** A Whop delivery as the webhook handler stores it: the raw body string. */
function whopBody(
  type: string,
  data: Record<string, string | number | null | Record<string, string | number | null>>,
): string {
  return JSON.stringify({
    id: `msg_${uid()}`,
    type,
    api_version: "v1",
    timestamp: new Date().toISOString(),
    data,
  });
}

/** Whop API unreachable: the backfill keeps what the logged body says. */
const offline: WhopRefundFetcher = async () => ({
  ok: false,
  status: 0,
  message: "offline in tests",
});

it("records logged Whop refunds once and recovers an overwritten payment", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `refund-backfill-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const checkoutId = `ch_${uid()}`;
  const lostPaymentId = `pay_${uid()}`;
  const keptPaymentId = `pay_${uid()}`;
  const lostRefundId = `rf_${uid()}`;
  const keptRefundId = `rf_${uid()}`;
  const eventIds = [
    `whop_payment_${lostPaymentId}`,
    `whop_refund_${lostRefundId}`,
    `whop_refund_${keptRefundId}`,
  ];
  try {
    // The second payment on the link took over the checkout row.
    const [checkoutRow] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        provider: PaymentProvider.WHOP,
        providerSessionId: checkoutId,
        providerPaymentIntentId: keptPaymentId,
        amount: "18.47",
        currency: "EUR",
        mode: CheckoutMode.SUBSCRIPTION,
        status: PaymentStatus.REFUNDED,
        metadata: {
          type: "subscription",
          planId: "enums.plan.plus",
          userId,
          subscriptionId: "mem_kept",
        },
      })
      .returning({ id: paymentTransactions.id });
    expect(checkoutRow).toBeDefined();

    const paidAt = "2026-12-06T14:35:30.243Z";
    await db.insert(paymentWebhooks).values([
      {
        providerEventId: eventIds[0] ?? "",
        eventType: "checkout.session.completed",
        processed: true,
        data: whopBody("payment.succeeded", {
          id: lostPaymentId,
          status: "paid",
          currency: "eur",
          total: eur("18.47"),
          subtotal: eur("18.47"),
          paid_at: paidAt,
          created_at: paidAt,
          billing_reason: "subscription_create",
          checkout_configuration_id: checkoutId,
          membership_id: "mem_lost",
        }),
      },
      {
        providerEventId: eventIds[1] ?? "",
        eventType: "charge.refunded",
        processed: true,
        data: whopBody("refund.created", {
          id: lostRefundId,
          amount: 18.47,
          currency: "eur",
          status: "succeeded",
          created_at: "2026-12-06T15:31:42.526Z",
          payment: { id: lostPaymentId, dispute_alerted_at: null },
        }),
      },
      {
        providerEventId: eventIds[2] ?? "",
        eventType: "charge.refunded",
        processed: true,
        data: whopBody("refund.created", {
          id: keptRefundId,
          amount: 18.47,
          currency: "eur",
          status: "succeeded",
          created_at: "2026-12-06T15:32:39.026Z",
          payment: {
            id: keptPaymentId,
            dispute_alerted_at: "2026-12-06T15:32:30.000Z",
          },
        }),
      },
    ]);

    const first = await backfillRefundsFromWebhooks(logger, defaultLocale, offline);
    expect(first.recorded).toBeGreaterThanOrEqual(2);
    expect(first.recoveredPayments).toBeGreaterThanOrEqual(1);

    const [recovered] = await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.providerPaymentIntentId, lostPaymentId));
    expect(recovered).toMatchObject({
      userId,
      provider: PaymentProvider.WHOP,
      providerSessionId: lostPaymentId,
      amount: "18.47",
      currency: "EUR",
      mode: CheckoutMode.SUBSCRIPTION,
      status: PaymentStatus.REFUNDED,
      metadata: {
        checkoutSessionId: checkoutId,
        secondPaymentOfTransactionId: checkoutRow?.id,
        subscriptionId: "mem_lost",
        planId: "enums.plan.plus",
      },
    });
    expect(recovered?.createdAt.toISOString()).toBe(paidAt);

    const refunds = await db
      .select()
      .from(paymentRefunds)
      .where(
        inArray(paymentRefunds.providerRefundId, [lostRefundId, keptRefundId]),
      );
    expect(
      refunds
        .map((row) => ({
          id: row.providerRefundId,
          transactionId: row.transactionId,
          amount: row.amount,
          currency: row.currency,
          status: row.status,
          createdAt: row.createdAt.toISOString(),
          metadata: row.metadata,
        }))
        .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt)),
    ).toEqual([
      {
        id: lostRefundId,
        transactionId: recovered?.id,
        amount: "18.47",
        currency: "EUR",
        status: RefundStatus.SUCCEEDED,
        createdAt: "2026-12-06T15:31:42.526Z",
        metadata: { source: "backfill" },
      },
      {
        id: keptRefundId,
        transactionId: checkoutRow?.id,
        amount: "18.47",
        currency: "EUR",
        status: RefundStatus.SUCCEEDED,
        createdAt: "2026-12-06T15:32:39.026Z",
        metadata: { source: "backfill", issuerAlert: true },
      },
    ]);

    // Every production start runs it again: nothing new.
    await backfillRefundsFromWebhooks(logger, defaultLocale, offline);
    const afterRerun = await db
      .select({ id: paymentRefunds.id })
      .from(paymentRefunds)
      .where(
        inArray(paymentRefunds.providerRefundId, [lostRefundId, keptRefundId]),
      );
    expect(afterRerun).toHaveLength(2);
    const rows = await db
      .select({ id: paymentTransactions.id })
      .from(paymentTransactions)
      .where(eq(paymentTransactions.providerPaymentIntentId, lostPaymentId));
    expect(rows).toHaveLength(1);
  } finally {
    await db
      .delete(paymentWebhooks)
      .where(inArray(paymentWebhooks.providerEventId, eventIds));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
}, 120_000);

it("flags a dispute-protection refund from Whop's refund reason, also on an existing row", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `refund-dispute-alert-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const paymentId = `pay_${uid()}`;
  const refundId = `rf_${uid()}`;
  const eventId = `whop_refund_${refundId}`;
  // GET /refunds/{id} as Whop returns it for a dispute-protection refund:
  // reason "dispute_alert", nested payment null.
  const apiRefund: WhopRefund = {
    id: refundId,
    status: "succeeded",
    reason: "dispute_alert",
    payment: null,
    amount: 45,
    currency: "usd",
    created_at: "2026-12-04T20:29:32.899Z",
    metadata: null,
  };
  const calls: string[] = [];
  const whopApi: WhopRefundFetcher = async (
    id: string,
  ): Promise<WhopResult<WhopRefund>> => {
    calls.push(id);
    return id === refundId
      ? { ok: true, data: apiRefund }
      : { ok: false, status: 404, message: "unknown in this test" };
  };
  try {
    await db.insert(paymentTransactions).values({
      userId,
      provider: PaymentProvider.WHOP,
      providerSessionId: `ch_${uid()}`,
      providerPaymentIntentId: paymentId,
      amount: "45.00",
      currency: "USD",
      mode: CheckoutMode.SUBSCRIPTION,
      status: PaymentStatus.REFUNDED,
    });
    // The webhook body has no reason and dispute_alerted_at is null.
    await db.insert(paymentWebhooks).values({
      providerEventId: eventId,
      eventType: "charge.refunded",
      processed: true,
      data: whopBody("refund.updated", {
        id: refundId,
        amount: 45,
        currency: "usd",
        status: "succeeded",
        created_at: "2026-12-04T20:29:32.899Z",
        metadata: null,
        payment: { id: paymentId, dispute_alerted_at: null },
      }),
    });

    // Recorded earlier without the flag (Whop API not asked then).
    await backfillRefundsFromWebhooks(logger, defaultLocale, offline);
    const metadataOf = async (): Promise<
      (typeof paymentRefunds.$inferSelect)["metadata"] | undefined
    > => {
      const [row] = await db
        .select({ metadata: paymentRefunds.metadata })
        .from(paymentRefunds)
        .where(eq(paymentRefunds.providerRefundId, refundId));
      return row?.metadata;
    };
    expect(await metadataOf()).toEqual({ source: "backfill" });

    // Next production start: Whop's reason marks it as an issuer alert.
    const fixed = await backfillRefundsFromWebhooks(
      logger,
      defaultLocale,
      whopApi,
    );
    expect(fixed.updated).toBeGreaterThanOrEqual(1);
    expect(await metadataOf()).toEqual({
      source: "backfill",
      issuerAlert: true,
      providerReason: "dispute_alert",
    });

    // Checked once: later starts do not ask Whop again for this refund.
    const before = calls.filter((id) => id === refundId).length;
    await backfillRefundsFromWebhooks(logger, defaultLocale, whopApi);
    expect(calls.filter((id) => id === refundId).length).toBe(before);
  } finally {
    await db.delete(paymentWebhooks).where(eq(paymentWebhooks.providerEventId, eventId));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
  // Three full backfill passes over every logged delivery in the dev DB.
}, 60_000);
