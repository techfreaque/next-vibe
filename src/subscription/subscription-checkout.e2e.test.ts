/**
 * E2E: /subscription/buy → checkout. A guest sees the plans and is sent to
 * sign in; a signed-in customer picks Starter yearly, chooses card, and the page
 * creates a Stripe checkout session and redirects to it. The payment step
 * itself is never reached: checkout.stripe.com is stubbed at the browser, and
 * the dev server only holds a Stripe test-mode key (sessions are test-mode,
 * nothing can be charged). Requires a server: `vibe dev`.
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

import checkoutEndpoints from "@/payment/checkout/definition";
import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  ProductIds,
  SUBSCRIPTION_TIER_PRODUCT_IDS,
} from "@/products/repository-client";

import subscriptionCreateEndpoints from "./create/definition";
import { BillingInterval, SubscriptionPlan } from "./enum";
import { scopedTranslation as plansPageTranslation } from "./create/plans-page/i18n";

const BUY_PAGE = "/subscription/buy";
/** Stripe's hosted checkout. Stubbed: the test must never load (or pay on) it. */
const STRIPE_CHECKOUT = /^https:\/\/checkout\.stripe\.com\//;
const SUBSCRIPTION_READ = /\/api\/[^/]+\/subscription(\?.*)?$/;
const STRIPE_STUB_HTML = "<!doctype html><title>stripe stub</title>";

const { t: planT } = plansPageTranslation.scopedT(defaultLocale);
const { t: tProducts } = productsScopedTranslation.scopedT(defaultLocale);
const tiers = getSubscriptionTiers(defaultLocale);

async function plansVisible(page: Page): Promise<void> {
  await page
    .locator("[data-hydrated]")
    .getByTestId("plan-start")
    .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
}

describe("E2E: subscription checkout", () => {
  const e2e = useE2E("subscription/checkout");

  e2e.it(
    "shows a guest the plans and asks them to sign in",
    async (fixtures) => {
      const { page } = fixtures;
      await fixtures.gotoReady(BUY_PAGE, () => plansVisible(page));

      expect(tiers.map((tier) => tier.productId)).toEqual([
        ...SUBSCRIPTION_TIER_PRODUCT_IDS,
      ]);
      expect(await page.getByTestId(/^plan-tier-/).count()).toBe(4);
      for (const tier of tiers) {
        const row = await page
          .getByTestId(`plan-tier-${tier.productId}`)
          .innerText();
        expect(row).toContain(tProducts(tier.name));
        expect(row).toContain(tier.priceLabel);
        expect(row).toContain(tier.creditsLabel);
      }

      // Both ways in keep the picked plan.
      const offer = `offer%3D${ProductIds.SUBSCRIPTION}%26`;
      const signUp = await page
        .getByTestId("plan-start")
        .getByRole("link")
        .getAttribute("href");
      expect(signUp).toContain(`/${defaultLocale}/user/signup`);
      expect(signUp).toContain(offer);
      const login = await page
        .getByRole("link", { name: planT("login"), exact: true })
        .last()
        .getAttribute("href");
      expect(login).toContain(`/${defaultLocale}/user/login`);
      expect(login).toContain(offer);
    },
  );

  e2e.it(
    "starts a yearly Stripe checkout and redirects to it",
    async (fixtures) => {
      const { page } = fixtures;
      const created = await createTestUser(fixtures.uniqueEmail("checkout"));
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const account = created.data;
      fixtures.cleanup(() => deleteTestUser(account.user.id));
      await fixtures.loginAs(account.user);

      await page.route(STRIPE_CHECKOUT, (route) =>
        route.fulfill({
          status: 200,
          contentType: "text/html",
          body: STRIPE_STUB_HTML,
        }),
      );

      // A server that sells with Stripe, whatever the dev server offers.
      await page.route(SUBSCRIPTION_READ, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: false,
                  checkoutProviders: [PaymentProvider.STRIPE],
                },
              },
            })
          : route.fallback(),
      );
      await fixtures.gotoReady(BUY_PAGE, () => plansVisible(page));
      const starter = tiers.find(
        (tier) => tier.productId === ProductIds.SUBSCRIPTION,
      );
      expect(starter?.yearlyPriceLabel).toBeTruthy();
      if (!starter?.yearlyPriceLabel) {
        return;
      }

      const starterRow = page.getByTestId(`plan-tier-${starter.productId}`);
      await starterRow.click();
      await page.locator("#plan-yearly").click();
      expect(await starterRow.innerText()).toContain(starter.yearlyPriceLabel);
      const subscribe = page.getByTestId("plan-start");
      expect(await subscribe.innerText()).toBe(
        planT("buyYear", {
          plan: tProducts(starter.name),
          price: starter.yearlyPriceLabel,
        }),
      );

      // One card provider: the button leads straight to it, without a dialog.
      const call = await fixtures.capture(
        subscriptionCreateEndpoints.POST,
        async () => {
          await subscribe.click();
        },
      );

      expect(call.requestBody).toMatchObject({
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.YEARLY,
        provider: PaymentProvider.STRIPE,
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      const { checkoutUrl, sessionId } = call.response.data;
      expect(checkoutUrl).toMatch(STRIPE_CHECKOUT);
      // Test-mode key only: a live session here would mean a real charge path
      expect(sessionId).toMatch(/^cs_test_/);

      await page.waitForURL(checkoutUrl);
    },
  );

  e2e.it(
    "checkout API creates a monthly test-mode session",
    async (fixtures) => {
      const created = await createTestUser(
        fixtures.uniqueEmail("api-checkout"),
      );
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const account = created.data;
      fixtures.cleanup(() => deleteTestUser(account.user.id));
      await fixtures.loginAs(account.user);

      // No page of its own: driven from its /tools/<alias> surface
      const form = await fixtures.open(checkoutEndpoints.POST);
      await form.fill({
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
      });

      const result = await form.submit();
      expect(result.sent).toBe(true);
      if (!result.sent) {
        return;
      }
      expect(result.response.success, JSON.stringify(result.response)).toBe(
        true,
      );
      if (!result.response.success) {
        return;
      }
      expect(result.response.data.checkoutUrl).toMatch(STRIPE_CHECKOUT);
      expect(result.response.data.sessionId).toMatch(/^cs_test_/);
    },
  );

  e2e.it("checkout API refuses a request without a plan", async (fixtures) => {
    const created = await createTestUser(fixtures.uniqueEmail("no-plan"));
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return;
    }
    const account = created.data;
    fixtures.cleanup(() => deleteTestUser(account.user.id));
    await fixtures.loginAs(account.user);

    const form = await fixtures.open(checkoutEndpoints.POST);
    await form.fill({ billingInterval: BillingInterval.MONTHLY });

    const result = await form.submit();
    expect(result.sent).toBe(false);
    if (result.sent) {
      return;
    }
    expect(Object.keys(result.fieldErrors)).toContain("planId");
  });
});
