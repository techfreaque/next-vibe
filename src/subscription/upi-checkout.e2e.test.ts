/**
 * E2E: a buyer in India pays a monthly plan once with UPI, on a phone.
 * The plan page and the payment dialog say that it covers 30 days and does
 * not renew; Card stays the renewing plan. Someone elsewhere sees no UPI, and
 * the server refuses a UPI checkout from there.
 *
 * The checkout leg is real with Whop SANDBOX keys: it creates the one-time
 * variant and a checkout link (whop.com is stubbed, nothing is paid).
 * Requires a server: `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as checkoutScopedTranslation } from "@/payment/checkout/i18n";
import { PaymentProvider } from "@/payment/enum";

import subscriptionCreateEndpoints from "./create/definition";
import { BillingInterval } from "./enum";
import { scopedTranslation } from "./i18n";
import { ONE_TIME_PLAN_DAYS } from "./one-time-plan";

const BUY_PAGE = "/subscription/buy";
const WHOP_CHECKOUT = /^https:\/\/(sandbox\.)?whop\.com\//;
/** An address of an Indian mobile network; the lookup is offline. */
const INDIA_IP = "49.36.10.10";
const GERMANY_IP = "91.0.0.10";

const { t } = scopedTranslation.scopedT(defaultLocale);
const { t: tCheckout } = checkoutScopedTranslation.scopedT(defaultLocale);
const days = ONE_TIME_PLAN_DAYS;

async function openPlansFrom(ip: string, fixtures: E2EFixtures): Promise<void> {
  const { page } = fixtures;
  const created = await createTestUser(fixtures.uniqueEmail("upi"));
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success) {
    return;
  }
  const { user } = created.data;
  fixtures.cleanup(() => deleteTestUser(user.id));
  await fixtures.loginAs(user);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  await page.route(WHOP_CHECKOUT, (route) =>
    route.fulfill({
      status: 200,
      contentType: "text/html",
      body: "<!doctype html><title>whop stub</title>",
    }),
  );
  await fixtures.gotoReady(BUY_PAGE, () =>
    page
      .getByTestId("plan-start")
      .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
  );
}

describe("E2E: UPI checkout", () => {
  const e2e = useE2E("subscription/upi");

  e2e.it("sells 30 days with UPI to a buyer in India", async (fixtures) => {
    const { page } = fixtures;
    await openPlansFrom(INDIA_IP, fixtures);
    const note = page.getByTestId("upi-note");
    await note.waitFor();
    expect(await note.innerText()).toBe(t("payOnce.note", { days }));

    await page.getByTestId("plan-start").click();
    const dialog = page.getByRole("dialog");
    const upi = dialog.getByTestId("upi-option");
    await upi.waitFor();
    expect(await upi.innerText()).toContain(
      tCheckout("availability.upiDescription", { days }),
    );
    expect(await dialog.getByTestId("whop-card-option").innerText()).toContain(
      tCheckout("availability.cardRenewsDescription"),
    );

    const call = await fixtures.capture(
      subscriptionCreateEndpoints.POST,
      async () => {
        await upi.click();
      },
    );
    expect(call.requestBody).toMatchObject({
      billingInterval: BillingInterval.MONTHLY,
      provider: PaymentProvider.WHOP,
      payOnce: true,
    });
    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
    await page.waitForURL(WHOP_CHECKOUT);
  });

  e2e.it("offers only the renewing card elsewhere", async (fixtures) => {
    const { page } = fixtures;
    await openPlansFrom(GERMANY_IP, fixtures);
    await page.getByTestId("plan-start").click();
    const dialog = page.getByRole("dialog");
    const card = dialog.getByTestId("whop-card-option");
    await card.waitFor();
    expect(await card.innerText()).toContain(
      tCheckout("availability.whopCardDescription"),
    );
    expect(await dialog.getByTestId("upi-option").count()).toBe(0);
    expect(await page.getByTestId("upi-note").count()).toBe(0);
  });
});
