/**
 * E2E: a card subscriber whose Stripe renewal never ran (Stripe paused).
 * The overview and the buy page both lead to the plan move (card or crypto),
 * never to the paused Stripe checkout and never to a credit pack only.
 *
 * The server under test needs no switch env: the move offer and the open
 * checkout providers are answered as production answers them. The past-due
 * row, the pages and everything else are real. Nothing is paid.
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

import { PaymentProvider } from "../payment/enum";
import { subscriptions } from "./db";
import { scopedTranslation as plansPageTranslation } from "./create/plans-page/i18n";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import { PROVIDER_SWITCH_ANCHOR } from "./provider-switch/anchor";
import { SwitchCarryOver, SwitchOfferState } from "./provider-switch/enum";
import { scopedTranslation as switchTranslation } from "./provider-switch/i18n";

const DAY_MS = 86_400_000;
const SHOT_DIR = process.env.PAST_DUE_SHOT_DIR;
const PROVIDERS = [PaymentProvider.WHOP, PaymentProvider.NOWPAYMENTS];

const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: plansT } = plansPageTranslation.scopedT(defaultLocale);
const { t: switchT } = switchTranslation.scopedT(defaultLocale);

describe("E2E: past-due Stripe plan", () => {
  const e2e = useE2E("subscription/past-due");

  // After the grace period the row still says past due until a credit read
  // cancels it. The page must already treat the plan as ended: no move, and the
  // same plan is bought again from the plan picker.
  for (const { name, graceDays } of [
    { name: "in grace", graceDays: 2 },
    { name: "grace over", graceDays: -1 },
  ]) {
    const inGrace = graceDays > 0;
    e2e.it(
      `leads to card and crypto for the plan, ${name}`,
      async (fixtures) => {
        const { page } = fixtures;
        const created = await createTestUser(fixtures.uniqueEmail("past-due"));
        expect(created.success, JSON.stringify(created)).toBe(true);
        if (!created.success) {
          return;
        }
        const { user } = created.data;
        fixtures.cleanup(async () => {
          await db
            .delete(subscriptions)
            .where(eq(subscriptions.userId, user.id));
          await deleteTestUser(user.id);
        });
        const graceEnd = new Date(Date.now() + graceDays * DAY_MS);
        const periodEnd = new Date(graceEnd.getTime() - 7 * DAY_MS);
        await db.insert(subscriptions).values({
          userId: user.id,
          status: SubscriptionStatus.PAST_DUE,
          planId: SubscriptionPlan.PLUS,
          billingInterval: BillingInterval.MONTHLY,
          provider: PaymentProvider.STRIPE,
          currentPeriodStart: new Date(periodEnd.getTime() - 30 * DAY_MS),
          currentPeriodEnd: periodEnd,
          paymentFailedAt: periodEnd,
          gracePeriodEndsAt: graceEnd,
        });
        await fixtures.loginAs(user);

        await page.route(
          `**/api/${defaultLocale}/subscription`,
          async (route) => {
            const response = await route.fetch();
            const body = await response.json();
            if (body.success) {
              body.data.checkoutProviders = PROVIDERS;
            }
            await route.fulfill({ response, json: body });
          },
        );
        await page.route(
          `**/api/${defaultLocale}/subscription/provider-switch`,
          (route) =>
            route.fulfill({
              json: {
                success: true,
                data: {
                  offer: SwitchOfferState.AVAILABLE,
                  targetProvider: PaymentProvider.WHOP,
                  providers: PROVIDERS,
                  plan: SubscriptionPlan.PLUS,
                  billingInterval: BillingInterval.MONTHLY,
                  pastDue: true,
                  billingStartAt: new Date().toISOString(),
                  firstPeriodEnd: new Date(
                    Date.now() + 30 * DAY_MS,
                  ).toISOString(),
                  carryOver: SwitchCarryOver.EXTEND_FIRST_PERIOD,
                },
              },
            }),
        );

        const card = page.locator(`#${PROVIDER_SWITCH_ANCHOR}`);
        const shot = async (label: string): Promise<void> => {
          if (!SHOT_DIR) {
            return;
          }
          for (const width of [1280, 390]) {
            await page.setViewportSize({ width, height: 900 });
            await page.screenshot({
              path: `${SHOT_DIR}/${label}-${graceDays > 0 ? "grace" : "after"}-${width}.png`,
              fullPage: true,
            });
          }
          await page.setViewportSize({ width: 1280, height: 900 });
        };

        if (inGrace) {
          await fixtures.gotoReady("/subscription/overview", () =>
            card.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
          );
          await page.getByText(t("pastDue.renewalPaused")).waitFor();
          await shot("overview");
          expect(await page.getByText(t("pastDue.retry")).count()).toBe(0);
          const crypto = page.getByRole("link", {
            name: t("pastDue.payCrypto"),
          });
          expect(await crypto.getAttribute("href")).toBe(
            `#${PROVIDER_SWITCH_ANCHOR}`,
          );
        } else {
          await fixtures.gotoReady("/subscription/overview", () =>
            page
              .getByTestId("plan-ended")
              .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
          );
          await shot("overview");
          expect(await card.count()).toBe(0);
          expect(await page.getByText(t("pastDue.renewalPaused")).count()).toBe(
            0,
          );
        }

        const start = inGrace
          ? card.getByRole("button", { name: switchT("widget.cta") })
          : page.getByText(plansT("crypto"), { exact: true });
        await fixtures.gotoReady("/subscription/buy", () =>
          start.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
        );
        expect(await card.count()).toBe(inGrace ? 1 : 0);
        expect(
          await page.getByText(t("errors.tierChange.pastDue")).count(),
        ).toBe(inGrace ? 1 : 0);
        await shot("buy");
        await start.click();
        // The move asks card or crypto; on Plans, crypto is its own link.
        await page
          .getByTestId("crypto-checkout-option")
          .waitFor({ timeout: 2 * E2E_HYDRATION_TIMEOUT_MS });
        expect(await page.getByTestId("whop-card-option").count()).toBe(
          inGrace ? 1 : 0,
        );
        expect(
          await page
            .getByRole("dialog")
            .getByText(/stripe/i)
            .count(),
        ).toBe(0);
      },
      300_000,
    );
  }
});
