/**
 * E2E: "your payment didn't go through". A buyer whose last checkout was
 * declined (decline code on the row, as the Whop payment.failed webhook
 * stores it) lands on the subscription overview and sees why, with card and
 * crypto side by side. Crypto starts a real NOWPayments SANDBOX checkout
 * for the same plan (nowpayments.io itself is stubbed). Desktop and phone.
 * Requires a server: `vibe dev`.
 */

import { db } from "next-vibe/database";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";

import subscriptionCreateEndpoints from "./create/definition";
import { BillingInterval, SubscriptionPlan } from "./enum";

const OVERVIEW_PAGE = "/subscription/overview";
const NOWPAYMENTS_CHECKOUT = /^https:\/\/(sandbox\.)?nowpayments\.io\//;
const { t } = checkoutScopedTranslation.scopedT(defaultLocale);

describe("E2E: checkout retry screen", () => {
  const e2e = useE2E("subscription/checkout-retry");

  e2e.it(
    "explains a declined card and retries the same plan with crypto",
    async (fixtures) => {
      const { page } = fixtures;
      const created = await createTestUser(
        fixtures.uniqueEmail("checkout-retry"),
      );
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const account = created.data;
      fixtures.cleanup(() => deleteTestUser(account.user.id));
      await db.insert(paymentTransactions).values({
        userId: account.user.id,
        providerSessionId: `ch_retry_${crypto.randomUUID()}`,
        amount: "8.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        status: PaymentStatus.FAILED,
        failureCode: "insufficient_funds",
        failureMessage: "Your card has insufficient funds.",
        metadata: {
          type: "subscription",
          userId: account.user.id,
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.YEARLY,
          provider: PaymentProvider.WHOP,
        },
        createdAt: new Date(Date.now() - 5 * 60_000),
      });
      await fixtures.loginAs(account.user);
      await page.route(NOWPAYMENTS_CHECKOUT, (route) =>
        route.fulfill({
          status: 200,
          contentType: "text/html",
          body: "<!doctype html><title>nowpayments stub</title>",
        }),
      );

      const retry = page.getByTestId("checkout-retry");
      await fixtures.gotoReady(OVERVIEW_PAGE, () =>
        retry.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
      );
      expect(await retry.getAttribute("data-status")).toBe("failed");
      const text = await retry.innerText();
      expect(text).toContain(t("retry.failedTitle"));
      expect(text).toContain(t("retry.reason.funds"));
      expect(text).toContain(t("retry.planMethods"));
      expect(await retry.getByTestId("checkout-retry-card").isVisible()).toBe(
        true,
      );
      const cryptoButton = retry
        .getByTestId("crypto-checkout-option")
        .getByRole("button");
      expect(await cryptoButton.isEnabled()).toBe(true);

      const shots = process.env.CHECKOUT_RETRY_SHOTS;
      if (shots) {
        await page.screenshot({ path: `${shots}/retry-desktop.png` });
        await page.setViewportSize({ width: 390, height: 844 });
        await retry.waitFor();
        await page.screenshot({ path: `${shots}/retry-phone.png` });
      }

      const call = await fixtures.capture(
        subscriptionCreateEndpoints.POST,
        async () => {
          await cryptoButton.click();
        },
      );
      expect(call.requestBody).toMatchObject({
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.YEARLY,
        provider: PaymentProvider.NOWPAYMENTS,
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      await page.waitForURL(NOWPAYMENTS_CHECKOUT);
    },
  );
});
