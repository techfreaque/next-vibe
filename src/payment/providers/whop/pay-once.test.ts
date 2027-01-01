/**
 * A plan paid once with UPI: Whop sends it as a one-time payment. Real DB
 * through PaymentRepository.handleWebhook; Whop's API is stubbed.
 *
 * - the plan row gets 30 days and the month's credits, marked as paid once
 * - Whop's "completed" keeps it, our period end closes it without churn mail
 * - paying again before the end adds 30 days instead of a second plan
 */

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, expect, it, vi } from "vitest";

import { creditPacks } from "@/credits/db";
import { getTierCredits, ProductIds } from "@/products/repository-client";

import { type Subscription, subscriptions } from "../../../subscription/db";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../../../subscription/enum";
import { SubscriptionRepository } from "../../../subscription/repository";
import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { PaymentRepository } from "../../repository";
import { getWhopCredentials } from "./config";
import { encodeWhopSignatureHeaders, signWhopPayload } from "./signature";

const logger = createEndpointLogger(false, "en-US");
const secret = getWhopCredentials().webhookSecret;
const DAY = 86_400_000;
const PLUS_CREDITS = getTierCredits(ProductIds.SUBSCRIPTION_PLUS);

afterEach(() => {
  vi.restoreAllMocks();
});

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

const id = (prefix: string): string =>
  `${prefix}_${crypto.randomUUID().replaceAll("-", "").slice(0, 16)}`;

function deliver(
  type: string,
  data: JsonObject,
): ReturnType<typeof PaymentRepository.handleWebhook> {
  const messageId = `msg_${crypto.randomUUID().replaceAll("-", "")}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({
    id: messageId,
    type,
    api_version: "v1",
    api_version_date: "2026-11-25",
    timestamp: new Date().toISOString(),
    account_id: "biz_fixture",
    data,
  });
  const signature = signWhopPayload({
    secret: secret ?? "",
    id: messageId,
    timestamp,
    body,
  });
  return PaymentRepository.handleWebhook(
    body,
    encodeWhopSignatureHeaders({ id: messageId, timestamp, signature }),
    "en-US",
    logger,
    PaymentProvider.WHOP,
  );
}

const usd = (amount: string): JsonObject => ({
  currency: "usd",
  amount,
  decimals: 2,
  display_decimals: 2,
});

interface Membership {
  id: string;
  start: Date;
  end: Date;
  status: string;
}

function membershipBody(membership: Membership): JsonObject {
  return {
    id: membership.id,
    status: membership.status,
    cancel_at_period_end: false,
    current_period_start: membership.start.toISOString(),
    current_period_end: membership.end.toISOString(),
  };
}

/** Answers membership reads; records the paths Whop was asked for. */
function stubWhop(memberships: Membership[]): string[] {
  const calls: string[] = [];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = new URL(
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    const path = url.pathname.replace(/^.*\/api\/v1/u, "");
    calls.push(`${init?.method ?? "GET"} ${path}`);
    const known = memberships.find((entry) => path.includes(entry.id));
    return known
      ? Response.json(membershipBody(known))
      : Response.json({ error: "unexpected" }, { status: 500 });
  });
  return calls;
}

/** Our checkout row, then Whop's payment.succeeded for a UPI payment. */
async function payOnce(userId: string, membership: Membership): Promise<void> {
  const checkoutId = id("ch");
  const metadata = {
    type: "subscription",
    userId,
    planId: SubscriptionPlan.PLUS,
    billingInterval: BillingInterval.MONTHLY,
    productId: ProductIds.SUBSCRIPTION_PLUS,
    interval: "month",
    provider: PaymentProvider.WHOP,
    payOnce: "true",
  };
  await db.insert(paymentTransactions).values({
    userId,
    provider: PaymentProvider.WHOP,
    providerSessionId: checkoutId,
    mode: CheckoutMode.SUBSCRIPTION,
    status: PaymentStatus.PENDING,
    amount: "20.00",
    currency: "USD",
    metadata,
  });
  const paidAt = new Date().toISOString();
  const result = await deliver("payment.succeeded", {
    id: id("pay"),
    status: "paid",
    substatus: "succeeded",
    billing_reason: "one_time",
    refundable: true,
    membership_id: membership.id,
    checkout_configuration_id: checkoutId,
    currency: "usd",
    total: usd("20.00"),
    subtotal: usd("20.00"),
    tax_amount: usd("0.00"),
    refunded_amount: usd("0.00"),
    usd_total: usd("20.00"),
    payment_method_type: "upi",
    metadata,
    created_at: paidAt,
    paid_at: paidAt,
  });
  expect(result.success, JSON.stringify(result)).toBe(true);
}

async function planOf(userId: string): Promise<Subscription | undefined> {
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId));
  return row;
}

/** Credits granted for one membership (its key is part of the pack's). */
async function planCredits(membershipId: string): Promise<number[]> {
  const rows = await db
    .select({ remaining: creditPacks.remaining })
    .from(creditPacks)
    .where(
      sql`strpos(${creditPacks.metadata}->>'sessionId', ${membershipId}) > 0`,
    );
  return rows.map((row) => row.remaining);
}

async function withBuyer(run: (userId: string) => Promise<void>): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(`${id("whop-upi")}@example.test`);
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  try {
    await run(userId);
  } finally {
    vi.restoreAllMocks();
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
}

const seconds = (offsetMs = 0): Date =>
  new Date(Math.floor((Date.now() + offsetMs) / 1000) * 1000);

it.skipIf(!secret)("runs 30 days and ends by itself", async () => {
  await withBuyer(async (userId) => {
    const membership = {
      id: id("mem"),
      start: seconds(),
      end: seconds(30 * DAY),
      status: "completed",
    };
    stubWhop([membership]);
    await payOnce(userId, membership);

    const plan = await planOf(userId);
    expect(plan).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      planId: SubscriptionPlan.PLUS,
      billingInterval: BillingInterval.MONTHLY,
      interval: "one_time",
      providerSubscriptionId: membership.id,
      currentPeriodEnd: membership.end,
    });
    expect(await planCredits(membership.id)).toEqual([PLUS_CREDITS]);

    // Whop: "completed" = paid once, access stays.
    await deliver("membership.updated", membershipBody(membership));
    expect((await planOf(userId))?.status).toBe(SubscriptionStatus.ACTIVE);

    const read = await SubscriptionRepository.getSubscription(
      userId,
      logger,
      "en-IN",
      { syncWithProvider: false },
    );
    expect(read.success && read.data.oneTime).toBe(true);
    expect(read.success && read.data.canPayAgain).toBeUndefined();

    const cancel = await SubscriptionRepository.cancelSubscription(
      { cancelAtPeriodEnd: true },
      userId,
      logger,
      "en-IN",
    );
    expect(cancel.success).toBe(false);
    expect((await planOf(userId))?.cancelAtPeriodEnd).toBe(false);

    // The 30 days are over.
    await db
      .update(subscriptions)
      .set({ currentPeriodEnd: seconds(-60_000) })
      .where(eq(subscriptions.userId, userId));
    await deliver(
      "membership.updated",
      membershipBody({ ...membership, status: "expired" }),
    );
    const ended = await planOf(userId);
    expect(ended?.status).toBe(SubscriptionStatus.CANCELED);
    expect(ended?.endedAt).toEqual(ended?.currentPeriodEnd ?? null);
    expect(ended?.cancellationAlertedAt).toBeNull();
  });
}, 120_000);

it.skipIf(!secret)("adds 30 days when paid again before the end", async () => {
  await withBuyer(async (userId) => {
    const first = {
      id: id("mem"),
      start: seconds(),
      end: seconds(30 * DAY),
      status: "completed",
    };
    const second = { ...first, id: id("mem") };
    const calls = stubWhop([first, second]);
    await payOnce(userId, first);
    const start = seconds(-27 * DAY);
    const end = seconds(3 * DAY);
    await db
      .update(subscriptions)
      .set({ currentPeriodStart: start, currentPeriodEnd: end })
      .where(eq(subscriptions.userId, userId));

    const read = await SubscriptionRepository.getSubscription(
      userId,
      logger,
      "en-IN",
      { syncWithProvider: false },
    );
    expect(read.success && read.data.canPayAgain).toBe(true);

    await payOnce(userId, second);
    const extended = await planOf(userId);
    expect(extended).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      interval: "one_time",
      providerSubscriptionId: second.id,
      currentPeriodStart: start,
      currentPeriodEnd: new Date(end.getTime() + 30 * DAY),
    });
    expect(await planCredits(first.id)).toEqual([PLUS_CREDITS]);
    expect(await planCredits(second.id)).toEqual([PLUS_CREDITS]);
    expect(calls.filter((call) => call.includes("/cancel"))).toEqual([]);

    // Whop expires the second membership 30 days after its payment, before
    // the added days are used up.
    await deliver(
      "membership.updated",
      membershipBody({ ...second, status: "expired" }),
    );
    expect((await planOf(userId))?.status).toBe(SubscriptionStatus.ACTIVE);

    // A refund cancels the membership at Whop: that ends the plan.
    await deliver(
      "membership.updated",
      membershipBody({ ...second, status: "canceled" }),
    );
    expect((await planOf(userId))?.status).toBe(SubscriptionStatus.CANCELED);
  });
}, 30_000);
