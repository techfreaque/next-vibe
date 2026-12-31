/**
 * E2E: Whop as the card option while Stripe is paused. The buy page reads
 * `checkoutProviders` from GET /subscription; with Whop in it the pay
 * button creates a Whop checkout at once, without asking for a provider.
 *
 * The subscription read is patched at the browser (Stripe paused, Whop on).
 * The checkout leg is real when the dev server runs with Whop SANDBOX keys
 * (WHOP_ENVIRONMENT=sandbox): a sandbox checkout configuration is created
 * and the browser is sent to sandbox.whop.com (stubbed here, nothing is
 * paid). Requires a server: `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { PaymentProvider } from "@/payment/enum";
import { getSubscriptionTiers, ProductIds } from "@/products/repository-client";

import subscriptionCreateEndpoints from "./create/definition";
import { BillingInterval, SubscriptionPlan } from "./enum";

const BUY_PAGE = "/subscription/buy";
/** Our own page with the card form for a Whop checkout. */
const CARD_FORM = /\/checkout\/ch_\w+$/;
const SUBSCRIPTION_READ = /\/api\/[^/]+\/subscription(\?.*)?$/;

const tiers = getSubscriptionTiers(defaultLocale);

async function stripePausedWhopOn(page: Page): Promise<void> {
  await page.route(SUBSCRIPTION_READ, (route) =>
    endpointMethod(route.request()) === "GET"
      ? route.fulfill({
          json: {
            success: true,
            data: {
              hasSubscription: false,
              checkoutProviders: [
                PaymentProvider.NOWPAYMENTS,
                PaymentProvider.WHOP,
              ],
            },
          },
        })
      : route.fallback(),
  );
}

describe("E2E: Whop card checkout", () => {
  const e2e = useE2E("subscription/whop-card");

  e2e.it(
    "offers Whop as Card while Stripe is paused and starts a Whop checkout for Starter monthly",
    async (fixtures) => {
      const { page } = fixtures;
      const created = await createTestUser(fixtures.uniqueEmail("whop-card"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const account = created.data;
      fixtures.cleanup(() => deleteTestUser(account.user.id));
      await fixtures.loginAs(account.user);

      await stripePausedWhopOn(page);

      await fixtures.gotoReady(BUY_PAGE, () =>
        page
          .locator("[data-hydrated]")
          .getByTestId("plan-start")
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
      );
      const starter = tiers.find(
        (tier) => tier.productId === ProductIds.SUBSCRIPTION,
      );
      expect(starter).toBeTruthy();
      if (!starter) {
        return;
      }

      // Starter monthly: the plan crypto cannot sell, card must.
      await page.getByTestId(`plan-tier-${starter.productId}`).click();
      // One card provider: the button leads straight to it, without a dialog.
      const call = await fixtures.capture(
        subscriptionCreateEndpoints.POST,
        async () => {
          await page.getByTestId("plan-start").click();
        },
      );
      expect(call.requestBody).toMatchObject({
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        provider: PaymentProvider.WHOP,
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      expect(call.response.data.checkoutUrl).toMatch(CARD_FORM);
      await page.waitForURL(CARD_FORM, { waitUntil: "commit" });
    },
  );
});
