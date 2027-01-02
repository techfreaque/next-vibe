import { mkdir } from "node:fs/promises";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import type { E2ESubmitSent } from "next-vibe/tooling/testing/e2e/endpoint-form";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import leadsImport from "@/leads/import/definition";
import { USER_ME_ALIAS } from "@/user/private/me/constants";

import { scopedTranslation as streamTranslation } from "../agent/ai-stream/stream/i18n";
import { createE2ECreditUser } from "../agent/ai-stream/testing/e2e-credit-user";
import settings from "../agent/chat/settings/definition";
import { scopedTranslation as consentTranslation } from "../agent/models/uncensored-consent/i18n";
import { chatFavorites } from "../agent/skills/favorites/db";
import { UserPermissionRole } from "../identity/roles/enum";
import { scopedTranslation as widgetTranslation } from "../unified-ui/hooks/i18n";
import { scopedTranslation as controlPanelTranslation } from "../unified-ui/templates/control-panel/i18n";
import helpEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as shellTranslation } from "./shell/i18n";
import { toolsShellNavigation, waitForToolsShell } from "./shell/test-helpers";

const { t } = scopedTranslation.scopedT(E2E_LOCALE);
const { t: shellT } = shellTranslation.scopedT(E2E_LOCALE);
const { t: controlPanelT } = controlPanelTranslation.scopedT(E2E_LOCALE);
const root = "/tools";
const smokeDirectory = "scratchpad/codex/unified-nav";

function adminNav(page: Page): Locator {
  return toolsShellNavigation(page, E2E_LOCALE);
}

function launcherTiles(page: Page): Locator {
  return page.locator("[data-tools-launcher] [data-tools-app]");
}

function toolBreadcrumbs(page: Page): Locator {
  return page.getByRole("navigation", {
    name: controlPanelT("breadcrumbs"),
    exact: true,
  });
}

function catalogSearch(page: Page): Locator {
  return page
    .getByRole("textbox", {
      name: String(t("catalog.searchLabel")),
      exact: true,
    })
    .filter({ visible: true })
    .last();
}

function catalogSearchReady(page: Page): () => Promise<void> {
  return async (): Promise<void> => {
    await waitForToolsShell(page);
    await catalogSearch(page).waitFor();
  };
}

async function searchWorkspace(
  fixtures: E2EFixtures,
  term: string,
): Promise<E2ESubmitSent<typeof helpEndpoints.GET>> {
  const { page, capture } = fixtures;
  await waitForToolsShell(page);
  // The answer to the search before must not be taken for this one's.
  await page.waitForLoadState("networkidle");
  let result = await capture(helpEndpoints.GET, () =>
    catalogSearch(page).fill(term),
  );
  const retry = page
    .getByRole("button", { name: t("catalog.retry"), exact: true })
    .filter({ visible: true })
    .last();
  for (let attempt = 0; result.status === 503 && attempt < 2; attempt++) {
    await retry.waitFor();
    await Bun.sleep(5000);
    result = await capture(helpEndpoints.GET, () => retry.click());
  }
  return result;
}

describe("E2E: whole-platform administration", () => {
  const e2e = useE2E("admin-platform");

  e2e.it(
    "opens a permitted area, searches real catalog metadata and preserves advanced tool browsing",
    async (fixtures) => {
      const { gotoReady, page } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const nav = adminNav(page);
      await gotoReady(root, () => waitForToolsShell(page));
      await nav.waitFor();
      expect(
        await nav
          .getByRole("link", { name: shellT("apps"), exact: true })
          .getAttribute("aria-current"),
      ).toBe("page");
      await launcherTiles(page).first().waitFor();

      // Retired Library links land on a real page and leave no dead URL.
      await gotoReady(`${root}?shell=library`, () =>
        launcherTiles(page).first().waitFor(),
      );
      await page.waitForURL(
        (url) => url.pathname.endsWith(root) && !url.searchParams.has("shell"),
      );
      const accountingRoute = await page
        .locator('[data-tools-launcher] [data-tools-app="accounting"]')
        .getAttribute("data-tools-route");
      expect(accountingRoute).toBeTruthy();
      await gotoReady(`${root}?job=close-month`, () => waitForToolsShell(page));
      await page.waitForURL(
        (url) =>
          url.pathname.endsWith(`${root}/${accountingRoute}`) &&
          !url.searchParams.has("job"),
      );
      await page.goBack();
      await page.waitForURL(
        (url) => url.pathname.endsWith(root) && !url.searchParams.has("job"),
      );
      await launcherTiles(page).first().waitFor();
      await gotoReady(
        `${root}?shell=library&job=close-month&jobView=coa-trial-balance`,
        () => page.locator("#admin-tool-coa-trial-balance").waitFor(),
      );
      expect(new URL(page.url()).pathname).toBe(
        `/${E2E_LOCALE}${root}/coa-trial-balance`,
      );
      expect(new URL(page.url()).searchParams.has("jobView")).toBe(false);
      await gotoReady(`${root}?cat=accounting`, catalogSearchReady(page));

      const filtered = await searchWorkspace(fixtures, "trial balance");
      expect(filtered.response.success).toBe(true);
      expect(filtered.requestBody).toMatchObject({
        query: "trial balance",
        statsFilter: "web",
      });
      await page.waitForURL(
        (url) =>
          url.searchParams.get("q") === "trial balance" &&
          !url.searchParams.has("cat"),
      );
      if (filtered.response.success) {
        expect(
          filtered.response.data.tools.some(
            ({ name }) => name === "coa-trial-balance",
          ),
        ).toBe(true);
        expect(
          filtered.response.data.adminCatalogDestinations?.["coa-trial-balance"]
            ?.category,
        ).toBe("accounting");
      }

      const invoiceResults = await searchWorkspace(fixtures, "invoice");
      expect(
        invoiceResults.response.success &&
          invoiceResults.response.data.tools[0]?.name,
      ).toBe("payment-invoice-list");
      const emptySearch = "fixture-unmatched-tulip-directory";
      const noMatches = await searchWorkspace(fixtures, emptySearch);
      expect(noMatches.response.success).toBe(true);
      await page
        .getByText(String(t("catalog.noMatches", { query: emptySearch })), {
          exact: true,
        })
        .waitFor();
      await gotoReady(`${root}?catalog=all&sf=all`, catalogSearchReady(page));
      await page.waitForURL((url) => url.searchParams.get("catalog") === "all");
      expect(new URL(page.url()).searchParams.has("q")).toBe(false);
      await nav
        .getByRole("link", { name: shellT("apps"), exact: true })
        .click();
      await page.waitForURL((url) => url.pathname.endsWith("/tools"));
      await launcherTiles(page).first().waitFor();
      await nav.waitFor();
    },
  );

  e2e.it(
    "walks the dark desktop launcher and an app, phone You menu and chat picker",
    async (fixtures) => {
      const { capture, cleanup, gotoReady, page } = fixtures;
      const admin = await resolveTestAdminUser();
      await authAtlas(fixtures, admin);
      // Without a favorite the model selector shows its first-run setup instead.
      const favoriteSlug = `e2e-admin-platform-${Date.now()}`;
      cleanup(async () => {
        await db
          .delete(chatFavorites)
          .where(eq(chatFavorites.slug, favoriteSlug));
      });
      await db.insert(chatFavorites).values({
        userId: admin.id,
        slug: favoriteSlug,
        skillId: "coder",
        position: 0,
      });
      await mkdir(smokeDirectory, { recursive: true });
      await page.emulateMedia({ colorScheme: "dark" });
      await page.addInitScript(() => {
        // oxlint-disable-next-line restricted/no-browser-globals -- browser screenshot setup
        localStorage.setItem("theme_v2", "dark");
      });
      await page.setViewportSize({ width: 1440, height: 900 });
      await gotoReady(root, () => waitForToolsShell(page));
      await adminNav(page).waitFor();
      await page.locator("html.dark").waitFor({ state: "attached" });
      await launcherTiles(page).first().waitFor();
      await page.screenshot({
        path: `${smokeDirectory}/desktop-dark.png`,
        animations: "disabled",
      });

      await page
        .locator('[data-tools-launcher] [data-tools-app="accounting"]')
        .click();
      await page.waitForURL((url) => /\/tools\/.+/.test(url.pathname));
      await page.locator('[id^="admin-tool-"]').first().waitFor();
      await page.screenshot({
        path: `${smokeDirectory}/category-desktop-dark.png`,
        animations: "disabled",
      });
      await page.goBack();
      await launcherTiles(page).first().waitFor();

      await page.setViewportSize({ width: 390, height: 844 });
      await waitForToolsShell(page);
      await gotoReady(`${root}?shell=you`, () =>
        page
          .getByRole("heading", { name: shellT("youDestination"), exact: true })
          .waitFor(),
      );
      await page
        .getByRole("button", { name: shellT("you"), exact: true })
        .click();
      const you = page.getByRole("menuitem", {
        name: shellT("account"),
        exact: true,
      });
      await you.waitFor();
      await page.screenshot({
        path: `${smokeDirectory}/phone-dark.png`,
        animations: "disabled",
      });
      await page.keyboard.press("Escape");
      await you.waitFor({ state: "hidden" });
      expect(
        await page
          .locator("body")
          .evaluate((body) => body.scrollWidth <= body.clientWidth + 1),
      ).toBe(true);

      await page.setViewportSize({ width: 1440, height: 900 });
      const { t: streamT } = streamTranslation.scopedT(E2E_LOCALE);
      const composerToolButton = page
        .locator(`[title="${streamT("toolsButton.title")}"]`)
        .filter({ visible: true })
        .first();
      // The shared account may be asked for its age; close that, never answer it.
      const { t: consentT } = consentTranslation.scopedT(E2E_LOCALE);
      await page.addLocatorHandler(
        page.getByRole("heading", { name: consentT("dialog.title") }),
        () => page.keyboard.press("Escape"),
      );
      await gotoReady("/threads/private", () => composerToolButton.waitFor());
      await composerToolButton.getByText(/^\d+$/).waitFor();
      const pickerRead = await capture(helpEndpoints.GET, () =>
        composerToolButton.click(),
      );
      expect(pickerRead.response.success).toBe(true);
      expect(pickerRead.requestBody).toMatchObject({
        statsFilter: "chatPinned",
        chatRootFolderId: "private",
      });
      const picker = page
        .getByRole("dialog")
        .filter({ has: page.locator("#chat-tool-navigation") });
      await picker.waitFor();
      expect(await picker.locator("#admin-tools-toolbar").count()).toBe(0);
      expect(await picker.locator('a[href$="/tools"]').count()).toBe(0);
      await picker
        .getByRole("button", { name: t("catalog.allTools"), exact: true })
        .click();
      await picker
        .getByRole("heading", { name: t("catalog.allTools"), exact: true })
        .waitFor();
      await picker
        .getByRole("textbox", { name: t("catalog.searchLabel"), exact: true })
        .fill("web-search");
      await picker
        .getByRole("heading", { name: t("admin.results"), exact: true })
        .waitFor();
      await picker
        .getByRole("button", { name: t("catalog.toolOptions"), exact: true })
        .first()
        .waitFor();
      await page.screenshot({
        path: `${smokeDirectory}/chat-picker-dark.png`,
        animations: "disabled",
      });
      await page.keyboard.press("Escape");
      await picker.waitFor({ state: "hidden" });

      // The model selector embeds the Favorites endpoint independently of the composer picker.
      const modelSelector = page
        .locator('[data-tour="model-selector"]')
        .filter({ visible: true })
        .first();
      await modelSelector.click();
      await page
        .locator("[data-favorite-row]")
        .filter({ visible: true })
        .first()
        .waitFor();
      expect(await page.locator("#chat-tool-navigation").count()).toBe(0);
      await page.keyboard.press("Escape");
      await gotoReady("/skill/devils-advocate", () =>
        page.getByRole("heading", { level: 1 }).first().waitFor(),
      );
      expect(await page.locator("#chat-tool-navigation").count()).toBe(0);
    },
  );

  e2e.it(
    "restores a secondary tool alias and keeps its authorized breadcrumb",
    async (fixtures) => {
      const { gotoReady, page } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const display = page.locator("#admin-tool-leads-import");
      await gotoReady(`${root}/import-leads`, () => display.waitFor());
      const { POST } = leadsImport;
      const leadT = POST.scopedTranslation.scopedT(E2E_LOCALE).t;
      const current = toolBreadcrumbs(page).locator('[aria-current="page"]');
      await current.waitFor();
      expect(await current.innerText()).toBe(
        leadT(POST.titleShort ?? POST.title),
      );
    },
  );

  e2e.it(
    "hides and restores a tool without invalidating its URL or favorite pin",
    async (fixtures) => {
      const { capture, cleanup, gotoReady, page } = fixtures;
      const viewer = await createE2ECreditUser("unified-tool-navigation", 0);
      cleanup(viewer.remove);
      await authAtlas(fixtures, viewer.user);
      await page.setViewportSize({ width: 1440, height: 900 });
      const toolRoute = USER_ME_ALIAS;
      const searchTerm = USER_ME_ALIAS;
      await gotoReady(`${root}?catalog=all&sf=web`, catalogSearchReady(page));
      const matched = await searchWorkspace(fixtures, searchTerm);
      expect(matched.response.success).toBe(true);
      const profile =
        matched.response.success &&
        matched.response.data.tools.find(({ name }) => name === searchTerm);
      expect(profile).toBeTruthy();
      if (!profile) {
        return;
      }
      const toolTitle = profile.titleShort ?? profile.title;
      const tool = page
        .locator("#admin-catalog")
        .getByRole("button", { name: toolTitle })
        .first();
      await tool.waitFor();
      const options = tool
        .locator("..")
        .getByRole("button", { name: t("catalog.toolOptions") });
      await options.click();
      await page
        .getByRole("menuitem", {
          name: t("catalog.unfavoriteTool"),
          exact: true,
        })
        .waitFor();
      const hidden = await capture(settings.POST, () =>
        page
          .getByRole("menuitem", { name: t("catalog.hideTool"), exact: true })
          .click(),
      );
      expect(hidden.response.success).toBe(true);
      await tool.waitFor({ state: "hidden" });

      await gotoReady(`${root}/${toolRoute}`, () =>
        page.locator(`[id="admin-tool-${toolRoute}"]`).waitFor(),
      );
      expect(
        await page
          .getByRole("button", { name: shellT("unpin"), exact: true })
          .count(),
      ).toBe(0);
      await gotoReady(
        `${root}?catalog=all&sf=hidden`,
        catalogSearchReady(page),
      );
      const restore = page.getByRole("button", {
        name: t("catalog.restoreTool"),
        exact: true,
      });
      await restore.waitFor();
      const restored = await capture(settings.POST, () => restore.click());
      expect(restored.response.success).toBe(true);
      await restore.waitFor({ state: "hidden" });
      await gotoReady(`${root}?catalog=all&sf=web`, catalogSearchReady(page));
      await searchWorkspace(fixtures, searchTerm);
      await tool.waitFor();
      await options.click();
      await page
        .getByRole("menuitem", {
          name: t("catalog.unfavoriteTool"),
          exact: true,
        })
        .waitFor();
    },
  );

  e2e.it(
    "persists a tool pin in the favorites list",
    async (fixtures) => {
      const { capture, cleanup, gotoReady, page } = fixtures;
      const viewer = await createE2ECreditUser("shell-pin", 0);
      cleanup(viewer.remove);
      await authAtlas(fixtures, viewer.user);
      const toolRoute = USER_ME_ALIAS;
      const openProfile = (): Promise<void> =>
        gotoReady(`${root}/${toolRoute}`, () =>
          page.locator(`[id="admin-tool-${toolRoute}"]`).waitFor(),
        );
      const catalog = page.locator("#admin-catalog");
      // The favorites list, once its first row has rendered.
      const goToFavorites = (): Promise<void> =>
        gotoReady(`${root}?catalog=all&sf=webPinned`, async () => {
          await catalogSearchReady(page)();
          await catalog.getByRole("button").first().waitFor();
        });
      // The pin is this page's only action, so the header shows it as a button.
      const unpin = page.getByRole("button", {
        name: shellT("unpin"),
        exact: true,
      });
      const pin = page.getByRole("button", {
        name: shellT("pin"),
        exact: true,
      });
      const trail = toolBreadcrumbs(page);
      await openProfile();
      const current = trail.locator('[aria-current="page"]');
      await current.waitFor();
      const toolTitle = await current.innerText();
      // A row's name also holds its description.
      const favorite = catalog
        .getByRole("button")
        .filter({ has: page.getByText(toolTitle, { exact: true }) });
      const unpinned = await capture(settings.POST, () => unpin.click());
      expect(unpinned.response.success).toBe(true);
      const unpinnedInput = settings.POST.requestSchema.safeParse(
        unpinned.requestBody,
      );
      expect(
        unpinnedInput.success && unpinnedInput.data.toolPreference,
      ).toEqual({
        key: "webPins",
        toolId: toolRoute,
        value: false,
      });
      await pin.waitFor();
      await goToFavorites();
      expect(await favorite.count()).toBe(0);
      await openProfile();
      const pinned = await capture(settings.POST, () => pin.click());
      expect(pinned.response.success).toBe(true);
      const pinnedInput = settings.POST.requestSchema.safeParse(
        pinned.requestBody,
      );
      expect(pinnedInput.success && pinnedInput.data.toolPreference).toEqual({
        key: "webPins",
        toolId: toolRoute,
        value: true,
      });
      await unpin.waitFor();
      await goToFavorites();
      await favorite.first().waitFor();
    },
    90_000,
  );

  e2e.it("rejects orphan and role-denied deep links", async (fixtures) => {
    const { gotoReady, page } = fixtures;
    await authAtlas(fixtures, await resolveTestAdminUser());
    const { t: widgetT } = widgetTranslation.scopedT(E2E_LOCALE);
    const unavailable = page
      .getByText(widgetT("widgets.toolUnavailable.unknownTitle"), {
        exact: true,
      })
      .last();
    await gotoReady(`${root}/admin-catalog-orphan-fixture`, () =>
      unavailable.waitFor(),
    );
    expect(await page.locator('[id^="admin-tool-"]').count()).toBe(0);

    await page
      .getByText(widgetT("widgets.toolUnavailable.unknownMessage"), {
        exact: true,
      })
      .waitFor();
    expect(
      await adminNav(page)
        .getByRole("link", { name: shellT("apps"), exact: true })
        .getAttribute("aria-current"),
    ).not.toBe("page");
    await page
      .locator("main")
      .getByRole("button", { name: shellT("backToTools"), exact: true })
      .click();
    await page.waitForURL((url) => url.pathname.endsWith("/tools"));
    await launcherTiles(page).first().waitFor();

    const preview = new URLSearchParams({
      view: UserPermissionRole.CUSTOMER,
    });
    await gotoReady(`${root}/accounting-dashboard?${preview.toString()}`, () =>
      unavailable.waitFor(),
    );
    await adminNav(page).waitFor();
    await page
      .getByText(
        t("catalog.rolePreview", {
          role: t("get.fields.viewAsRole.options.customer"),
        }),
        { exact: true },
      )
      .waitFor();
    expect(await page.locator("#admin-tool-accounting-dashboard").count()).toBe(
      0,
    );
  });
});
