/**
 * Yearly plans get their monthly credits every month (real DB):
 * - the daily task grants the current month once (tier credits, expiring at
 *   the month end) and never twice,
 * - month 1 belongs to the yearly invoice, so the task skips it,
 * - the backfill lists missed months on a dry run, grants them once as one
 *   pack, and a repeat adds nothing.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { creditPacks, creditWallets } from "@/credits/db";
import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";

import { subscriptions } from "../db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "../enum";
import { subscriptionProviderSwitches } from "../provider-switch/db";
import { SwitchCarryOver, SwitchStatus } from "../provider-switch/enum";
import { subscriptionRenewalSessionKey } from "../renewal-key";
import { scopedTranslation } from "./i18n";
import { YearlyCreditsRepository } from "./repository";
import { addUtcMonths, yearlyMonthGrantKey } from "./slots";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const stamp = Date.now();
const now = new Date();
// Month 8 of the period: months 2..7 passed without a monthly grant
const periodStart = addUtcMonths(new Date(now.getTime() - 3 * 86_400_000), -7);
const periodEnd = addUtcMonths(periodStart, 12);

let starter: TestUser;
let pro: TestUser;

async function packTotal(userId: string, prefix: string): Promise<number> {
  const rows = await db
    .select({ amount: creditPacks.originalAmount })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
    .where(
      and(
        eq(creditWallets.userId, userId),
        sql`${creditPacks.metadata}->>'sessionId' LIKE ${`${prefix}%`}`,
      ),
    );
  return rows.reduce((sum, row) => sum + row.amount, 0);
}

describe("yearly plan monthly credits", () => {
  beforeAll(async () => {
    const a = await createTestUser(`yearly-starter-${stamp}@example.com`);
    const b = await createTestUser(`yearly-pro-${stamp}@example.com`);
    expect(a.success && b.success).toBe(true);
    if (!a.success || !b.success) {
      return;
    }
    starter = a.data;
    pro = b.data;
    for (const [user, plan] of [
      [starter, SubscriptionPlan.SUBSCRIPTION],
      [pro, SubscriptionPlan.PRO],
    ] as const) {
      await db.insert(subscriptions).values({
        userId: user.user.id,
        planId: plan,
        billingInterval: BillingInterval.YEARLY,
        status: SubscriptionStatus.ACTIVE,
        provider: PaymentProvider.STRIPE,
        providerSubscriptionId: `sub_test_yearly_${plan}_${stamp}`,
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
      });
      await db
        .insert(paymentTransactions)
        .values({
          userId: user.user.id,
          provider: PaymentProvider.STRIPE,
          status: PaymentStatus.SUCCEEDED,
          mode: CheckoutMode.SUBSCRIPTION,
          amount: "88.00",
          currency: "USD",
          providerSessionId: subscriptionRenewalSessionKey(
            `sub_test_yearly_${plan}_${stamp}`,
            periodEnd.getTime(),
          ),
        });
    }
  }, 60_000);

  afterAll(async () => {
    for (const user of [starter, pro]) {
      await db
        .delete(subscriptions)
        .where(eq(subscriptions.userId, user.user.id));
      await deleteTestUser(user.user.id);
    }
  }, 60_000);

  it("an unpaid annual period and a past-due subscription receive no monthly or backfill credits", async () => {
    const newBuyer = await createTestUser(`yearly-unpaid-${stamp}@example.com`);
    if (!newBuyer.success) {
      return expect.fail("failed to create buyer");
    }
    const buyer = newBuyer.data;
    try {
      const subId = `sub_yearly_unpaid_${stamp}`;
      const unpaidStart = addUtcMonths(periodStart, 24);
      const unpaidEnd = addUtcMonths(periodEnd, 24);
      const unpaidNow = addUtcMonths(now, 24);
      await db
        .insert(subscriptions)
        .values({
          userId: buyer.user.id,
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.YEARLY,
          status: SubscriptionStatus.ACTIVE,
          provider: PaymentProvider.STRIPE,
          providerSubscriptionId: subId,
          currentPeriodStart: unpaidStart,
          currentPeriodEnd: unpaidEnd,
        });
      await YearlyCreditsRepository.grantCurrentMonth(
        logger,
        defaultLocale,
        t,
        unpaidNow,
      );
      expect(await packTotal(buyer.user.id, "yearly-month:")).toBe(0);
      await db
        .update(subscriptions)
        .set({ status: SubscriptionStatus.PAST_DUE })
        .where(eq(subscriptions.userId, buyer.user.id));
      await db
        .insert(paymentTransactions)
        .values({
          userId: buyer.user.id,
          provider: PaymentProvider.STRIPE,
          status: PaymentStatus.SUCCEEDED,
          currency: "USD",
          amount: "88.00",
          mode: CheckoutMode.SUBSCRIPTION,
          providerSessionId: subscriptionRenewalSessionKey(
            subId,
            unpaidEnd.getTime(),
          ),
        });
      await YearlyCreditsRepository.grantCurrentMonth(
        logger,
        defaultLocale,
        t,
        unpaidNow,
      );
      const backfill = await YearlyCreditsRepository.backfill(
        true,
        logger,
        defaultLocale,
        t,
        unpaidNow,
      );
      expect(backfill.success).toBe(true);
      expect(
        backfill.success &&
          backfill.data.rows.some((r) => r.userEmail === buyer.email),
      ).toBe(false);
      expect(await packTotal(buyer.user.id, "yearly-month:")).toBe(0);
    } finally {
      await deleteTestUser(buyer.user.id);
    }
  });

  it.each([
    { evidence: "period", eligible: true },
    { evidence: "legacy webhook", eligible: true },
    { evidence: "paid switch", eligible: true },
    { evidence: "different period", eligible: false },
    { evidence: "refunded", eligible: false },
  ])(
    "matches Whop annual checkout evidence: $evidence",
    async ({ evidence, eligible }) => {
      const newBuyer = await createTestUser(
        `yearly-whop-${crypto.randomUUID()}@example.com`,
      );
      if (!newBuyer.success) {
        return expect.fail("failed to create buyer");
      }
      const buyer = newBuyer.data;
      const subId = `mem_${buyer.user.id}`;
      const checkoutId = `ch_${buyer.user.id}`;
      const paymentId = `pay_${buyer.user.id}`;
      const eventId = `whop_payment_${paymentId}`;
      const start = new Date("2031-01-31T12:00:00Z");
      const end = addUtcMonths(start, 12);
      const slot = addUtcMonths(start, 2);

      try {
        await db.insert(subscriptions).values({
          userId: buyer.user.id,
          provider: PaymentProvider.WHOP,
          providerSubscriptionId: subId,
          billingInterval: BillingInterval.YEARLY,
          planId: SubscriptionPlan.SUBSCRIPTION,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: start,
          currentPeriodEnd: end,
        });
        const [moved] =
          evidence === "paid switch"
            ? await db
                .insert(subscriptionProviderSwitches)
                .values({
                  userId: buyer.user.id,
                  fromProvider: PaymentProvider.STRIPE,
                  fromSubscriptionId: `sub_${buyer.user.id}`,
                  toProvider: PaymentProvider.WHOP,
                  toSubscriptionId: subId,
                  carryOver: SwitchCarryOver.EXTEND_FIRST_PERIOD,
                  status: SwitchStatus.COMPLETED,
                  billingStartAt: start,
                  newPeriodStart: start,
                  newPeriodEnd: end,
                  completedAt: new Date(start.getTime() - 86_400_000),
                })
                .returning({ id: subscriptionProviderSwitches.id })
            : [];
        if (evidence === "paid switch") {
          expect(moved?.id).toBeDefined();
        }
        if (evidence === "legacy webhook") {
          await db.insert(paymentWebhooks).values({
            providerEventId: eventId,
            eventType: "checkout.session.completed",
            processed: true,
            data: JSON.stringify({
              data: {
                id: paymentId,
                membership_id: subId,
                checkout_configuration_id: checkoutId,
                paid_at: start.toISOString(),
                metadata: { type: "subscription", userId: buyer.user.id },
              },
            }),
          });
        }
        await db.insert(paymentTransactions).values({
          userId: buyer.user.id,
          provider: PaymentProvider.WHOP,
          status:
            evidence === "refunded"
              ? PaymentStatus.REFUNDED
              : PaymentStatus.SUCCEEDED,
          mode: CheckoutMode.SUBSCRIPTION,
          amount: "88.00",
          currency: "USD",
          providerSessionId: checkoutId,
          providerPaymentIntentId: paymentId,
          metadata: {
            subscriptionId: subId,
            ...(moved && { switchId: moved.id }),
            ...(evidence !== "legacy webhook" &&
              evidence !== "paid switch" && {
                creditGrantPeriod: {
                  startMs: start.getTime(),
                  endMs: (evidence === "different period"
                    ? addUtcMonths(end, 12)
                    : end
                  ).getTime(),
                },
              }),
          },
        });

        const dryRun = await YearlyCreditsRepository.backfill(
          true,
          logger,
          defaultLocale,
          t,
          slot,
        );
        expect(dryRun.success).toBe(true);
        if (dryRun.success) {
          const row = dryRun.data.rows.find(
            (row) => row.userEmail === buyer.email,
          );
          expect(row?.credits).toBe(eligible ? 800 : undefined);
        }
        for (let attempt = 0; attempt < 2; attempt++) {
          const result = await YearlyCreditsRepository.grantCurrentMonth(
            logger,
            defaultLocale,
            t,
            slot,
          );
          expect(result.success).toBe(true);
          expect(
            await packTotal(buyer.user.id, yearlyMonthGrantKey(subId, slot)),
          ).toBe(eligible ? 800 : 0);
        }
      } finally {
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.userId, buyer.user.id));
        await db
          .delete(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, eventId));
        await deleteTestUser(buyer.user.id);
      }
    },
  );

  it("backfill dry run lists the missed months and grants nothing", async () => {
    const res = await YearlyCreditsRepository.backfill(
      true,
      logger,
      defaultLocale,
      t,
      now,
    );
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    const row = res.data.rows.find((r) => r.userEmail === starter.email);
    expect(row?.currentMonth).toBe(8);
    expect(row?.missedMonths).toBe(6);
    expect(row?.credits).toBe(6 * 800);
    expect(row?.status).toBe("pending");
    const proRow = res.data.rows.find((r) => r.userEmail === pro.email);
    expect(proRow?.credits).toBe(6 * 10_500);
    expect(await packTotal(starter.user.id, "yearly-backfill:")).toBe(0);
  });

  it("daily task grants this month once, at the tier's credits", async () => {
    const first = await YearlyCreditsRepository.grantCurrentMonth(
      logger,
      defaultLocale,
      t,
      now,
    );
    expect(first.success, JSON.stringify(first)).toBe(true);
    expect(await packTotal(starter.user.id, "yearly-month:")).toBe(800);
    expect(await packTotal(pro.user.id, "yearly-month:")).toBe(10_500);

    await YearlyCreditsRepository.grantCurrentMonth(
      logger,
      defaultLocale,
      t,
      now,
    );
    expect(await packTotal(starter.user.id, "yearly-month:")).toBe(800);
  });

  it("month 1 is the invoice's grant: the task skips it", async () => {
    await YearlyCreditsRepository.grantCurrentMonth(
      logger,
      defaultLocale,
      t,
      new Date(periodStart.getTime() + 86_400_000),
    );
    expect(await packTotal(starter.user.id, "yearly-month:")).toBe(800);
  });

  it("backfill grants the missed months once", async () => {
    const res = await YearlyCreditsRepository.backfill(
      false,
      logger,
      defaultLocale,
      t,
      now,
    );
    expect(res.success).toBe(true);
    expect(await packTotal(starter.user.id, "yearly-backfill:")).toBe(4800);
    const again = await YearlyCreditsRepository.backfill(
      false,
      logger,
      defaultLocale,
      t,
      now,
    );
    expect(
      again.success &&
        again.data.rows.find((r) => r.userEmail === starter.email)?.status,
    ).toBe("alreadyGranted");
    expect(await packTotal(starter.user.id, "yearly-backfill:")).toBe(4800);
  });
});
