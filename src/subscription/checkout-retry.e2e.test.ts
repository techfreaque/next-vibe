/**
 * E2E: "your payment didn't go through". A buyer whose last checkout was
 * declined (decline code on the row, as the Whop payment.failed webhook
 * stores it) lands on the subscription overview and sees why, with card and
 * crypto side by side. After the consent step, crypto submits the same plan.
 * The checkout response and provider page are stubbed. Desktop and phone.
 * Requires a server: `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as pageScopedTranslation } from "@/_pages/(shop)/subscription/i18n";
import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { paymentTransactions, paymentWebhooks } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { WHOP_PAYMENT_PENDING_EVENT } from "@/payment/providers/whop/events";

import subscriptionCreateEndpoints from "./create/definition";
import { BillingInterval, SubscriptionPlan } from "./enum";

const OVERVIEW_PAGE = "/subscription/overview";
const SUBSCRIPTION_CREATE = /\/subscription\/create(?:\?|$)/;
const NOWPAYMENTS_CHECKOUT = /^https:\/\/(sandbox\.)?nowpayments\.io\//;
const { t } = checkoutScopedTranslation.scopedT(defaultLocale);
const { t: pageT } = pageScopedTranslation.scopedT(defaultLocale);
const OTHER_METHODS = { name: pageT("plansPage.other"), exact: true };

describe("E2E: checkout retry screen", () => {
  const e2e = useE2E("subscription/checkout-retry");

  e2e.it(
    "ties the pack method hint to the card provider selected for retry",
    async (fixtures) => {
      const account = await createTestUser(
        fixtures.uniqueEmail("pack-retry-methods"),
      );
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      const user = account.data.user;
      fixtures.cleanup(() => deleteTestUser(user.id));
      await fixtures.loginAs(user);

      const { page } = fixtures;
      let provider:
        | typeof PaymentProvider.WHOP
        | typeof PaymentProvider.STRIPE = PaymentProvider.WHOP;
      await page.route(/\/api\/[^/]+\/subscription(\?.*)?$/, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: false,
                  checkoutProviders: [provider, PaymentProvider.NOWPAYMENTS],
                  unpaidCheckout: {
                    status: "failed",
                    kind: "credits",
                    provider,
                    quantity: 3,
                    failureCode: "three_d_secure_failed",
                    createdAt: new Date().toISOString(),
                  },
                },
              },
            })
          : route.fallback(),
      );
      const retry = page.getByTestId("checkout-retry");
      const card = retry.getByTestId("checkout-retry-card");
      const ready = (): Promise<void> =>
        card.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await fixtures.gotoReady(
        `${OVERVIEW_PAGE}?payment=success&status=failed&type=credits`,
        ready,
      );
      await retry.getByText("1,500 credits, $15").waitFor();
      await retry.getByRole("button", OTHER_METHODS).click();
      await retry.getByText(t("retry.packMethods")).waitFor();

      provider = PaymentProvider.STRIPE;
      await fixtures.gotoReady(
        `${OVERVIEW_PAGE}?payment=success&status=failed&type=credits&fixture=stripe`,
        ready,
      );
      await retry.getByRole("button", OTHER_METHODS).click();
      await retry.getByTestId("crypto-checkout-option").waitFor();
      expect(await retry.getByText(t("retry.packMethods")).count()).toBe(0);
    },
  );

  e2e.it(
    "shows a recorded card decline on the same payment's success return",
    async (fixtures) => {
      const account = await createTestUser(
        fixtures.uniqueEmail("card-declined-on-return"),
      );
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      const user = account.data.user;
      const paymentId = `pay_declined_${crypto.randomUUID()}`;
      fixtures.cleanup(() => deleteTestUser(user.id));
      await fixtures.loginAs(user);
      const { page } = fixtures;
      let declined = false;
      await page.route(/\/api\/[^/]+\/subscription(\?.*)?$/, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: false,
                  checkoutProviders: [PaymentProvider.WHOP],
                  unpaidCheckout: declined
                    ? {
                        status: "failed",
                        kind: "subscription",
                        provider: PaymentProvider.WHOP,
                        paymentId,
                        planId: SubscriptionPlan.SUBSCRIPTION,
                        billingInterval: BillingInterval.MONTHLY,
                        failureCode: "expired_card",
                        createdAt: new Date().toISOString(),
                      }
                    : null,
                },
              },
            })
          : route.fallback(),
      );
      const retry = page.getByTestId("checkout-retry");
      const confirming = page.getByTestId("checkout-confirming");
      const checkoutReturn = `${OVERVIEW_PAGE}?payment=success&status=success&type=subscription&payment_id=`;
      await Promise.all([
        page.waitForResponse(
          (response) =>
            response.ok() &&
            endpointMethod(response.request()) === "GET" &&
            new URL(response.url()).pathname.endsWith("/subscription"),
          { timeout: E2E_HYDRATION_TIMEOUT_MS },
        ),
        fixtures.gotoReady(`${checkoutReturn}${paymentId}`, () =>
          confirming.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
        ),
      ]);
      declined = true;
      await retry.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      expect(await retry.innerText()).toContain(t("retry.reason.cardDetails"));
      expect(await confirming.count()).toBe(0);

      await fixtures.gotoReady(
        `${checkoutReturn}pay_new_${crypto.randomUUID()}`,
        () => confirming.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      expect(await retry.count()).toBe(0);
    },
  );

  e2e.it(
    "shows completed checkout immediately after a long hidden tab",
    async (fixtures) => {
      const account = await createTestUser(
        fixtures.uniqueEmail("held-checkout-hidden"),
      );
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      const user = account.data.user;
      fixtures.cleanup(() => deleteTestUser(user.id));
      await fixtures.loginAs(user);

      const { page } = fixtures;
      const paymentId = `pay_hidden_${crypto.randomUUID()}`;
      let settled = false;
      await page.clock.install();
      await page.route(/\/api\/[^/]+\/subscription(\?.*)?$/, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: false,
                  checkoutProviders: [PaymentProvider.WHOP],
                  unpaidCheckout: settled
                    ? undefined
                    : {
                        status: "confirming",
                        kind: "credits",
                        provider: PaymentProvider.WHOP,
                        paymentId,
                        createdAt: new Date().toISOString(),
                      },
                },
              },
            })
          : route.fallback(),
      );
      const confirming = page.getByTestId("checkout-confirming");
      await fixtures.gotoReady(
        `${OVERVIEW_PAGE}?payment=success&status=success&type=credits&payment_id=${paymentId}`,
        () => confirming.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "hidden",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      settled = true;
      await page.clock.fastForward(125_000);
      expect(await confirming.getAttribute("data-timed-out")).toBe("false");

      // Freeze virtual time. A timer-driven poll cannot make this pass.
      await page.clock.pauseAt(
        new Date(await page.evaluate(() => Date.now() + 500)),
      );
      const refreshed = page.waitForResponse(
        (response) =>
          response.ok() &&
          endpointMethod(response.request()) === "GET" &&
          new URL(response.url()).pathname.endsWith("/subscription"),
        { timeout: 30_000 },
      );
      await page.evaluate(() => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value: "visible",
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await refreshed;
      await page.clock.runFor(250);
      await confirming.waitFor({ state: "hidden", timeout: 5_000 });
      await page
        .getByTestId("purchase-success-details")
        .waitFor({ timeout: 5_000 });
    },
  );

  e2e.it(
    "shows a pending bank debit on the overview and checkout return",
    async (fixtures) => {
      const account = await createTestUser(
        fixtures.uniqueEmail("sepa-processing"),
      );
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      const user = account.data.user;
      const checkoutId = `ch_sepa_${crypto.randomUUID()}`;
      const paymentId = `pay_sepa_${crypto.randomUUID()}`;
      const deliveryId = `whop_msg_${crypto.randomUUID()}`;
      const submittedAt = Date.now() - 3 * 86_400_000;
      fixtures.cleanup(async () => {
        await db
          .delete(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, deliveryId));
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.userId, user.id));
        await deleteTestUser(user.id);
      });
      await db.insert(paymentTransactions).values({
        userId: user.id,
        providerSessionId: checkoutId,
        amount: "8.00",
        currency: "EUR",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.SUBSCRIPTION,
        metadata: {
          type: "subscription",
          planId: SubscriptionPlan.SUBSCRIPTION,
          billingInterval: BillingInterval.MONTHLY,
        },
        createdAt: new Date(submittedAt - 60_000),
      });
      await db.insert(paymentWebhooks).values({
        providerEventId: deliveryId,
        eventType: WHOP_PAYMENT_PENDING_EVENT,
        processed: true,
        createdAt: new Date(submittedAt),
        data: JSON.stringify({
          type: "payment.pending",
          data: {
            id: paymentId,
            status: "pending",
            payment_method_type: "sepa_debit",
            checkout_configuration_id: checkoutId,
          },
        }),
      });
      await fixtures.loginAs(user);
      const banner = fixtures.page.getByText(t("processing.bank"));
      const ready = (): Promise<void> =>
        banner.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await fixtures.gotoReady(OVERVIEW_PAGE, ready);
      expect(await banner.textContent()).toContain(t("processing.bank"));
      expect(await banner.textContent()).toContain(t("processing.plan"));
      expect(await fixtures.page.getByTestId("checkout-retry").count()).toBe(0);
      await fixtures.gotoReady(
        `${OVERVIEW_PAGE}?payment=success&status=success&type=subscription&payment_id=${paymentId}`,
        ready,
      );
      // A second payment for the same plan would charge twice.
      await fixtures.page
        .getByText(t("processing.bankAlreadyPending"))
        .waitFor();
      expect(
        await fixtures.page
          .getByRole("button", { name: t("processing.switchCard") })
          .count(),
      ).toBe(0);
    },
  );

  e2e.it(
    "explains a failed bank check and retries the same plan with crypto",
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
        failureCode: "three_d_secure_failed",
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
      const checkoutUrl = "https://sandbox.nowpayments.io/checkout-fixture";
      await page.route(SUBSCRIPTION_CREATE, (route) =>
        endpointMethod(route.request()) === "POST"
          ? route.fulfill({
              json: {
                success: true,
                data: { checkoutUrl, sessionId: "checkout-fixture" },
              },
            })
          : route.fallback(),
      );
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
      await retry.getByRole("button", OTHER_METHODS).click();
      const text = await retry.innerText();
      // Names what was being bought, and for how much.
      expect(text).toContain(t("retry.failedItem", { item: "" }));
      expect(text).toMatch(/Starter, \$\d+ a year:/);
      expect(text).toContain(t("retry.reason.verificationFailed"));
      expect(text).toContain(t("retry.planMethods"));
      expect(await retry.getByTestId("checkout-retry-card").isVisible()).toBe(
        true,
      );
      const cryptoOption = retry.getByTestId("crypto-checkout-option");
      const cryptoButton = cryptoOption.getByRole("button", {
        expanded: false,
      });
      expect(await cryptoButton.isEnabled()).toBe(true);

      const shots = process.env.CHECKOUT_RETRY_SHOTS;
      if (shots) {
        await page.screenshot({ path: `${shots}/retry-desktop.png` });
        await page.setViewportSize({ width: 390, height: 844 });
        await retry.waitFor();
        await page.screenshot({ path: `${shots}/retry-phone.png` });
      }

      await cryptoButton.click();
      const emailPrefill = cryptoOption
        .getByTestId("crypto-prefill-email")
        .getByRole("checkbox");
      await emailPrefill.click();
      expect(await emailPrefill.isChecked()).toBe(false);
      // Not fixtures.capture(): it sends the call to the server, past the stub.
      const submitted = page.waitForRequest(
        (request) =>
          SUBSCRIPTION_CREATE.test(request.url()) &&
          endpointMethod(request) === subscriptionCreateEndpoints.POST.method,
        { timeout: 30_000 },
      );
      await cryptoOption
        .getByRole("button", { name: t("availability.continueToPayment") })
        .click();
      expect((await submitted).postDataJSON()).toMatchObject({
        plan: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.YEARLY,
        provider: PaymentProvider.NOWPAYMENTS,
        prefillPaymentEmail: false,
      });
      await page.waitForURL(NOWPAYMENTS_CHECKOUT);
    },
  );
});
