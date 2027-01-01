import { randomUUID } from "node:crypto";

import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { describe, expect, it } from "vitest";

import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";

import { subscriptions } from "./db";
import { SubscriptionPlan, SubscriptionStatus } from "./enum";
import { RecurringRevenue } from "./recurring-revenue";

describe("paid plan movements from receipts", () => {
  it.each([true, false])("dates older Whop checkouts at payment and keeps a failed renewal through its grace (renewal paid: %s)", async (paid) => {
    const buyer = randomUUID();
    const membership = `mem_${randomUUID()}`;
    const initialIntent = `pay_${randomUUID()}`;
    const initialEvent = `whop_payment_${initialIntent}`;
    const initialTransaction = randomUUID();
    const renewalTransaction = randomUUID();
    const initialPaid = new Date("2026-11-29T19:56:42.689Z");
    const renewalStart = new Date("2026-12-29T19:56:41Z");
    const renewalEnd = new Date("2027-01-28T19:56:41Z");
    const attempted = new Date("2026-12-29T19:57:33Z");
    try {
      await db.insert(users).values({
        id: buyer,
        email: `${buyer}@recurring-fixture.test`,
        publicName: "Paid plan fixture",
        privateName: "Paid plan fixture",
        locale: defaultLocale,
        password: "disabled",
      });
      const [member] = await db.insert(subscriptions).values({
        userId: buyer,
        provider: PaymentProvider.WHOP,
        providerSubscriptionId: membership,
        planId: SubscriptionPlan.SUBSCRIPTION,
        status: paid ? SubscriptionStatus.ACTIVE : SubscriptionStatus.PAST_DUE,
        currentPeriodStart: renewalStart,
        currentPeriodEnd: renewalEnd,
      }).returning({ id: subscriptions.id });
      const payment = {
        userId: buyer,
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        currency: "USD",
        amount: "8.00",
      } satisfies Partial<typeof paymentTransactions.$inferInsert>;
      await db.insert(paymentTransactions).values([
        {
          ...payment,
          id: initialTransaction,
          providerPaymentIntentId: initialIntent,
          status: PaymentStatus.SUCCEEDED,
          createdAt: new Date("2026-11-29T19:38:06Z"),
          metadata: { type: "subscription", subscriptionId: membership },
        },
        {
          ...payment,
          id: renewalTransaction,
          status: paid ? PaymentStatus.SUCCEEDED : PaymentStatus.FAILED,
          createdAt: attempted,
          metadata: {
            type: "subscription_renewal",
            subscriptionId: membership,
            ...(paid ? { creditGrantPeriod: { startMs: renewalStart.getTime(), endMs: renewalEnd.getTime() } } : {}),
          },
        },
      ]);
      const receipt = { data: { id: initialIntent, paid_at: initialPaid.toISOString() } };
      await db.insert(paymentWebhooks).values({
        providerEventId: initialEvent,
        eventType: "checkout.session.completed",
        processed: true,
        data: paid ? JSON.stringify(receipt) : receipt,
      });
      const from = new Date("2026-12-29T00:00:00Z");
      const inGrace = new Date("2026-12-30T00:00:00Z");
      const through = new Date("2027-01-08T00:00:00Z");
      const revenue = await RecurringRevenue.load(through);
      const movements = revenue.window(from, through).filter((move) => move.term.subscriptionId === member?.id);
      expect(revenue.snapshot(from).find((term) => term.id === initialTransaction)?.start).toBe(initialPaid.getTime());
      expect(movements.map(({ kind, at }) => ({ kind, at }))).toEqual(paid ? [] : [{
        kind: "paymentFailed",
        at: Date.parse("2027-01-05T19:56:41Z"),
      }]);
      expect(revenue.snapshot(inGrace).some((term) => term.subscriptionId === member?.id)).toBe(true);
      expect(revenue.snapshot(through).some((term) => term.subscriptionId === member?.id)).toBe(paid);
    } finally {
      await db.delete(paymentWebhooks).where(eq(paymentWebhooks.providerEventId, initialEvent));
      await db.delete(paymentTransactions).where(inArray(paymentTransactions.id, [initialTransaction, renewalTransaction]));
      await db.delete(subscriptions).where(eq(subscriptions.userId, buyer));
      await db.delete(users).where(eq(users.id, buyer));
    }
  });
});
