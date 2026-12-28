import { mkdir } from "node:fs/promises";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_TEST_TIMEOUT_MS,
} from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { scopedTranslation as sidebarScope } from "next-vibe/agent/ai-stream/stream/widget/chat-ui/sidebar/spaces/i18n";
import { scopedTranslation as threadsScope } from "next-vibe/agent/chat/threads/widget/i18n";

import { scopedTranslation as meScope } from "@/user/private/me/i18n";
import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { UNCENSORED_CONSENT_VERSION } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";

describe("E2E: uncensored model consent controls", () => {
  const e2e = useE2E("models/uncensored-consent");

  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(`persists and withdraws consent in ${locale}`, async (fixture) => {
      const { page } = fixture;
      const created = await createTestUser(fixture.uniqueEmail("consent"));
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const { user } = created.data;
      fixture.cleanup(() => deleteTestUser(user.id));
      await authAtlas(fixture, user);

      const agree = page.getByTestId("uncensored-consent-unlock");
      const withdraw = page.getByTestId("uncensored-consent-withdraw");
      await fixture.goto(`/tools/uncensored-consent`, locale);
      await agree.waitFor();
      await saveAdminReviewScreenshots(page, "uncensored-consent", locale);

      await fixture.goto(`/tools/uncensored-consent-agree`, locale);
      await agree.waitFor();
      await saveAdminReviewScreenshots(
        page,
        "uncensored-consent-agree",
        locale,
      );
      const agreed = await fixture.capture(definition.POST, () =>
        agree.click(),
      );
      expect(agreed.requestBody).toMatchObject({ confirm: true });
      expect(agreed.response).toMatchObject({
        success: true,
        data: { consented: true },
      });
      await withdraw.waitFor();
      const [afterAgree] = await db
        .select({ version: users.uncensoredConsentVersion })
        .from(users)
        .where(eq(users.id, user.id));
      expect(afterAgree?.version).toBe(UNCENSORED_CONSENT_VERSION);

      await fixture.goto(`/tools/uncensored-consent-withdraw`, locale);
      await withdraw.waitFor();
      await saveAdminReviewScreenshots(
        page,
        "uncensored-consent-withdraw",
        locale,
      );
      const withdrawn = await fixture.capture(definition.DELETE, () =>
        withdraw.click(),
      );
      expect(withdrawn.response).toMatchObject({
        success: true,
        data: { consented: false },
      });
      await agree.waitFor();
      const [afterWithdraw] = await db
        .select({ at: users.uncensoredConsentAt })
        .from(users)
        .where(eq(users.id, user.id));
      expect(afterWithdraw?.at).toBeNull();
    });
  }

  for (const signedIn of [false, true]) {
    e2e.it(`settings control persists for ${signedIn ? "an account" : "a guest"}`, async (fixture) => {
      const { page } = fixture;
      if (signedIn) {
        const created = await createTestUser(fixture.uniqueEmail("consent-settings"));
        expect(created.success).toBe(true);
        if (!created.success) {
          return;
        }
        const { user } = created.data;
        fixture.cleanup(() => deleteTestUser(user.id));
        await authAtlas(fixture, user);
      }

      const { t } = scopedTranslation.scopedT(defaultLocale);
      const { t: meT } = meScope.scopedT(defaultLocale);
      const role = signedIn ? "account" : "guest";
      const settings = page.getByRole("link", {
        name: threadsScope.scopedT(defaultLocale).t(
          signedIn ? "components.navigation.settings" : "common.settings",
        ),
        exact: true,
      });
      const accountDock = page.getByRole("button", {
        name: new RegExp(`^${sidebarScope.scopedT(defaultLocale).t(role)}[.]`),
      });
      const sidebar = page.locator('[data-tour="sidebar-toggle"]');
      const toggle = page.getByRole("switch", { name: t("widget.title") });
      const dialog = page.getByTestId("uncensored-consent-dialog");
      const chatPath = "/threads/incognito/new";
      const settingsPath = "/user/settings";
      const waitForToggle = (checked: boolean): Promise<void> =>
        toggle
          .and(page.locator(`[aria-checked="${checked}"]:enabled`))
          .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });

      const screenshotDir = process.env["E2E_CONSENT_SCREENSHOTS"];
      if (screenshotDir) {
        await mkdir(screenshotDir, { recursive: true });
      }
      for (const { width, height, theme } of [
        { width: 1440, height: 900, theme: "light" },
        { width: 390, height: 844, theme: "dark" },
      ] as const) {
        await page.setViewportSize({ width, height });
        await fixture.gotoReady(chatPath, () =>
          page.locator("[data-hydrated]").first().waitFor({
            state: "attached",
            timeout: E2E_HYDRATION_TIMEOUT_MS,
          }),
        );
        if (screenshotDir) {
          await page.screenshot({path: `${screenshotDir}/chat-${role}-${theme}.png` });
        }
        if (!(await accountDock.isVisible())) {
          await sidebar.click();
        }
        await accountDock.click();
        await settings.click();
        await page.waitForURL(new RegExp(settingsPath));
        await waitForToggle(false);
        await page.getByRole("button", { name: meT(`widget.appearance.${theme}`), exact: true }).click();
        await page.locator(`html.${theme}`).waitFor({ state: "attached" });
        await toggle.click();
        await dialog.waitFor();
        await page.getByTestId("uncensored-consent-pick-another").click();
        await dialog.waitFor({ state: "hidden" });
        await waitForToggle(false);

        await toggle.click();
        const agreed = await fixture.capture(definition.POST, () =>
          page.getByTestId("uncensored-consent-agree").click(),
        );
        expect(agreed.response).toMatchObject({ success: true, data: { consented: true } });
        await waitForToggle(true);
        await page.reload();
        await waitForToggle(true);
        if (screenshotDir) {
          await toggle.scrollIntoViewIfNeeded();
          await page.screenshot({path: `${screenshotDir}/settings-${role}-${theme}-on.png` });
        }

        const withdrawn = await fixture.capture(definition.DELETE, () => toggle.click());
        expect(withdrawn.response).toMatchObject({ success: true, data: { consented: false } });
        await page.reload();
        await waitForToggle(false);
        if (screenshotDir) {
          await toggle.scrollIntoViewIfNeeded();
          await page.screenshot({path: `${screenshotDir}/settings-${role}-${theme}-off.png` });
        }
      }
    }, E2E_TEST_TIMEOUT_MS * 2);
  }
});
