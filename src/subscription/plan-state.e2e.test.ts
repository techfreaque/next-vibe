/**
 * E2E: what the credits pages offer depends on what they know.
 *
 * - The plan can't be read: no plan is sold and nobody is called a free
 *   account, balance and history stay, and the page recovers.
 * - A checkout was started: it has the one main button, and Plans picks it
 *   again instead of offering the same plan twice.
 * - Changing the plan on a phone: the bar with the button never covers the
 *   picked row.
 *
 * The subscription answer is stubbed. Requires a server: `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as pageTranslation } from "@/_pages/(shop)/subscription/i18n";
import { scopedTranslation as accountTranslation } from "@/credits/account/i18n";
import { scopedTranslation as checkoutTranslation } from "@/payment/checkout/i18n";
import { PaymentProvider } from "@/payment/enum";
import { ProductIds } from "@/products/repository-client";
import { scopedTranslation as subscriptionTranslation } from "./i18n";

import { scopedTranslation as plansTranslation } from "./create/plans-page/i18n";
import type { SubscriptionGetResponseOutput } from "./definition";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";

const SUBSCRIPTION_API = /\/api\/[^/]+\/subscription(\?.*)?$/;
const { t: accountT } = accountTranslation.scopedT(defaultLocale);
const { t: subscriptionT } = subscriptionTranslation.scopedT(defaultLocale);
const { t: pageT } = pageTranslation.scopedT(defaultLocale);
const { t: plansT } = plansTranslation.scopedT(defaultLocale);
const { t: checkoutT } = checkoutTranslation.scopedT(defaultLocale);

describe("E2E: credits pages and the state of the plan", () => {
  const e2e = useE2E("subscription/plan-state");
  type Fixtures = Parameters<Parameters<typeof e2e.it>[1]>[0];

  const signIn = async (fixtures: Fixtures): Promise<void> => {
    const created = await createTestUser(fixtures.uniqueEmail("plan-state"));
    if (!created.success) {
      expect(created.success, JSON.stringify(created)).toBe(true);
      return;
    }
    const { user } = created.data;
    fixtures.cleanup(() => deleteTestUser(user.id));
    await fixtures.loginAs(user);
  };

  e2e.it(
    "sells no plan while the plan can't be read",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures);
      let broken = true;
      await page.route(SUBSCRIPTION_API, (route) =>
        broken && endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              status: 503,
              json: {
                success: false,
                message: "unavailable",
                errorType: { errorKey: "internalError", errorCode: 503 },
              },
            })
          : route.fallback(),
      );
      const unknown = page.getByTestId("plan-unknown").first();
      const visible = (): Promise<void> =>
        unknown.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await fixtures.gotoReady("/subscription/buy", visible);
      // Nothing to buy with, but the prices are there to read.
      for (const button of ["plan-start", "pack-buy", "pack-crypto"]) {
        expect(await page.getByTestId(button).count(), button).toBe(0);
      }
      expect(await page.getByRole("heading", { level: 1 }).innerText()).toBe(
        pageT("subscription.tabs.plans"),
      );
      expect(await page.getByTestId("prices-only").innerText()).toContain(
        "200",
      );

      await fixtures.gotoReady("/subscription/overview", visible);
      expect(
        await page.getByText(accountT("freeAccount"), { exact: true }).count(),
      ).toBe(0);
      expect(
        await page
          .getByRole("link", { name: accountT("more"), exact: true })
          .count(),
      ).toBe(0);
      expect(await page.getByTestId("credits-total").first().isVisible()).toBe(
        true,
      );
      expect(
        await page.getByTestId("recent-activity").first().isVisible(),
      ).toBe(true);

      broken = false;
      await page.getByTestId("plan-unknown-retry").first().click();
      await page
        .getByText(accountT("freeAccount"), { exact: true })
        .first()
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      expect(await page.getByTestId("plan-unknown").count()).toBe(0);
    },
    300_000,
  );

  e2e.it(
    "puts a started checkout first and once",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures);
      await page.route(SUBSCRIPTION_API, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: {
                success: true,
                data: {
                  hasSubscription: false,
                  checkoutProviders: [PaymentProvider.WHOP],
                  unpaidCheckout: {
                    status: "pending",
                    kind: "subscription",
                    provider: PaymentProvider.WHOP,
                    planId: SubscriptionPlan.PLUS,
                    billingInterval: BillingInterval.MONTHLY,
                    createdAt: new Date().toISOString(),
                  },
                },
              },
            })
          : route.fallback(),
      );
      await fixtures.gotoReady("/subscription/overview", () =>
        page
          .getByTestId("checkout-retry-card")
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      expect(
        await page.getByTestId("checkout-retry-card").getAttribute("class"),
      ).toContain("bg-primary");
      expect(
        await page
          .getByRole("link", { name: accountT("more"), exact: true })
          .getAttribute("class"),
      ).not.toContain("bg-primary");

      const start = page.getByTestId("plan-start");
      const back = start.getByText(checkoutT("retry.resumeCheckout"));
      await fixtures.gotoReady("/subscription/buy", () =>
        back.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      expect(await page.getByTestId("checkout-retry").count()).toBe(0);
      // Another plan is an ordinary purchase again.
      await page
        .getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION_PRO}`)
        .click();
      await back.waitFor({ state: "detached" });
    },
    300_000,
  );

  e2e.it("never covers the picked row on a phone", async (fixtures) => {
    const { page } = fixtures;
    await signIn(fixtures);
    const day = 86_400_000;
    await page.route(SUBSCRIPTION_API, (route) =>
      endpointMethod(route.request()) === "GET"
        ? route.fulfill({
            json: {
              success: true,
              data: {
                hasSubscription: true,
                plan: SubscriptionPlan.SUBSCRIPTION,
                billingInterval: BillingInterval.MONTHLY,
                status: SubscriptionStatus.ACTIVE,
                provider: PaymentProvider.WHOP,
                currentPeriodStart: new Date(Date.now() - day),
                currentPeriodEnd: new Date(Date.now() + 28 * day),
                checkoutProviders: [PaymentProvider.WHOP],
              },
            },
          })
        : route.fallback(),
    );
    await page.setViewportSize({ width: 390, height: 844 });
    const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
    const row = picker.getByTestId(
      `plan-tier-${ProductIds.SUBSCRIPTION_ULTRA}`,
    );
    await fixtures.gotoReady("/subscription/buy", () =>
      row.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
    );
    // The row stands at the lower edge, where the bar comes up.
    await row.evaluate((element) => element.scrollIntoView({ block: "end" }));
    await row.click();
    const button = picker.getByRole("button", {
      name: /200/,
    });
    await button.waitFor();
    // Smooth scrolling: wait until the row stands still.
    let last = Number.NaN;
    for (let step = 0; step < 20; step++) {
      const top = (await row.boundingBox())?.y ?? Number.NaN;
      if (top === last) {
        break;
      }
      last = top;
      await page.waitForTimeout(150);
    }
    const rowBox = await row.boundingBox();
    const buttonBox = await button.boundingBox();
    expect((rowBox?.y ?? 0) + (rowBox?.height ?? 0)).toBeLessThanOrEqual(
      buttonBox?.y ?? 0,
    );
  });

  const plan = {
    plan: SubscriptionPlan.PLUS,
    billingInterval: BillingInterval.MONTHLY,
    status: SubscriptionStatus.ACTIVE,
    currentPeriodStart: new Date("2031-04-20T12:00:00.000Z"),
    currentPeriodEnd: new Date("2031-05-20T12:00:00.000Z"),
  };
  const member = (
    extra: Partial<SubscriptionGetResponseOutput>,
  ): { success: true; data: Partial<SubscriptionGetResponseOutput> } => ({
    success: true,
    data: {
      ...plan,
      hasSubscription: true,
      provider: PaymentProvider.WHOP,
      checkoutProviders: [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS],
      ...extra,
    },
  });

  e2e.it(
    "takes a planned switch back instead of selling it twice",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures);
      let planned = true;
      await page.route(SUBSCRIPTION_API, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({
              json: member(
                planned
                  ? {
                      plannedChange: {
                        plan: SubscriptionPlan.SUBSCRIPTION,
                        at: "2031-05-20T12:00:00.000Z",
                        amountMinor: 800,
                        currency: "USD",
                        quoteKey: "planned-key",
                      },
                    }
                  : {},
              ),
            })
          : route.fallback(),
      );
      let sent = "";
      await page.route(
        /\/api\/[^/]+\/subscription\/update(\?.*)?$/,
        (route) => {
          sent = route.request().postData() ?? "";
          planned = false;
          return route.fulfill({
            json: {
              success: true,
              data: {
                ...plan,
                id: "00000000-0000-4000-8000-000000000001",
                cancelAtPeriodEnd: false,
                createdAt: plan.currentPeriodStart,
                updatedAt: plan.currentPeriodStart,
                message: subscriptionT("tiers.timing.canceled"),
              },
            },
          });
        },
      );
      const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
      const note = picker.getByTestId(`plan-note-${ProductIds.SUBSCRIPTION}`);
      await fixtures.gotoReady("/subscription/buy", () =>
        note.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      expect(await note.innerText()).toBe(
        plansT("startsOn", { date: "May 20" }),
      );
      await picker.getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION}`).click();
      const cancel = picker.getByTestId("plan-cancel-change");
      await cancel.waitFor();
      expect(
        await picker
          .getByTestId(`plan-downgrade-${ProductIds.SUBSCRIPTION}`)
          .count(),
      ).toBe(0);
      await cancel.click();
      await note.waitFor({ state: "detached" });
      expect(sent).toContain('"cancel"');
      expect(sent).toContain("planned-key");
    },
  );

  e2e.it(
    "keeps the pressed button first when the connection drops",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures);
      await page.route(SUBSCRIPTION_API, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({ json: member({ cryptoMinUsd: 10 }) })
          : route.fallback(),
      );
      await page.route(/\/credits\/purchase(\?.*)?$/, (route) =>
        route.abort("connectionfailed"),
      );
      const buy = page.locator("[data-hydrated]").getByTestId("pack-buy");
      await fixtures.gotoReady("/subscription/buy", () =>
        buy.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
      );
      await buy.click();
      await buy.filter({ hasText: plansT("tryAgain") }).waitFor();
      expect(await buy.getAttribute("class")).toContain("bg-primary");
      // Crypto starts higher than what was picked: said, and never blue.
      await page.getByTestId("pack-crypto-from").waitFor();
      expect(
        await page.getByTestId("pack-crypto").getAttribute("class"),
      ).not.toContain("bg-primary");
    },
  );

  e2e.it(
    "fits every main button on one line at 360 px",
    async (fixtures) => {
      const { page } = fixtures;
      await signIn(fixtures);
      await page.route(SUBSCRIPTION_API, (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.fulfill({ json: member({}) })
          : route.fallback(),
      );
      await page.setViewportSize({ width: 360, height: 640 });
      const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
      const row = picker.getByTestId(
        `plan-tier-${ProductIds.SUBSCRIPTION_ULTRA}`,
      );
      for (const locale of [
        "en-GLOBAL",
        "de-DE",
        "es-ES",
        "fr-FR",
        "hi-IN",
        "id-ID",
        "it-IT",
        "pl-PL",
        "pt-BR",
        "sk-SK",
      ] as const) {
        await fixtures.gotoReady(
          "/subscription/buy",
          () => row.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
          locale,
        );
        await row.click();
        for (const button of [
          page.locator("[data-hydrated]").getByTestId("pack-buy"),
          picker.getByRole("button", { name: /\d{3}/ }),
        ]) {
          await button.waitFor();
          const lines = await button.evaluate((element) => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const { height } = range.getBoundingClientRect();
            return Math.round(height / 22);
          });
          expect(lines, `${locale}: ${await button.innerText()}`).toBe(1);
        }
      }
    },
    300_000,
  );
});
