/**
 * E2E: /subscription/overview tells one story — balance, the plan you're on,
 * the one step up — and fits a phone. Requires a server: `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";

import { scopedTranslation as creditsTranslation } from "../i18n";
import { CreditRepository } from "../repository";
import { scopedTranslation as accountTranslation } from "./i18n";

const OVERVIEW_PAGE = "/subscription/overview";
/** Pixels the page sticks out sideways (evaluated in the browser). */
const OVERFLOW_PROBE =
  "document.documentElement.scrollWidth - window.innerWidth";
const PHONE = { width: 390, height: 844 };
const { t: creditT } = creditsTranslation.scopedT(defaultLocale);
const { t: accountT } = accountTranslation.scopedT(defaultLocale);

describe("E2E: credits overview", () => {
  const e2e = useE2E("credits/overview");

  e2e.it("shows the free plan and leads to the plans", async (fixtures) => {
    const { page } = fixtures;
    const created = await createTestUser(fixtures.uniqueEmail("overview"));
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return;
    }
    const account = created.data;
    fixtures.cleanup(() => deleteTestUser(account.user.id));
    // Exercise the funded free-plan view. A fresh unverified account can have zero credits.
    const grant = await CreditRepository.addUserCredits(
      account.user.id,
      FREE_CREDIT_SIGNED_IN_TOTAL,
      "permanent",
      createEndpointLogger(false, defaultLocale),
      creditT,
    );
    expect(grant.success).toBe(true);
    await fixtures.loginAs(account.user);
    await page.setViewportSize(PHONE);

    await fixtures.gotoReady(OVERVIEW_PAGE, () =>
      page
        .getByTestId("credits-total")
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
    );
    expect(await page.evaluate<number>(OVERFLOW_PROBE)).toBeLessThanOrEqual(0);

    // Balance, plan and activity stand open: nothing to unfold.
    expect(
      Number.parseFloat(await page.getByTestId("credits-total").innerText()),
    ).toBeGreaterThanOrEqual(FREE_CREDIT_SIGNED_IN_TOTAL);
    await page.getByText(accountT("freeAccount"), { exact: true }).waitFor();
    const recent = page.getByTestId("recent-activity");
    expect(await recent.innerText()).toContain(
      `+${FREE_CREDIT_SIGNED_IN_TOTAL}`,
    );

    await page
      .getByRole("link", { name: accountT("more"), exact: true })
      .click();
    await page.waitForURL((url) => url.pathname.endsWith("/subscription/buy"));
    // The pay button is on the first phone screen, without scrolling.
    const pay = page.getByTestId("plan-start");
    await pay.waitFor();
    const box = await pay.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(
      PHONE.height,
    );
  });

  e2e.it("finds a model's price by name", async (fixtures) => {
    const { page } = fixtures;
    await page.setViewportSize(PHONE);
    const search = page.getByPlaceholder(accountT("search"));
    await fixtures.gotoReady("/subscription/prices", () =>
      search.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
    );
    // The list is there before the page can be used.
    await page.waitForLoadState("networkidle");
    const list = page.locator('[data-catalog="rows"]');
    const all = await list.innerText();
    await search.fill("deepseek");
    await page.waitForFunction(
      (length) =>
        (document.querySelector<HTMLElement>('[data-catalog="rows"]')?.innerText
          .length ?? length) < length,
      all.length,
    );
    expect((await list.innerText()).toLowerCase()).toContain("deepseek");
    await search.fill("no such model");
    await page.getByText(accountT("noMatch"), { exact: true }).waitFor();
    expect(await page.evaluate<number>(OVERFLOW_PROBE)).toBeLessThanOrEqual(0);
  });
});
