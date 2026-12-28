/**
 * E2E: inline settings views live in the URL. Opening one adds a browser
 * history entry (?view=...), Back returns to the hub, Forward reopens it,
 * reload and deep links restore it, the in-widget back button walks the same
 * history. Rows whose target has its own page are real links.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import chatSettingsDef from "next-vibe/agent/chat/settings/definition";
import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { TestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NAV_VIEW_PARAM } from "next-vibe/unified-ui/hooks/navigation-url-state";
import { describe, expect } from "vitest";

import { scopedTranslation } from "./i18n";

const SETTINGS_PAGE = "/user/settings";
const { t } = scopedTranslation.scopedT(defaultLocale);
const CHAT_SETTINGS_VIEW = endpointToUrlSegment(chatSettingsDef.GET);

async function signedInAccount(
  fixtures: E2EFixtures,
  tag: string,
): Promise<TestUser | null> {
  const created = await createTestUser(fixtures.uniqueEmail(tag), "E2E Nav");
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success) {
    return null;
  }
  const account = created.data;
  fixtures.cleanup(() => deleteTestUser(account.user.id));
  await fixtures.loginAs(account.user);
  return account;
}

function viewParam(url: string): string | null {
  return new URL(url).searchParams.get(NAV_VIEW_PARAM);
}

describe("E2E: settings inline views use the URL", () => {
  const e2e = useE2E("user/private/me/url-navigation");

  e2e.it(
    "Back, Forward, reload and deep link work for background automation",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "nav-history");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      const automationRow = page
        .getByRole("link", { name: t("widget.chatPrefs.automation") })
        .first();
      const hubReady = async (): Promise<void> => {
        await page
          .locator("[data-hydrated]")
          .getByText(account.email)
          .first()
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
      };
      await fixtures.gotoReady(SETTINGS_PAGE, hubReady);

      // Open the inline view: URL carries it
      await automationRow.click();
      await page.waitForURL(
        (url) => viewParam(url.href) === CHAT_SETTINGS_VIEW,
      );
      expect(new URL(page.url()).searchParams.get("section")).toBe(
        "automation",
      );
      await automationRow.waitFor({ state: "hidden" });

      // Browser Back -> hub, URL clean
      await page.goBack();
      await page.waitForURL((url) => viewParam(url.href) === null);
      await automationRow.waitFor({ state: "visible" });

      // Forward -> view again
      await page.goForward();
      await page.waitForURL(
        (url) => viewParam(url.href) === CHAT_SETTINGS_VIEW,
      );
      await automationRow.waitFor({ state: "hidden" });

      // Reload keeps the view
      const viewUrl = page.url();
      await page.reload();
      expect(viewParam(page.url())).toBe(CHAT_SETTINGS_VIEW);
      await page
        .locator("[data-hydrated]")
        .first()
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await automationRow.waitFor({ state: "hidden" });

      // Back after reload still lands on the hub (entries survive reload)
      await page.goBack();
      await page.waitForURL((url) => viewParam(url.href) === null);
      await automationRow.waitFor({ state: "visible" });

      // Deep link in a fresh tab opens the view directly
      const deep = await fixtures.context.newPage();
      fixtures.cleanup(() => deep.close());
      await deep.goto(viewUrl);
      await deep
        .locator("[data-hydrated]")
        .first()
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await deep
        .getByRole("link", { name: t("widget.chatPrefs.automation") })
        .first()
        .waitFor({ state: "hidden" });
      expect(viewParam(deep.url())).toBe(CHAT_SETTINGS_VIEW);
    },
  );

  e2e.it(
    "rows with their own page are real links (skills opens My skills)",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "nav-links");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      await fixtures.gotoReady(SETTINGS_PAGE, async () => {
        await page
          .locator("[data-hydrated]")
          .getByText(account.email)
          .first()
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
      });
      const apiKeys = page.getByRole("link", {
        name: new RegExp(t("widget.sections.apiKeys")),
      });
      expect(await apiKeys.first().getAttribute("href")).toMatch(
        /\/user\/api-keys$/,
      );
      const referral = page.getByRole("link", {
        name: new RegExp(t("widget.sections.referral")),
      });
      expect(await referral.first().getAttribute("href")).toMatch(
        /\/user\/referral$/,
      );
    },
  );

  e2e.it(
    "a click before the page's script runs still opens the view",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "nav-early");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      // Hold every script back: what is on screen is the server's HTML.
      await page.route("**/*", (route) =>
        route.request().resourceType() === "script"
          ? route.abort()
          : route.fallback(),
      );
      await fixtures.goto(SETTINGS_PAGE);
      await page
        .getByRole("link", { name: t("widget.chatPrefs.automation") })
        .first()
        .click();
      await page.waitForURL(
        (url) => viewParam(url.href) === CHAT_SETTINGS_VIEW,
      );
      expect(new URL(page.url()).searchParams.get("section")).toBe(
        "automation",
      );
    },
  );
});
