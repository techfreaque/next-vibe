import { randomUUID } from "node:crypto";

import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { describe, expect } from "vitest";

import { authAtlas, getAtlasFixture, saveAdminViewMatrix } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { subscriptions } from "@/subscription/db";
import { BillingInterval, CancellationTrigger, SubscriptionPlan, SubscriptionStatus } from "@/subscription/enum";
import { subscriptionProviderSwitches } from "@/subscription/provider-switch/db";
import { SwitchCarryOver, SwitchStatus } from "@/subscription/provider-switch/enum";
import { RecurringRevenue } from "@/subscription/recurring-revenue";

import { paymentRefunds, paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus, RefundStatus } from "../../enum";
import { scopedTranslation } from "./i18n";
import { RevenueReportRepository } from "./repository";

const date = (day: number): Date => new Date(Date.UTC(1988, 11, day));

describe("Monthly revenue movements on Atlas", () => {
  const e2e = useE2E("payment/recurring-revenue");

  e2e.it("reconciles the paid-term report and opens matching subscriptions", async (fixture) => {
    const { page, gotoReady, uniqueEmail } = fixture;
    const headers = await authAtlas(fixture, await resolveTestAdminUser());
    const buyers = Array.from({ length: 25 }, (_, index) => ({
      id: randomUUID(), subscriptionId: randomUUID(), paymentId: randomUUID(),
      started: date(index === 0 || index === 4 ? 2 : 23),
      ends: date(index === 0 || index === 4 ? 10 : index === 2 ? 388 : 53),
      refund: index === 0,
      scheduled: index === 1,
      yearly: index === 2,
      moved: index === 3,
      pastDue: index === 4,
    }));
    const ids = buyers.map(({ id }) => id);
    const oldPaymentId = randomUUID();
    const oldMembership = randomUUID();
    const switchId = randomUUID();
    const payments = [...buyers.map(({ paymentId }) => paymentId), oldPaymentId];
    fixture.cleanup(async () => {
      await db.delete(paymentRefunds).where(inArray(paymentRefunds.transactionId, payments));
      await db.delete(paymentTransactions).where(inArray(paymentTransactions.id, payments));
      await db.delete(subscriptions).where(inArray(subscriptions.userId, ids));
      await db.delete(users).where(inArray(users.id, ids));
    });
    await db.insert(users).values(buyers.map(({ id }, index) => ({
      id, email: uniqueEmail(`paid-${index}`).replace(/@.*$/, "@recurring-fixture.test"), publicName: "Paid plan fixture",
      privateName: "Paid plan fixture", locale: E2E_LOCALE, password: "disabled",
    })));
    await db.insert(subscriptions).values(buyers.map((buyer) => ({
      userId: buyer.id, provider: PaymentProvider.WHOP,
      providerSubscriptionId: buyer.subscriptionId, planId: SubscriptionPlan.SUBSCRIPTION,
      status: buyer.refund ? SubscriptionStatus.CANCELED : buyer.pastDue ? SubscriptionStatus.PAST_DUE : SubscriptionStatus.ACTIVE,
      cancellationTrigger: buyer.refund ? CancellationTrigger.PROTECTIVE_REFUND
        : buyer.scheduled ? CancellationTrigger.CUSTOMER_REQUEST : null,
      billingInterval: buyer.yearly ? BillingInterval.YEARLY : BillingInterval.MONTHLY,
      createdAt: buyer.started, currentPeriodStart: buyer.started, currentPeriodEnd: buyer.ends,
      endedAt: buyer.refund ? buyer.ends : null,
      cancelAt: buyer.scheduled ? buyer.ends : null,
      canceledAt: buyer.scheduled ? date(25) : null,
    })));
    await db.insert(paymentTransactions).values(buyers.map((buyer): typeof paymentTransactions.$inferInsert => ({
      id: buyer.paymentId, userId: buyer.id, provider: PaymentProvider.WHOP,
      status: buyer.refund ? PaymentStatus.REFUNDED : PaymentStatus.SUCCEEDED,
      mode: CheckoutMode.SUBSCRIPTION, currency: "USD", amount: buyer.yearly ? "96.00" : "8.00",
      createdAt: buyer.started,
      metadata: {
        type: "subscription", subscriptionId: buyer.subscriptionId, planId: SubscriptionPlan.SUBSCRIPTION,
        ...(buyer.moved ? { switchId } : {}),
        creditGrantPeriod: { startMs: buyer.started.getTime(), endMs: buyer.ends.getTime() },
      },
    })));
    const moved = buyers.find((buyer) => buyer.moved);
    if (!moved) {
      return expect.unreachable("Missing the provider switch fixture");
    }
    await db.insert(subscriptionProviderSwitches).values({
      id: switchId, userId: moved.id,
      fromProvider: PaymentProvider.STRIPE, fromSubscriptionId: oldMembership,
      toProvider: PaymentProvider.WHOP, toSubscriptionId: moved.subscriptionId,
      carryOver: SwitchCarryOver.EXTEND_FIRST_PERIOD, status: SwitchStatus.COMPLETED,
      billingStartAt: moved.started, newPeriodStart: moved.started, newPeriodEnd: moved.ends,
      completedAt: moved.started,
    });
    await db.insert(paymentTransactions).values({
      id: oldPaymentId, userId: moved.id, status: PaymentStatus.SUCCEEDED,
      mode: CheckoutMode.SUBSCRIPTION, currency: "USD", amount: "8.00", provider: PaymentProvider.STRIPE,
      createdAt: date(1), metadata: { type: "subscription", subscriptionId: oldMembership, planId: SubscriptionPlan.SUBSCRIPTION },
    });

    const reversed = buyers.find((buyer) => buyer.refund);
    if (!reversed) {
      return expect.unreachable("Missing the protective refund fixture");
    }
    await db.insert(paymentRefunds).values({
      transactionId: reversed.paymentId, userId: reversed.id,
      status: RefundStatus.SUCCEEDED, amount: "8.00", currency: "USD", providerRefundId: randomUUID(),
      createdAt: reversed.ends,
    });

    const recurring = await RecurringRevenue.load(date(32));
    const { mrrBridge, cancellationReasons } = RevenueReportRepository.subscriptionMovement(recurring, date(1), date(32), []);
    expect(mrrBridge.closingMrrUsd).toBe(176);
    expect(mrrBridge.lines.find(({ id }) => id === "moved")?.subscriptions).toHaveLength(1);
    expect(mrrBridge.lines.find(({ id }) => id === "new")?.subscriptions).toHaveLength(25);
    expect(mrrBridge.lines.find(({ id }) => id === "scheduled")?.amountUsd).toBe(8);
    expect(cancellationReasons).toHaveLength(3);
    expect(cancellationReasons).toEqual(expect.arrayContaining([
      { reason: CancellationTrigger.PROTECTIVE_REFUND, count: 1, lostMrrUsd: 8 },
      { reason: CancellationTrigger.PAYMENT_FAILED, count: 1, lostMrrUsd: 8 },
      { reason: CancellationTrigger.CUSTOMER_REQUEST, count: 1, lostMrrUsd: 8 },
    ]));

    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const params = { range: AnalyticsRange.CUSTOM, from: "1988-12-01", to: "1988-12-31" };
    const response = await getAtlasFixture(`${fixture.baseUrl}/api/${locale}/payment/analytics/revenue`, params, headers);
    expect(response.ok ? 200 : await response.text()).toBe(200);
    const query = new URLSearchParams(Object.entries(params).map(([field, value]) => [`arg.${field}`, value]));
    const main = page.locator("#tools-main-content:visible");
    const tile = main.getByRole("button").filter({ hasText: String(t("widget.kpi.mrrUsd")) }).first();
    await gotoReady(`/tools/revenue-report?${query}`, () => tile.waitFor(), locale);
    await tile.click();
    const bridge = main.locator('[data-sense-block="mrrBridge"]');
    await bridge.getByRole("heading", { name: String(t("widget.whyMrrTitle")) }).waitFor();
    await bridge.getByText(String(t("widget.recurring.scheduled")), { exact: true })
      .filter({ visible: true }).first().click();
    const evidence = page.getByRole("dialog");
    await evidence.getByRole("heading", { name: String(t("widget.recurring.details", { count: "1" })) }).waitFor();
    if (process.env["RECURRING_REVENUE_SCREENSHOTS"] === "1") {
      await saveAdminViewMatrix(page, "mrr-truth-1227", "scheduled-plans");
      await page.keyboard.press("Escape");
      const churn = main.locator('[data-sense-block="retentionCohorts"]');
      await saveAdminViewMatrix(page, "mrr-truth-1227", "churn-and-retention", () => churn.scrollIntoViewIfNeeded());
    }
  }, 120_000);
});
