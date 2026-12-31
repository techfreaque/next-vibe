/**
 * E2E: one currency per account. A member billed in dollars reads the German
 * pages in dollars, everywhere: rows, buttons, answers, dialogs, the yearly
 * line, every price list and the history. The other way round for euros.
 *
 * Requires a server: `vibe dev`. The plan is a stub, its payment a real row.
 */

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { paymentTransactions } from "@/payment/db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { ProductIds } from "@/products/repository-client";

import { subscriptions } from "./db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";

const DAY_MS = 86_400_000;
const AMOUNT: Record<"USD" | "EUR", RegExp> = {
  USD: /\$/u,
  EUR: /€/u,
};
const OTHER: Record<"USD" | "EUR", RegExp> = {
  USD: /€|£|zł|EUR|GBP|PLN/u,
  EUR: /\$|£|zł|USD|GBP|PLN/u,
};

describe("E2E: one currency on the credits pages", () => {
  const e2e = useE2E("subscription/one-currency");

  for (const [currency, locale] of [
    ["USD", "de-DE"],
    ["EUR", "en-GLOBAL"],
  ] as const satisfies readonly (readonly [
    keyof typeof AMOUNT,
    CountryLanguage,
  ])[]) {
    e2e.it(
      `shows a member billed in ${currency} nothing else on ${locale}`,
      async (fixtures) => {
        const { page } = fixtures;
        const created = await createTestUser(
          fixtures.uniqueEmail(`one-currency-${currency}`),
        );
        if (!created.success) {
          expect(created.success, JSON.stringify(created)).toBe(true);
          return;
        }
        const { user } = created.data;
        fixtures.cleanup(async () => {
          await db
            .delete(paymentTransactions)
            .where(eq(paymentTransactions.userId, user.id));
          await db
            .delete(subscriptions)
            .where(eq(subscriptions.userId, user.id));
          await deleteTestUser(user.id);
        });
        const start = new Date(Date.now() - 3 * DAY_MS);
        const end = new Date(Date.now() + 27 * DAY_MS);
        await db.insert(subscriptions).values({
          userId: user.id,
          provider: PaymentProvider.WHOP,
          providerSubscriptionId: `mem_currency_${user.id}`,
          planId: SubscriptionPlan.PLUS,
          billingInterval: BillingInterval.MONTHLY,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: start,
          currentPeriodEnd: end,
        });
        await db.insert(paymentTransactions).values({
          userId: user.id,
          provider: PaymentProvider.WHOP,
          providerSessionId: `ch_currency_${user.id}`,
          mode: CheckoutMode.SUBSCRIPTION,
          status: PaymentStatus.SUCCEEDED,
          amount: "20.00",
          currency: "EUR",
          metadata: { chargeCurrency: currency },
        });
        await fixtures.loginAs(user);
        const plan = {
          plan: SubscriptionPlan.PLUS,
          billingInterval: BillingInterval.MONTHLY,
          status: SubscriptionStatus.ACTIVE,
          id: user.id,
          currentPeriodStart: start,
          currentPeriodEnd: end,
          cancelAtPeriodEnd: false,
          createdAt: start,
          updatedAt: start,
        };
        await page.route(/\/api\/[^/]+\/subscription(\?.*)?$/u, (route) =>
          endpointMethod(route.request()) === "GET"
            ? route.fulfill({
                json: {
                  success: true,
                  data: {
                    ...plan,
                    hasSubscription: true,
                    provider: PaymentProvider.WHOP,
                    accountCurrency: currency,
                    checkoutProviders: [
                      PaymentProvider.WHOP,
                      PaymentProvider.NOWPAYMENTS,
                    ],
                    cryptoMinUsd: 10,
                  },
                },
              })
            : route.fallback(),
        );
        await page.route(
          /\/api\/[^/]+\/subscription\/update(\?.*)?$/u,
          (route) =>
            route.fulfill({
              json: {
                success: true,
                data: {
                  ...plan,
                  message: "",
                  plannedChange: {
                    plan: SubscriptionPlan.ULTRA,
                    at: end.toISOString(),
                    amountMinor: 20_000,
                    currency,
                    quoteKey: "quote",
                  },
                },
              },
            }),
        );

        const content = page.getByTestId("credits-page");
        const check = async (where: string, amounts = true): Promise<void> => {
          const text = await content.innerText();
          expect(text.match(OTHER[currency])?.[0], where).toBeUndefined();
          if (amounts) {
            expect(text, where).toMatch(AMOUNT[currency]);
          }
        };
        const open = (tab: string): Promise<void> =>
          fixtures.gotoReady(
            `/subscription/${tab}`,
            () => content.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
            locale,
          );

        await open("overview");
        await check("overview", false);

        await open("buy");
        await page
          .locator("[data-hydrated]")
          .getByTestId("plan-picker")
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
        await content.getByTestId("pricing-faq").waitFor();
        await check("plans");
        await page.locator("#change-yearly").click();
        await check("plans, yearly");
        await page.locator("#change-yearly").click();
        await content
          .getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION_ULTRA}`)
          .click();
        await content
          .getByTestId("plan-picker")
          .getByRole("button", { name: /200/u })
          .click();
        const dialog = page.getByRole("dialog");
        await dialog.getByTestId("plan-timing-options").waitFor();
        const dialogText = await dialog.innerText();
        expect(dialogText).toMatch(AMOUNT[currency]);
        expect(dialogText).not.toMatch(OTHER[currency]);

        await open("prices");
        for (const list of [
          "text",
          "tts",
          "stt",
          "image",
          "audio",
          "video",
          "extra",
        ]) {
          const tab = content.locator(`[data-type="${list}"]`);
          if ((await tab.count()) > 0) {
            // A tap before the page has woken up does nothing: once more.
            for (let tries = 0; tries < 160; tries++) {
              await tab.click();
              if ((await tab.getAttribute("aria-selected")) === "true") {
                break;
              }
              await page.waitForTimeout(500);
            }
            expect(await tab.getAttribute("aria-selected"), list).toBe("true");
            // Money stands beside credits where one use costs a lot.
            await check(`prices, ${list}`, list === "video");
          }
        }

        await open("history");
        await check("history", false);
      },
      240_000,
    );
  }
});
