/**
 * E2E: what loads late on /user/settings takes the place it was given, so no
 * row moves away under the pointer.
 */

import { customSkills } from "next-vibe/agent/skills/db";
import {
  SkillCategory,
  SkillOwnershipType,
  SkillStatus,
} from "next-vibe/agent/skills/enum";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);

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

describe("E2E: settings page keeps still", () => {
  const e2e = useE2E("user/private/me/steady");

  e2e.it("gives late parts their place from the start", async (fixtures) => {
    const created = await createTestUser(
      fixtures.uniqueEmail("hub-steady"),
      "E2E Steady",
    );
    expect(created.success, JSON.stringify(created)).toBe(true);
    if (!created.success) {
      return;
    }
    const account = created.data;
    fixtures.cleanup(() => deleteTestUser(account.user.id));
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
    await fixtures.loginAs(account.user);
    const { page } = fixtures;
    await page.addInitScript(RECORD_PLACES);
    await fixtures.gotoReady("/user/settings", async () => {
      await page
        .locator("[data-hydrated]")
        .getByText(account.email)
        .first()
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
    });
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
});
