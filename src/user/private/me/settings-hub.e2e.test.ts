/**
 * E2E: the account hub on /user/settings — grouped sections, a separated
 * danger zone that confirms before deleting, and a phone layout without
 * sideways scrolling, stable layout while loading, and URL-based navigation.
 */

import chatSettingsDef from "next-vibe/agent/chat/settings/definition";
import { customSkills } from "next-vibe/agent/skills/db";
import {
  SkillCategory,
  SkillOwnershipType,
  SkillStatus,
} from "next-vibe/agent/skills/enum";
import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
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
/** Pixels the page sticks out sideways (evaluated in the browser). */
const OVERFLOW_PROBE =
  "document.documentElement.scrollWidth - window.innerWidth";
const PHONE = { width: 390, height: 844 };
const { t } = scopedTranslation.scopedT(defaultLocale);

const CHAT_SETTINGS_VIEW = endpointToUrlSegment(chatSettingsDef.GET);

/** Every place each heading and row had, from the first frame on. */
const RECORD_PLACES = `(() => {
  window.__places = {};
  const look = () => {
    for (const title of document.querySelectorAll("h3, a > div.flex-1 > span:first-child")) {
      if (title.offsetParent === null || title.closest("footer")) continue;
      const top = Math.round(title.getBoundingClientRect().top + window.scrollY);
      const places = (window.__places[title.textContent] ??= []);
      if (places.at(-1) !== top) places.push(top);
    }
    requestAnimationFrame(look);
  };
  look();
})()`;

async function signedInAccount(
  fixtures: E2EFixtures,
  tag: string,
): Promise<TestUser | null> {
  const created = await createTestUser(fixtures.uniqueEmail(tag), "E2E Hub");
  expect(created.success, JSON.stringify(created)).toBe(true);
  if (!created.success) {
    return null;
  }
  const account = created.data;
  fixtures.cleanup(() => deleteTestUser(account.user.id));
  await fixtures.loginAs(account.user);
  return account;
}

async function openHub(
  fixtures: E2EFixtures,
  account: TestUser,
): Promise<void> {
  await fixtures.gotoReady(SETTINGS_PAGE, async () => {
    await fixtures.page
      .locator("[data-hydrated]")
      .getByText(account.email)
      .first()
      .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
  });
}

function viewParam(url: string): string | null {
  return new URL(url).searchParams.get(NAV_VIEW_PARAM);
}

describe("E2E: settings hub", () => {
  const e2e = useE2E("user/private/me/hub");

  e2e.it(
    "groups account, creator and danger zone and fits a phone",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "hub-layout");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      await page.setViewportSize(PHONE);
      await openHub(fixtures, account);

      for (const heading of [
        t("widget.sections.account"),
        t("widget.sections.creator"),
        t("widget.deleteAccount.dangerZone"),
      ]) {
        await page.getByRole("heading", { name: heading }).first().waitFor();
      }

      const overflow = await page.evaluate<number>(OVERFLOW_PROBE);
      expect(overflow).toBeLessThanOrEqual(0);

      // Every hub row is a comfortable touch target
      const row = page.getByRole("link", {
        name: t("widget.sections.password"),
      });
      const box = await row.first().boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    },
  );

  e2e.it(
    "asks for typed confirmation before deleting the account",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "hub-delete");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      await openHub(fixtures, account);

      await page
        .getByRole("button", { name: t("widget.deleteAccount.button") })
        .last()
        .click();
      await page.getByText(t("widget.deleteAccount.confirmTitle")).waitFor();

      const confirm = page.getByRole("button", {
        name: t("widget.deleteAccount.confirmButton"),
      });
      expect(await confirm.isDisabled()).toBe(true);

      await page
        .getByPlaceholder(t("widget.deleteAccount.confirmPlaceholder"))
        .fill("DELETE");
      expect(await confirm.isDisabled()).toBe(false);

      // Back out — the account stays
      await page
        .getByRole("button", { name: t("widget.deleteAccount.cancelButton") })
        .click();
      await page.getByText(account.email).first().waitFor();
    },
  );

  e2e.it("gives late parts their place from the start", async (fixtures) => {
    const account = await signedInAccount(fixtures, "hub-steady");
    if (!account) {
      return;
    }
    // A public skill gives the page one more section above the rows.
    await db.insert(customSkills).values({
      userId: account.user.id,
      slug: `steady-${crypto.randomUUID()}`,
      name: "Steady",
      description: "Skill of the settings page test",
      tagline: "Settings page test",
      icon: "sparkles",
      systemPrompt: "You are a test skill.",
      category: SkillCategory.ASSISTANT,
      ownershipType: SkillOwnershipType.PUBLIC,
      status: SkillStatus.PUBLISHED,
    });
    const { page } = fixtures;
    await page.addInitScript(RECORD_PLACES);
    await openHub(fixtures, account);
    await page.waitForLoadState("networkidle");
    const places =
      await page.evaluate<Record<string, number[]>>("window.__places");
    for (const part of [
      t("widget.skills.title"),
      t("widget.chatPrefs.automation"),
      t("widget.sections.password"),
      t("widget.deleteAccount.dangerZone"),
    ]) {
      expect(Object.keys(places)).toContainEqual(expect.stringContaining(part));
    }
    const moved = Object.entries(places).filter(([, tops]) => tops.length > 1);
    expect(moved).toEqual([]);
  });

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
      await openHub(fixtures, account);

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
    "API keys and referrals have direct links",
    async (fixtures) => {
      const account = await signedInAccount(fixtures, "nav-links");
      if (!account) {
        return;
      }
      const { page } = fixtures;
      const apiKeys = page.getByRole("link", {
        name: new RegExp(t("widget.sections.apiKeys")),
      }).first();
      const referral = page.getByRole("link", {
        name: new RegExp(t("widget.sections.referral")),
      }).first();
      await fixtures.gotoReady(SETTINGS_PAGE, async () => {
        await apiKeys.waitFor();
        await referral.waitFor();
      });
      expect(await apiKeys.getAttribute("href")).toMatch(/\/user\/api-keys$/);
      expect(await referral.getAttribute("href")).toMatch(/\/user\/referral$/);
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
