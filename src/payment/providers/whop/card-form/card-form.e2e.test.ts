/**
 * E2E: a card payment stays on our site. Buys Starter in the Whop SANDBOX with
 * Whop's published test cards: the form is on our page, asks for no mail code,
 * a refused card can be tried again there, and a paid one ends on our
 * overview. Requires a server with WHOP_ENVIRONMENT=sandbox (`vibe dev`) and
 * VIBE_TEST_ALLOW_PAID=<this file>, because it talks to the sandbox.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { Frame, Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { getPaymentProvider } from "@/payment/providers";
import { PaymentProvider } from "@/payment/enum";
import { getWhopCredentials } from "../config";
import { ProductIds } from "@/products/repository-client";
import { BillingInterval, SubscriptionPlan } from "@/subscription/enum";

const PAID_CARD = "4242424242424242";
const REFUSED_CARD = "4000000000000002";
const logger = createEndpointLogger(false, defaultLocale);

async function openCheckout(userId: string, baseUrl: string): Promise<string> {
  // Test cards only: never open a live checkout from here.
  expect(getWhopCredentials().environment).toBe("sandbox");
  const session = await getPaymentProvider(
    PaymentProvider.WHOP,
  ).createCheckoutSession(
    {
      userId,
      productId: ProductIds.SUBSCRIPTION,
      interval: "month",
      country: "US",
      locale: defaultLocale,
      successUrl: `${baseUrl}/${defaultLocale}/subscription/overview?payment=success&type=subscription`,
      cancelUrl: `${baseUrl}/${defaultLocale}/subscription/overview?payment=canceled&type=subscription`,
      metadata: {
        type: "subscription",
        userId,
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        productId: ProductIds.SUBSCRIPTION,
        interval: "month",
      },
    },
    userId,
    logger,
    crypto.randomUUID(),
    defaultLocale,
  );
  expect(session.success, JSON.stringify(session)).toBe(true);
  return session.success ? session.data.checkoutUrl : "";
}

/**
 * The form is a tree of frames (card number, expiry and CVC have one each), so
 * a field is looked up by what the buyer reads in it.
 */
async function visible(
  page: Page,
  find: (frame: Frame) => Locator,
): Promise<Locator | null> {
  for (const frame of page.frames()) {
    const found = find(frame).first();
    // PayPal swaps its frames while it loads: a gone frame holds no field.
    if (!frame.isDetached() && (await found.isVisible().catch(() => false))) {
      return found;
    }
  }
  return null;
}

const mailCode = (frame: Frame): Locator =>
  frame.locator('input[autocomplete="one-time-code"], .whop-VerificationInput');

async function formReady(page: Page): Promise<void> {
  const until = Date.now() + 40_000;
  const cvc = (frame: Frame): Locator =>
    frame.getByPlaceholder("CVC", { exact: true });
  while (!(await visible(page, cvc))) {
    expect(Date.now(), "Whop's form did not appear").toBeLessThan(until);
    await page.waitForTimeout(250);
  }
}

async function payWith(page: Page, card: string): Promise<void> {
  const fill = async (placeholder: string, value: string): Promise<void> => {
    const field = await visible(page, (frame) =>
      frame.getByPlaceholder(placeholder, { exact: true }),
    );
    await field?.fill(value);
  };
  const press = async (name: string): Promise<void> => {
    const button = await visible(page, (frame) =>
      frame.getByRole("button", { name, exact: true }),
    );
    await button?.click();
  };
  await fill("1234 1234 1234 1234", card);
  await fill("MM / YY", "1230");
  await fill("CVC", "123");
  await fill("Full name", "Test Buyer");
  await press("Enter address manually");
  await fill("Address", "Teststrasse 1");
  // This field shows a sample code instead of its name.
  const postal = await visible(page, (frame) => frame.getByLabel("Postal code"));
  await postal?.fill("10115");
  await fill("City", "Berlin");
  const pay = page.getByRole("button", { name: /^Pay / });
  await pay.click();
}

describe("E2E: card payment on our own page", () => {
  const e2e = useE2E("payment/card-form");

  e2e.it("pays without a mail code and ends on our overview", async (fixtures) => {
    const { page, baseUrl } = fixtures;
    const created = await createTestUser(fixtures.uniqueEmail("card-form"));
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    fixtures.cleanup(() => deleteTestUser(user.id));
    await fixtures.loginAs(user);
    const codeMails: string[] = [];
    page.on("request", (request) => {
      if (/session_intents\/recognize/.test(request.url())) {
        codeMails.push(request.url());
      }
    });
    const url = await openCheckout(user.id, baseUrl);
    expect(new URL(url).pathname).toMatch(/\/checkout\/ch_/);
    await page.goto(url);
    await formReady(page);

    await payWith(page, REFUSED_CARD);
    const refused = page.getByText(/different payment method|declined/i);
    await refused.first().waitFor({ timeout: 30_000 });
    expect(new URL(page.url()).pathname).toBe(new URL(url).pathname);

    // The attempt made the address known to Whop. Its full checkout mailed a
    // sign-in code to such a buyer on the next visit.
    await page.reload();
    await formReady(page);
    await page.waitForTimeout(3000);
    expect(await visible(page, mailCode)).toBeNull();
    await payWith(page, PAID_CARD);
    await page.waitForURL(/\/subscription\/overview/, { timeout: 40_000 });
    const back = new URL(page.url());
    expect(back.origin).toBe(new URL(baseUrl).origin);
    expect(back.searchParams.get("status")).toBe("succeeded");
    expect(codeMails).toEqual([]);
  });
});
