import { mkdir } from "node:fs/promises";

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { ChannelType } from "@/leads/growth/enum";
import { scopedTranslation as growthTranslation } from "@/leads/growth/i18n";

import { scopedTranslation as statsTranslation } from "../stats/i18n";
import { scopedTranslation as detailTranslation } from "../view/i18n";
import { waitForAtlasRead } from "./atlas-read-test-helper";
import { UsersAudience } from "./enum";
import { scopedTranslation } from "./i18n";

const viewports = [
  { label: "phone", width: 390, height: 844 },
  { label: "desktop", width: 1440, height: 900 },
];

async function visit(page: Page, url: URL): Promise<void> {
  let response = await page.goto(url.toString(), {
    waitUntil: "domcontentloaded",
  });
  for (let retry = 0; response?.status() === 503 && retry < 3; retry++) {
    await Bun.sleep(5000);
    response = await page.reload({ waitUntil: "domcontentloaded" });
  }
  expect(response?.status()).toBe(200);
}

async function capture(
  page: Page,
  screen: string,
  locale: string,
): Promise<void> {
  for (const { label, width, height } of viewports) {
    await page.setViewportSize({ width, height });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    if (process.env["USERS_DIRECTORY_REVIEW_SHOTS"] === "1") {
      const directory = "scratchpad/erp/shots/v2/usersDirectory";
      await mkdir(directory, { recursive: true });
      const prefix = `${directory}/users-directory-review-${screen}-${locale}-${label}`;
      await page.screenshot({ path: `${prefix}.png`, animations: "disabled" });
      if (screen === "list" && label === "phone") {
        const row = page.locator("[data-resource-list-compact] [data-resource-card]").first();
        await row.scrollIntoViewIfNeeded();
        await page.screenshot({
          path: `${prefix}-row.png`,
          animations: "disabled",
        });
        await row.evaluate((node) => {
          for (
            let parent = node.parentElement;
            parent;
            parent = parent.parentElement
          ) {
            parent.scrollTop = 0;
          }
        });
      }
    }
  }
}

describe("User directory and detail readability", () => {
  const e2e = useE2E("users-directory-review");

  e2e.it(
    "shows localized account information and excludes test accounts from Humans only",
    async (fixtures) => {
      const { page, baseUrl } = fixtures;
      const name = "Taylor Morgan";
      const email = `review-${crypto.randomUUID().slice(0, 8)}@example.com`;
      let userId: string | undefined;
      fixtures.cleanup(async () => {
        if (userId) {
          await deleteTestUser(userId);
        }
      });
      const account = await createTestUser(email, name);
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      userId = account.data.user.id;
      await authAtlas(fixtures, await resolveTestAdminUser());
      await page.emulateMedia({ colorScheme: "dark" });

      for (const locale of ["en-US", "de-DE", "sk-SK"] as const) {
        const { t } = scopedTranslation.scopedT(locale);
        const { t: detailT } = detailTranslation.scopedT(locale);
        const directory = new URL(`/${locale}/tools/users-list`, baseUrl);
        directory.searchParams.set("arg.search", email);
        await page.setViewportSize({ width: 390, height: 844 });
        await visit(page, directory);
        const { t: panelT } = panelTranslation.scopedT(locale);
        const { t: collectionT } = collectionTranslation.scopedT(locale);
        const canvas = page.locator("[data-resource-workspace]").filter({ visible: true });
        const mobileOpen = canvas.getByRole("button", {
          name: panelT("open", { name }),
          exact: true,
        }).filter({ visible: true }).first();
        await waitForAtlasRead(page, locale, mobileOpen);
        await mobileOpen.getByText(email, { exact: true }).waitFor();
        const mobileRow = canvas
          .locator("[data-resource-list-compact] [data-resource-card]")
          .filter({ hasText: email });
        expect(await mobileRow.innerText()).toContain(
          t("widget.creditAmount", { count: "0" }),
        );
        for (const action of ["stats", "refresh", "newUser", "exportMatches"] as const) {
          expect(await page.getByRole("button", { name: t(`widget.actions.${action}`), exact: true }).isVisible()).toBe(true);
        }
        await capture(page, "list", locale);

        const direct = growthTranslation.scopedT(locale).t(ChannelType.DIRECT);
        await page.setViewportSize({ width: 1440, height: 900 });
        const desktop = canvas.locator("[data-resource-list]");
        await desktop.waitFor();
        const source = t("widget.columns.source");
        const sourceHeader = desktop.getByRole("columnheader", { name: source, exact: true });
        if (!(await sourceHeader.isVisible())) {
          await page.getByRole("button", {
            name: panelT("optionalColumns"),
            exact: true,
          }).click();
          await page.getByRole("menuitemcheckbox", { name: source, exact: true }).click();
          await page.keyboard.press("Escape");
        }
        await sourceHeader.waitFor();
        const desktopName = desktop.getByText(name, { exact: true }).first();
        await waitForAtlasRead(page, locale, desktopName);
        // The email search limits the attribution check to the fixture account.
        await desktop.getByRole("cell", { name: direct, exact: true }).waitFor();

        const humans = canvas.getByRole("tab", { name: t(UsersAudience.HUMANS), exact: true });
        await humans.click();
        await waitForAtlasRead(page, locale, canvas.locator('[data-resource-empty="filtered"]'));
        await canvas.getByRole("tab", { name: collectionT("allViews"), exact: true }).click();
        await waitForAtlasRead(page, locale, desktopName);

        if (locale === "en-US") {
          const search = page.getByRole("textbox", { name: panelT("searchLabel"), exact: true });
          await search.fill(name);
          await search.press("Enter");
          await page.waitForURL((url) => url.searchParams.get("arg.search") === name);
          await waitForAtlasRead(page, locale, desktopName);
          const stats = page.getByRole("button", { name: t("widget.actions.stats"), exact: true });
          await stats.click();
          await page.waitForURL(/\/tools\/users-stats(?:\?|$)/);
          await page.goBack();
          await waitForAtlasRead(page, locale, desktopName);
          expect(await search.inputValue()).toBe(name);

          await stats.click();
          await page.waitForURL(/\/tools\/users-stats(?:\?|$)/);
          const { t: statsT } = statsTranslation.scopedT(locale);
          await page.getByRole("button", { name: statsT("widget.openUsers"), exact: true }).click();
          await page.waitForURL(/\/tools\/users-list(?:\?|$)/);
          await canvas.waitFor();
        }

        const detail = new URL(`/${locale}/tools/users-view`, baseUrl);
        detail.searchParams.set("userId", userId);
        await page.setViewportSize({ width: 390, height: 844 });
        await visit(page, detail);
        await page.getByRole("heading", { name, exact: true }).waitFor();
        const walletLabel = page.getByText(detailT("kpi.credits"), {
          exact: true,
        });
        await walletLabel.waitFor();
        expect(
          await walletLabel.evaluate(
            (label) => label.scrollWidth <= label.clientWidth + 1,
          ),
        ).toBe(true);
        const activity = page
          .getByText(detailT("kpi.lastSeen"), { exact: true })
          .locator("../following-sibling::div[1]/span");
        await activity.waitFor();
        expect(
          await activity.evaluate((value) => {
            const lineHeight = Number.parseFloat(
              getComputedStyle(value).lineHeight,
            );
            return value.getBoundingClientRect().height <= lineHeight + 1;
          }),
        ).toBe(true);
        const sections = page.getByRole("combobox", {name:detailT("tabs.section")});
        await sections.waitFor();
        const paidHint = page.getByText(detailT("kpi.paidHint", { count: 0 }), {
          exact: true,
        });
        expect(
          await paidHint.evaluate((node) => {
            const style = getComputedStyle(node);
            return (
              node.getBoundingClientRect().height <=
              Number.parseFloat(style.lineHeight) + 1
            );
          }),
        ).toBe(true);
        await capture(page, "detail", locale);

        await page.setViewportSize({ width: 390, height: 844 });
        await sections.click();
        await page.getByRole("option",{name:detailT("tabs.skills"),exact:true}).click();
        expect(await sections.textContent()).toContain(detailT("tabs.skills"));
        await sections.click();
        await page.getByRole("option",{name:detailT("tabs.overview"),exact:true}).click();
        const back = page.getByRole("button", {
          name: detailT("widget.actions.browse"),
          exact: true,
        });
        await back.waitFor({ state: "visible" });
        expect(await back.locator("svg").count()).toBe(1);
        await back.click();
        await page.waitForURL(`**/${locale}/tools/users-list**`);
      }
    },
  );
});
