/**
 * E2E: a pack the server refuses. The page shows the server's own sentence at
 * the button and puts crypto first, with an amount crypto accepts. A pack the
 * security check stopped earlier, or an account without card payments, says so
 * before the tap. The refusal and the subscription read are answered at the
 * browser: no checkout is opened. Requires a server: `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as checkoutTranslation } from "@/payment/checkout/i18n";
import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "@/payment/checkout/risk-hold";
import { PaymentProvider } from "@/payment/enum";
import { ProductIds, productsRepository } from "@/products/repository-client";

import { scopedTranslation as plansPageTranslation } from "./create/plans-page/i18n";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import { formatPlanPrice } from "./planned-change-format";

const SUBSCRIPTION_READ = /\/api\/[^/]+\/subscription(\?.*)?$/;
const PACK_PURCHASE = /\/api\/[^/]+\/credits\/purchase(\?.*)?$/;
/** One pack is below this, two are not. */
const CRYPTO_MIN_USD = 9;

const { t: tCheckout } = checkoutTranslation.scopedT(defaultLocale);
const { t: tPage } = plansPageTranslation.scopedT(defaultLocale);
const declined = tCheckout("retry.reason.other");
const pack = productsRepository.getProduct(
  ProductIds.CREDIT_PACK,
  defaultLocale,
  "one_time",
);
const cryptoLabel = tPage("cryptoPacks", {
  credits: (pack.credits * 2).toLocaleString(defaultLocale.split("-")[0]),
  price: formatPlanPrice(pack.price * 2, pack.currency, defaultLocale),
});

describe("E2E: declined credit pack", () => {
  const e2e = useE2E("subscription/pack-declined");
  for (const kind of ["refused", "known", "blocked"] as const) {
    e2e.it(`offers the crypto amount that works: ${kind}`, async (fixtures) => {
      const { page } = fixtures;
      const created = await createTestUser(
        fixtures.uniqueEmail("pack-declined"),
      );
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      fixtures.cleanup(() => deleteTestUser(user.id));
      await fixtures.loginAs(user);

      const now = new Date().toISOString();
      await page.route(SUBSCRIPTION_READ, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: true,
                  id: user.id,
                  plan: SubscriptionPlan.SUBSCRIPTION,
                  status: SubscriptionStatus.ACTIVE,
                  billingInterval: BillingInterval.MONTHLY,
                  provider: PaymentProvider.WHOP,
                  currentPeriodStart: now,
                  currentPeriodEnd: new Date(
                    Date.now() + 27 * 86_400_000,
                  ).toISOString(),
                  createdAt: now,
                  updatedAt: now,
                  cryptoMinUsd: CRYPTO_MIN_USD,
                  nowPaymentsAcceptsCards: false,
                  checkoutProviders:
                    kind === "blocked"
                      ? [PaymentProvider.NOWPAYMENTS]
                      : [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS],
                  cardPaymentsBlocked: kind === "blocked",
                  ...(kind === "known"
                    ? {
                        unpaidCheckout: {
                          status: "failed",
                          kind: "credits",
                          provider: PaymentProvider.WHOP,
                          quantity: 1,
                          failureCode: HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
                          createdAt: now,
                        },
                      }
                    : {}),
                },
              },
            })
          : route.fallback(),
      );
      let purchases = 0;
      await page.route(PACK_PURCHASE, (route) => {
        purchases += 1;
        return route.fulfill({
          status: 403,
          json: fail({
            message: declined,
            errorType: ErrorResponseTypes.FORBIDDEN,
          }),
        });
      });

      const buy = page.getByTestId("pack-buy");
      await fixtures.gotoReady("/subscription/buy", () =>
        buy.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      const note = page.getByTestId("pack-declined");
      if (kind === "blocked") {
        await page
          .getByText(tCheckout("availability.cardBlocked"))
          .first()
          .waitFor();
        await buy.filter({ hasText: cryptoLabel }).click();
      } else {
        if (kind === "refused") {
          await buy.click();
        }
        await note.waitFor();
        expect(await note.innerText()).toContain(declined);
        await page
          .getByTestId("pack-crypto")
          .filter({ hasText: cryptoLabel })
          .click();
      }
      await page
        .getByRole("dialog")
        .getByRole("button", {
          name: tCheckout("availability.continueToPayment"),
        })
        .waitFor();
      expect(await page.getByTestId("pack-quantity").innerText()).toBe("2");
      expect(purchases).toBe(kind === "refused" ? 1 : 0);
    });
  }
});
