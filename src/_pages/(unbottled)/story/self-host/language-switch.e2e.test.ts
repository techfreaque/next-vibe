/**
 * E2E: switching LANGUAGE in the locale picker translates the UI in place.
 * No document reload (a window marker survives), the URL moves to the new
 * locale prefix, <html lang> follows, and the page text is German, on a story
 * page and the settings hub for guests and signed-in users. Requires a server (Atlas dev by
 * default): `vibe dev`.
 */

import { until } from "next-vibe/agent/ai-stream/testing/e2e-chat";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { scopedTranslation as pickerScope } from "@/vibe/ui/locale-picker/i18n";
import { scopedTranslation as selfHostScope } from "@/_pages/(unbottled)/story/self-host/i18n";
import { scopedTranslation as meScope } from "@/user/private/me/i18n";
import { scopedTranslation as sidebarScope } from "@/vibe/agent/ai-stream/stream/widget/chat-ui/sidebar/spaces/i18n";
import { scopedTranslation as chatScope } from "@/vibe/agent/chat/threads/widget/i18n";

const DESKTOP = { width: 1440, height: 900 };
const EN = "en-US";
const DE = "de-DE";
/** Every page starts on en-US, the switch goes to de-DE. */
const pickerEn = pickerScope.scopedT(EN).t;
const pickerDe = pickerScope.scopedT(DE).t;

/** Set before the switch; a document reload would wipe it. */
const MARKER_SET = "window.__vibeSwitchMarker = 'kept'; true";
const MARKER_READ = "window.__vibeSwitchMarker === 'kept'";
const HTML_LANG = "document.documentElement.lang";

/**
 * Inside an open picker: Deutsch applies right away (the open picker turns
 * German, URL moves to /de-<region>), then Deutschland (now listed under its
 * German name) switches the region, still in place.
 */
async function pickGerman(page: Page): Promise<void> {
  await page
    .getByRole("button", { name: "Deutsch", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  // The picker stays open and is rendered in German now
  await page
    .getByPlaceholder(pickerDe("searchRegions"))
    .filter({ visible: true })
    .first()
    .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
  await page
    .getByRole("button", { name: /^Deutschland,/ })
    .filter({ visible: true })
    .first()
    .click();
}

async function openLanguagePicker(page: Page, trigger: Locator): Promise<void> {
  const german = page.getByRole("button", { name: "Deutsch", exact: true }).first();
  await until("language picker opened", async () => {
    if (await german.isVisible()) return true;
    await trigger.click();
    return german.isVisible();
  });
}

async function expectInPlaceSwitch(page: Page, path: string): Promise<void> {
  await page.waitForURL(new RegExp(`/${DE}${path}`), {
    timeout: E2E_HYDRATION_TIMEOUT_MS,
  });
  await page.waitForFunction(`${HTML_LANG} === "${DE}"`, undefined, {
    timeout: E2E_HYDRATION_TIMEOUT_MS,
  });
  expect(await page.evaluate<boolean>(MARKER_READ)).toBe(true);
  // Exactly one document load: the switch never reloaded the page
  expect(
    await page.evaluate<number>(
      "performance.getEntriesByType('navigation').length",
    ),
  ).toBe(1);
}

describe("E2E: client-side language switch", () => {
  const e2e = useE2E("core/i18n/client-language-switch");

  e2e.it(
    "story page switches global English to de-DE without a reload",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      const path = "/story/self-host";
      const trigger = page
        .getByRole("button", { name: pickerEn("title") })
        .filter({ visible: true })
        .first();
      await gotoReady(
        path,
        () => trigger.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 }),
        "en-GLOBAL",
      );
      expect(await page.evaluate<string>(HTML_LANG)).toBe("en");
      await page.evaluate<boolean>(MARKER_SET);

      await openLanguagePicker(page, trigger);
      await pickGerman(page);
      await expectInPlaceSwitch(page, path);
      await page.keyboard.press("Escape");

      await page
        .getByText(selfHostScope.scopedT(DE).t("hero.title"), { exact: false })
        .first()
        .waitFor();
      await page
        .getByRole("button", { name: pickerDe("title") })
        .filter({ visible: true })
        .first()
        .waitFor();
    },
  );

  e2e.it(
    "settings hub switches en-US to de-DE without a reload",
    async (fixtures: E2EFixtures) => {
      const { page } = fixtures;
      const created = await createTestUser(
        fixtures.uniqueEmail("lang-switch"),
        "E2E Lang",
      );
      expect(created.success, JSON.stringify(created)).toBe(true);
      if (!created.success) {
        return;
      }
      const account = created.data;
      fixtures.cleanup(() => deleteTestUser(account.user.id));
      await fixtures.loginAs(account.user);
      await page.setViewportSize(DESKTOP);

      const path = "/user/settings";
      await fixtures.gotoReady(
        path,
        async () => {
          await page
            .locator("[data-hydrated]")
            .getByText(account.email)
            .first()
            .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS / 2 });
        },
        EN,
      );
      await page.evaluate<boolean>(MARKER_SET);

      await page
        .getByText(meScope.scopedT(EN).t("widget.appearance.language"), {
          exact: true,
        })
        .first()
        .click();
      await pickGerman(page);
      await expectInPlaceSwitch(page, path);

      await page
        .getByText(meScope.scopedT(DE).t("widget.appearance.title"), {
          exact: true,
        })
        .first()
        .waitFor();
      // Component state survived: still signed in, same account on screen
      await page.getByText(account.email).first().waitFor();
    },
  );

  e2e.it(
    "guests can switch language in Settings reached from chat",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      const guest = page.getByRole("button", {
        name: new RegExp(`^${sidebarScope.scopedT(EN).t("guest")}[.]`),
      });
      const sidebar = page.locator('[data-tour="sidebar-toggle"]');
      await gotoReady(
        "/threads/incognito/new",
        () => guest.or(sidebar).filter({ visible: true }).first().waitFor(),
        EN,
      );
      const path = "/user/settings";
      const settings = page.getByRole("link", {
        name: chatScope.scopedT(EN).t("common.settings"),
        exact: true,
      });
      await until("guest menu shows Settings", async () => {
        if (await settings.isVisible()) return true;
        if (await guest.isVisible()) {
          await guest.click();
        } else {
          await sidebar.click();
        }
        return settings.isVisible();
      });
      await settings.click();
      await page.waitForURL(new RegExp(path));
      const language = page
        .getByText(meScope.scopedT(EN).t("widget.appearance.language"), {
          exact: true,
        })
        .first();
      await language.waitFor();
      await page.evaluate<boolean>(MARKER_SET);
      await openLanguagePicker(page, language);
      await pickGerman(page);
      await expectInPlaceSwitch(page, path);
      await page.keyboard.press("Escape");
      await page
        .getByRole("heading", {
          name: meScope.scopedT(DE).t("widget.appearance.title"),
        })
        .waitFor();
    },
  );
});
