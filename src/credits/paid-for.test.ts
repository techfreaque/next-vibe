/**
 * "Plus, $20 paid": which payment stands behind a ledger entry, and what the
 * member was charged. Payments are read from the real database.
 */

import "server-only";

import { db } from "next-vibe/database";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { BillingInterval, SubscriptionPlan } from "@/subscription/enum";

import { CreditTransactionType } from "./enum";
import { chargedAmount, readPaidFor } from "./paid-for";

const RATES = new Map([
  ["USD", 1.0725],
  ["GBP", 0.8365],
  ["PLN", 4.25],
]);

const plan = (planId: string, amount: number, currency: "EUR" | "USD") => ({
  amount,
  currency,
  provider: PaymentProvider.WHOP,
  planId,
  interval: BillingInterval.MONTHLY,
  quantity: 1,
  isPack: false,
});

describe("what a card was charged", () => {
  it("finds the list price behind a settlement in euros", () => {
    const of = (planId: string, amount: number) =>
      chargedAmount(plan(planId, amount, "EUR"), RATES);
    expect(of(SubscriptionPlan.SUBSCRIPTION, 7.46)).toEqual({
      amount: 8,
      currency: "USD",
    });
    expect(of(SubscriptionPlan.SUBSCRIPTION, 9.56)).toEqual({
      amount: 8,
      currency: "GBP",
    });
    expect(of(SubscriptionPlan.PLUS, 18.65)).toEqual({
      amount: 20,
      currency: "USD",
    });
    expect(of(SubscriptionPlan.PLUS, 20)).toEqual({
      amount: 20,
      currency: "EUR",
    });
  });

  it("names no amount when no price fits, or the rate is missing", () => {
    expect(
      chargedAmount(plan(SubscriptionPlan.PLUS, 12.34, "EUR"), RATES),
    ).toBeNull();
    expect(
      chargedAmount(plan(SubscriptionPlan.PLUS, 18.65, "EUR"), new Map()),
    ).toBeNull();
  });

  it("counts packs, and takes crypto and other cards as stored", () => {
    const pack = {
      ...plan("", 18.65, "EUR"),
      planId: null,
      interval: null,
      quantity: 4,
      isPack: true,
    };
    expect(chargedAmount(pack, RATES)).toEqual({ amount: 20, currency: "USD" });
    expect(
      chargedAmount(
        {
          ...plan(SubscriptionPlan.PLUS, 20, "USD"),
          provider: PaymentProvider.NOWPAYMENTS,
        },
        new Map(),
      ),
    ).toEqual({ amount: 20, currency: "USD" });
  });
});

describe("the payment behind an entry", () => {
  const stamp = Date.now();
  const paidAt = new Date("2026-11-10T10:00:00Z");
  const later = (days: number): Date =>
    new Date(paidAt.getTime() + days * 24 * 60 * 60 * 1000);
  const membership = `mem_paidfor${stamp}`;
  let member: TestUser;
  let refundedId = "";

  beforeAll(async () => {
    const created = await createTestUser(`paid-for-${stamp}@example.com`);
    if (!created.success) {
      expect(created.success).toBe(true);
      return;
    }
    member = created.data;
    const base = {
      userId: member.user.id,
      currency: "USD" as const,
      status: PaymentStatus.SUCCEEDED,
    };
    const rows = await db
      .insert(paymentTransactions)
      .values([
        {
          ...base,
          provider: PaymentProvider.WHOP,
          mode: CheckoutMode.SUBSCRIPTION,
          providerSessionId: `ch_plan${stamp}`,
          amount: "220.00",
          createdAt: paidAt,
          metadata: {
            type: "subscription",
            planId: SubscriptionPlan.PLUS,
            billingInterval: BillingInterval.YEARLY,
            subscriptionId: membership,
          },
        },
        {
          ...base,
          provider: PaymentProvider.NOWPAYMENTS,
          mode: CheckoutMode.PAYMENT,
          providerSessionId: `np${stamp}`,
          amount: "10.00",
          createdAt: later(3),
          metadata: { type: "credit_pack", quantity: "2" },
        },
        {
          ...base,
          status: PaymentStatus.REFUNDED,
          provider: PaymentProvider.WHOP,
          mode: CheckoutMode.PAYMENT,
          providerSessionId: `ch_back${stamp}`,
          amount: "5.00",
          createdAt: later(5),
          metadata: { type: "credit_pack", quantity: "1" },
        },
      ])
      .returning({ id: paymentTransactions.id });
    refundedId = rows[2]?.id ?? "";
  });

  afterAll(async () => {
    await deleteTestUser(member.user.id);
  });

  it("names plan, packs and refunds, and charges a year once", async () => {
    const paid = await readPaidFor(member.user.id, [
      {
        id: "first",
        type: CreditTransactionType.SUBSCRIPTION,
        createdAt: later(0),
        metadata: {
          packQuantity: 1,
          totalPaid: 0,
          currency: "USD",
          sessionId: `yearly-month:${membership}:1`,
        },
        packKey: null,
      },
      {
        id: "second-month",
        type: CreditTransactionType.SUBSCRIPTION,
        createdAt: later(30),
        metadata: { packQuantity: 1, totalPaid: 0, currency: "USD" },
        packKey: `yearly-month:${membership}:2`,
      },
      {
        id: "packs",
        type: CreditTransactionType.PURCHASE,
        createdAt: later(3),
        metadata: { packQuantity: 1, totalPaid: 0, currency: "USD" },
        packKey: `np${stamp}`,
      },
      {
        id: "refund",
        type: CreditTransactionType.REFUND,
        createdAt: later(6),
        metadata: {
          reason: "payment_refund",
          originalTransactionId: refundedId,
        },
        packKey: null,
      },
      {
        id: "unknown",
        type: CreditTransactionType.SUBSCRIPTION,
        createdAt: later(0),
        metadata: { packQuantity: 1, totalPaid: 0, currency: "USD" },
        packKey: "renewal_mem_other_1",
      },
    ]);
    expect(Object.fromEntries(paid)).toEqual({
      first: {
        plan: SubscriptionPlan.PLUS,
        amount: 220,
        currency: "USD",
        refunded: false,
      },
      "second-month": {
        plan: SubscriptionPlan.PLUS,
        amount: null,
        currency: null,
        refunded: false,
      },
      packs: { plan: null, amount: 10, currency: "USD", refunded: false },
      refund: { plan: null, amount: 5, currency: "USD", refunded: true },
    });
  });
});
