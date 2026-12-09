/**
 * E2E: a Whop card subscriber changes plan on the buy page (2026-12-09: the
 * change button was disabled for every non-Stripe plan, so nobody on Whop
 * could upgrade, downgrade or switch to yearly).
 *
 * - Starter monthly on Whop, Plus picked: "Upgrade to Plus" is enabled, the
 *   confirm says the new plan starts today, and confirming opens a Whop
 *   checkout for Plus monthly through PUT subscription/update.
 * - Yearly toggled: the button names the target ("Switch to Plus yearly").
 * - A Whop yearly plan gets the reason text instead of a dead button.
 *
 * The checkout leg is real when the dev server runs with Whop SANDBOX keys
 * (WHOP_ENVIRONMENT=sandbox): a sandbox checkout configuration is created
 * and the browser is sent to sandbox.whop.com (stubbed here, nothing is
 * paid). The plan row uses a made-up membership id: the subscription read
 * never syncs Whop rows. Requires a server: `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import { getSubscriptionTiers, ProductIds } from "@/products/repository-client";

import { subscriptions } from "./db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import { subscriptionProviderSwitches } from "./provider-switch/db";
import updateDefinitions from "./update/definition";

const BUY_PAGE = "/subscription/buy";
const WHOP_CHECKOUT = /^https:\/\/(sandbox\.)?whop\.com\//;
const SHOT_DIR = process.env.PLAN_CHANGE_SHOT_DIR;
const DAY_MS = 86_400_000;

const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: tProducts } = productsScopedTranslation.scopedT(defaultLocale);
const plus = getSubscriptionTiers(defaultLocale).find(
  (tier) => tier.productId === ProductIds.SUBSCRIPTION_PLUS,
);

describe("E2E: plan change through checkout", () => {
  const e2e = useE2E("subscription/plan-change-checkout");

  const subscriber = async (
    fixtures: Parameters<Parameters<typeof e2e.it>[1]>[0],
    billingInterval:
      | typeof BillingInterval.MONTHLY
      | typeof BillingInterval.YEARLY,
  ): Promise<string | null> => {
    const created = await createTestUser(fixtures.uniqueEmail("plan-change"));
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return null;
    }
    const userId = created.data.user.id;
    fixtures.cleanup(async () => {
      await db
        .delete(subscriptionProviderSwitches)
        .where(eq(subscriptionProviderSwitches.userId, userId));
      await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
      await deleteTestUser(userId);
    });
    const now = Date.now();
    await db.insert(subscriptions).values({
      userId,
      status: SubscriptionStatus.ACTIVE,
      planId: SubscriptionPlan.SUBSCRIPTION,
      billingInterval,
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: `mem_e2e_${crypto.randomUUID().slice(0, 12)}`,
      currentPeriodStart: new Date(now - 2 * DAY_MS),
      currentPeriodEnd: new Date(
        now +
          (billingInterval === BillingInterval.YEARLY ? 360 : 28) * DAY_MS,
      ),
    });
    await fixtures.loginAs(created.data.user);
    return userId;
  };

  e2e.it(
    "Whop Starter monthly: upgrade to Plus opens a Whop checkout",
    async (fixtures) => {
      const { page } = fixtures;
      const userId = await subscriber(fixtures, BillingInterval.MONTHLY);
      if (!userId || !plus) {
        return;
      }
      await page.route(WHOP_CHECKOUT, (route) =>
        route.fulfill({
          status: 200,
          contentType: "text/html",
          body: "<!doctype html><title>whop stub</title>",
        }),
      );
      const picker = page.getByTestId("plan-picker");
      await fixtures.gotoReady(BUY_PAGE, () =>
        picker.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
      );
      const planName = tProducts(plus.name);

      // Opens on the next tier up (Plus): the change button works.
      const change = page.getByTestId("plan-change");
      await change.waitFor();
      expect(await change.textContent()).toContain(
        t("tiers.cta.upgrade", { plan: planName }),
      );
      expect(await change.isEnabled()).toBe(true);
      if (SHOT_DIR) {
        await picker.screenshot({ path: `${SHOT_DIR}/whop-monthly-plus.png` });
      }

      // Yearly toggled: the label names what happens.
      await picker
        .getByRole("button", { name: t("billing.yearly"), exact: true })
        .click();
      expect(await change.textContent()).toContain(
        t("tiers.cta.intervalYearly", { plan: planName }),
      );
      expect(await change.isEnabled()).toBe(true);
      if (SHOT_DIR) {
        await picker.screenshot({ path: `${SHOT_DIR}/whop-yearly-plus.png` });
      }
      await picker
        .getByRole("button", { name: t("billing.monthly"), exact: true })
        .click();

      await change.click();
      const confirm = page.getByTestId("plan-change-confirm");
      await confirm.waitFor();
      expect(await confirm.textContent()).toContain(
        t("tiers.confirm.checkoutButton"),
      );
      if (SHOT_DIR) {
        await page.screenshot({ path: `${SHOT_DIR}/whop-upgrade-confirm.png` });
      }
      const call = await fixtures.capture(updateDefinitions.PUT, async () => {
        await confirm.click();
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      expect(call.response.data.checkoutUrl).toMatch(WHOP_CHECKOUT);
      await page.waitForURL(WHOP_CHECKOUT);

      // One pending plan change, starting today (upgrade), Whop to Whop.
      const [row] = await db
        .select()
        .from(subscriptionProviderSwitches)
        .where(eq(subscriptionProviderSwitches.userId, userId));
      expect(row?.fromProvider).toBe(PaymentProvider.WHOP);
      expect(row?.toProvider).toBe(PaymentProvider.WHOP);
      expect(
        Math.abs((row?.billingStartAt.getTime() ?? 0) - Date.now()),
      ).toBeLessThan(5 * 60_000);
    },
  );

  e2e.it(
    "Whop yearly: says why the plan changes at renewal, no dead button",
    async (fixtures) => {
      const { page } = fixtures;
      const userId = await subscriber(fixtures, BillingInterval.YEARLY);
      if (!userId) {
        return;
      }
      const picker = page.getByTestId("plan-picker");
      await fixtures.gotoReady(BUY_PAGE, () =>
        picker.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
      );
      const blocked = page.getByTestId("plan-change-blocked");
      await blocked.waitFor();
      expect(await blocked.textContent()).toContain(
        t("errors.tierChange.yearlyAtRenewal"),
      );
      expect(await page.getByTestId("plan-change").count()).toBe(0);
      if (SHOT_DIR) {
        await picker.screenshot({ path: `${SHOT_DIR}/whop-yearly-blocked.png` });
      }
    },
  );
});
