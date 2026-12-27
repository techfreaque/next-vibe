import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import {
  authAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { workspaceCompanyCookieName } from "@/companies/_shared/workspace-company";

import { createE2ECreditUser } from "../agent/ai-stream/testing/e2e-credit-user";
import { db } from "../database";
import { UserPermissionRole, UserRole } from "../identity/roles/enum";
import { userRoles } from "../identity/user/db";
import remoteConnections from "../remote-connection/list/definition";
import { scopedTranslation as widgetsTranslation } from "../unified-ui/hooks/i18n";
import { scopedTranslation as controlPanelTranslation } from "../unified-ui/templates/control-panel/i18n";
import helpEndpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as paletteTranslation } from "./palette/i18n";
import { scopedTranslation as shellTranslation } from "./shell/i18n";
import { waitForToolsShell } from "./shell/test-helpers";

const endpoint = helpEndpoints.GET;
const TOOLS_PAGE = "/tools";
const { t } = scopedTranslation.scopedT(E2E_LOCALE);
const { t: shellT } = shellTranslation.scopedT(E2E_LOCALE);
const { t: paletteT } = paletteTranslation.scopedT(E2E_LOCALE);
const { t: widgetsT } = widgetsTranslation.scopedT(E2E_LOCALE);
const { t: controlPanelT } = controlPanelTranslation.scopedT(E2E_LOCALE);

/** The search box, once React owns it (SSR markup is wiped by hydration). */
function searchBox(page: Page): Locator {
  return page
    .locator(
      `[data-hydrated] input[placeholder="${t("taskHome.searchPlaceholder")}"]`,
    )
    .first();
}

/** Ready once the search box is interactive. */
function searchReady(page: Page): () => Promise<void> {
  return async (): Promise<void> => {
    await waitForToolsShell(page);
    await searchBox(page).waitFor({ state: "visible" });
  };
}

describe("E2E: /tools tool browser", () => {
  const e2e = useE2E("help-tool");

  e2e.it(
    "searching filters the list server-side to matching tools",
    async (fixtures) => {
      const { gotoReady, page, capture } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      await gotoReady(`${TOOLS_PAGE}?catalog=all&sf=web`, searchReady(page));

      const call = await capture(endpoint, async () => {
        await searchBox(page).fill("search");
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      expect(call.requestBody).toMatchObject({ query: "search" });

      const tools = call.response.data.tools;
      expect(tools.length).toBeGreaterThan(0);
      expect(tools.some((tool) => tool.name.includes("search"))).toBe(true);
    },
  );

  e2e.it(
    "a paginated search URL fetches and renders exactly that page",
    async (fixtures) => {
      const { gotoReady, page, capture } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const pageSize = 3;
      await gotoReady(
        `${TOOLS_PAGE}?catalog=all&q=s&ps=${pageSize}&p=2`,
        searchReady(page),
      );
      // The matching page may be seeded by SSR. A manual refresh must keep the same filters.
      const call = await capture(endpoint, async () => {
        await page
          .getByRole("button", { name: t("catalog.searchAction"), exact: true })
          .first()
          .click();
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      expect(call.requestBody).toMatchObject({
        statsFilter: "web",
        query: "s",
        page: "2",
        pageSize: String(pageSize),
      });
      const tools = call.response.data.tools;
      expect(tools).toHaveLength(pageSize);
      expect(call.response.data.matchedCount).toBeGreaterThan(pageSize * 2);

      await page
        .getByText(
          t("admin.resultsFor", {
            query: "s",
            count: call.response.data.matchedCount,
          }),
          {
            exact: true,
          },
        )
        .waitFor({ state: "visible" });
      expect(await searchBox(page).inputValue()).toBe("s");
    },
  );

  e2e.it(
    "the legacy pinned view paginates for an authenticated operator",
    async (fixtures) => {
      const { gotoReady, page, capture } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const pageSize = 2;
      await gotoReady(
        `${TOOLS_PAGE}?sf=webPinned&q=s&ps=${pageSize}`,
        searchReady(page),
      );
      const call = await capture(endpoint, async () => {
        await page
          .getByRole("button", { name: t("catalog.searchAction"), exact: true })
          .first()
          .click();
      });
      expect(call.response.success, JSON.stringify(call.response)).toBe(true);
      if (!call.response.success) {
        return;
      }
      expect(call.requestBody).toMatchObject({
        query: "s",
        pageSize: String(pageSize),
      });
      const { tools, matchedCount } = call.response.data;
      expect(matchedCount).toBeGreaterThan(0);
      expect(tools).toHaveLength(Math.min(pageSize, matchedCount));

      await page
        .getByText(
          matchedCount === 1
            ? t("admin.resultsForOne", { query: "s" })
            : t("admin.resultsFor", { query: "s", count: matchedCount }),
          {
            exact: true,
          },
        )
        .waitFor({ state: "visible" });
      expect(
        await page.getByText(t("aiTools.modal.searchNoResults")).count(),
      ).toBe(0);
    },
  );

  e2e.it(
    "opens the legacy profit and loss URL with its authorized company and dates",
    async (fixtures) => {
      const { page, context, baseUrl, gotoReady } = fixtures;
      const company = await prepareAtlasCompany(fixtures, "Shell report books");
      await context.addCookies([
        {
          name: workspaceCompanyCookieName(company.userId),
          value: company.companyId,
          url: baseUrl,
        },
      ]);

      const [report] = await Promise.all([
        page.waitForResponse((response) => {
          const url = new URL(response.url());
          return (
            url.pathname.endsWith("/chart-of-accounts/reports/profit-loss") &&
            readFields(response.request()).get("companyId") ===
              company.companyId &&
            readFields(response.request()).get("from") === "2026-01-01" &&
            readFields(response.request()).get("to") === "2026-11-30"
          );
        }),
        gotoReady(
          "/tools/coa-profit-loss?from=2026-01-01&arg.to=2026-11-30&shell=library",
          () => page.locator("#admin-tool-coa-profit-loss").waitFor(),
        ),
      ]);
      expect(report.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe(
        `/${E2E_LOCALE}/tools/coa-profit-loss`,
      );
      expect(await page.locator("#platform-admin-navigation").count()).toBe(0);

      const trialBalance = page.locator("#admin-tool-coa-trial-balance");
      await gotoReady(
        "/tools/coa-trial-balance?arg.from=2026-02-01&arg.to=2026-10-31",
        () => trialBalance.waitFor(),
      );
      await waitForToolsShell(page);
      await page.keyboard.press("Control+k");
      const palette = page.getByRole("dialog");
      const search = palette.getByRole("textbox");
      const query = "coa-profit-loss";
      await search.fill(query);
      // Result ids carry the route, so the row is found whatever label the
      // catalog gives the report.
      await palette
        .locator(`[id$="-${encodeURIComponent(`tool:${query}`)}"]`)
        .first()
        .press("Enter");
      await page.waitForURL(
        (url) =>
          url.pathname.endsWith("/tools/coa-profit-loss") &&
          url.searchParams.get("arg.companyId") === company.companyId &&
          !url.searchParams.has("palette"),
      );
      await palette.waitFor({ state: "hidden" });
      await page.goBack();
      await search.waitFor();
      await trialBalance.waitFor();
      expect(await page.locator("#admin-tool-coa-profit-loss").count()).toBe(0);
      expect(new URL(page.url()).searchParams.get("arg.from")).toBe(
        "2026-02-01",
      );
      expect(await search.inputValue()).toBe(query);
      expect(
        await search.evaluate(
          (input) => input === input.ownerDocument.activeElement,
        ),
      ).toBe(true);
      await page.goForward();
      const reportPage = page.locator("#admin-tool-coa-profit-loss");
      await reportPage.waitFor();
      await palette.waitFor({ state: "hidden" });
      await page
        .getByRole("button", {
          name: paletteT("backToSearch"),
          exact: true,
        })
        .click();
      await search.waitFor();
      expect(await search.inputValue()).toBe(query);
    },
  );

  e2e.it(
    "lets a partner browse to its company report by keyboard and denies platform tools",
    async (fixtures) => {
      const { page, cleanup, gotoReady, capture } = fixtures;
      const partner = await createE2ECreditUser("shell-partner", 0);
      cleanup(partner.remove);
      await db
        .insert(userRoles)
        .values({ userId: partner.user.id, role: UserRole.PARTNER_ADMIN });
      const company = await prepareAtlasCompany(
        fixtures,
        "Shell partner books",
        {
          ...partner.user,
          roles: [...partner.user.roles, UserPermissionRole.PARTNER_ADMIN],
        },
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await gotoReady(TOOLS_PAGE, () =>
        page
          .locator("[data-tools-launcher] [data-tools-app]")
          .first()
          .waitFor(),
      );
      // A retired Library job link opens the app that owns the job's tools.
      await gotoReady(`${TOOLS_PAGE}?shell=library&job=close-month`, () =>
        waitForToolsShell(page),
      );
      await page.waitForURL(
        (url) =>
          /\/tools\/.+/.test(url.pathname) &&
          !url.searchParams.has("job") &&
          !url.searchParams.has("shell"),
      );
      const appHome = new URL(page.url()).pathname;
      const [menuPrefix = "", menuSuffix = ""] = String(
        shellT("appMenu", { app: "|" }),
      )
        .split("|")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      const appMenuName = new RegExp(`^${menuPrefix}.+${menuSuffix}$`);
      await page
        .getByRole("button", { name: appMenuName })
        .filter({ visible: true })
        .press("Enter");
      const report = page
        .getByRole("menuitem")
        .filter({ has: page.locator('[data-tools-route="coa-profit-loss"]') });
      await report.press("Enter");
      await page.waitForURL(
        (url) =>
          url.pathname.endsWith("/tools/coa-profit-loss") &&
          url.searchParams.get("arg.companyId") === company.companyId,
      );
      const trail = page.getByRole("navigation", {
        name: controlPanelT("breadcrumbs"),
        exact: true,
      });
      await trail.locator('[aria-current="page"]').waitFor();
      await page.goBack();
      await page.waitForURL((url) => url.pathname === appHome);
      expect(new URL(page.url()).searchParams.has("job")).toBe(false);
      await page.goBack();
      await page.waitForURL((url) => url.pathname.endsWith(TOOLS_PAGE));
      await page
        .locator("[data-tools-launcher] [data-tools-app]")
        .first()
        .waitFor();
      expect(new URL(page.url()).searchParams.has("job")).toBe(false);
      for (const route of [
        "grant-credits",
        "payment-processor",
        "campaign-stats",
        "error-logs",
      ]) {
        await gotoReady(`${TOOLS_PAGE}/${route}`, () =>
          page
            .getByText(widgetsT("widgets.toolUnavailable.unknownTitle"), {
              exact: true,
            })
            .waitFor(),
        );
        expect(await page.locator('[id^="admin-tool-"]').count()).toBe(0);
      }

      const connections = await capture(remoteConnections.GET, () =>
        gotoReady(`${TOOLS_PAGE}/remote-connections`, () =>
          page.locator("#admin-tool-remote-connections").waitFor(),
        ),
      );
      expect(connections.status).toBe(200);
      expect(connections.response).toMatchObject({
        success: true,
        data: {
          connections: [],
          fleet: null,
          hasInferenceProvider: false,
          syncEnabled: null,
        },
      });
    },
    120_000,
  );

  e2e.it(
    "uses the phone workspace chrome for a real customer and hides company tools",
    async (fixtures) => {
      const { page, cleanup, gotoReady } = fixtures;
      const customer = await createE2ECreditUser("r-shell-customer", 0);
      cleanup(customer.remove);
      expect(customer.user.roles).toContain(UserPermissionRole.CUSTOMER);
      expect(customer.user.roles).not.toContain(UserPermissionRole.ADMIN);
      await authAtlas(fixtures, customer.user);
      await page.setViewportSize({ width: 390, height: 844 });
      await gotoReady(TOOLS_PAGE, () => waitForToolsShell(page));

      const toolbar = page
        .locator('#admin-tools-toolbar[data-admin-ready="true"]')
        .filter({ visible: true });
      expect(await toolbar.count()).toBe(1);
      const nav = toolbar.getByRole("navigation", {
        name: shellT("navigation"),
        exact: true,
      });
      // Home is the app launcher: launcher, search and account, no tab bar.
      expect(
        await nav
          .getByRole("button")
          .filter({ visible: true })
          .evaluateAll((buttons) =>
            buttons.map((button) => button.getAttribute("aria-label")),
          ),
      ).toEqual([shellT("apps"), shellT("search"), shellT("you")]);
      const launcherButton = nav.getByRole("button", {
        name: shellT("apps"),
        exact: true,
      });
      expect(await launcherButton.getAttribute("aria-current")).toBe("page");
      const tiles = page.locator("[data-tools-launcher] [data-tools-app]");
      await tiles.first().waitFor();
      // Permissions decide the tiles: no company bookkeeping for a customer.
      for (const app of ["accounting", "companies", "finance"]) {
        expect(
          await page.locator(`[data-tools-app="${app}"]`).count(),
          app,
        ).toBe(0);
      }
      const search = toolbar.getByRole("button", {
        name: shellT("search"),
        exact: true,
      });
      const searchButtonBox = await search.boundingBox();
      expect(searchButtonBox?.y).toBeLessThan(60);
      await search.click();
      const palette = page.getByRole("dialog");
      const paletteInput = palette.getByRole("textbox");
      await paletteInput.fill("user-me");
      const currentResult = palette.locator('button[aria-current="true"]');
      await currentResult.filter({ hasText: /profile/iu }).waitFor();
      await paletteInput.press("Enter");
      await page.waitForURL((url) => url.pathname.endsWith("/tools/user-me"));
      await page.locator("#admin-tool-user-me").waitFor();
      await page.goBack();
      await paletteInput.waitFor();
      expect(await paletteInput.inputValue()).toBe("user-me");
      await page.keyboard.press("Escape");
      await page
        .getByRole("button", { name: shellT("you"), exact: true })
        .click();
      await page
        .getByRole("menuitem", { name: shellT("account"), exact: true })
        .waitFor();
      expect(
        await page.getByText(shellT("company"), { exact: true }).count(),
      ).toBe(0);
      expect(
        await page
          .getByRole("menuitem", { name: shellT("sessionPreview") })
          .count(),
      ).toBe(0);
      await page.keyboard.press("Escape");

      // A tile opens its app; the top bar then names the app and, on a
      // phone, folds its menus into one menu button.
      const firstApp = tiles.first();
      const appLabel = (await firstApp.innerText()).trim();
      await firstApp.click();
      await page.waitForURL((url) => /\/tools\/[^/]+/u.test(url.pathname));
      await page.locator('[id^="admin-tool-"]').first().waitFor();
      await nav.getByRole("button", { name: appLabel, exact: true }).waitFor();
      const appMenu = nav.getByRole("button", {
        name: shellT("appMenu", { app: appLabel }),
        exact: true,
      });
      if ((await appMenu.count()) > 0) {
        await appMenu.click();
        await page.getByRole("menuitem").first().waitFor();
        await page.keyboard.press("Escape");
      }
      await launcherButton.click();
      await tiles.first().waitFor();
      expect(await launcherButton.getAttribute("aria-current")).toBe("page");
      await gotoReady("/tools/coa-profit-loss", () =>
        page
          .getByText(widgetsT("widgets.toolUnavailable.unknownTitle"), {
            exact: true,
          })
          .waitFor(),
      );
      expect(await page.locator('[id^="admin-tool-"]').count()).toBe(0);
    },
  );

  e2e.it(
    "gives a signed-out user the same generic state at real and missing tool URLs",
    async ({ context, page, gotoReady }) => {
      await context.clearCookies();
      const title = page.getByText(
        widgetsT("widgets.toolUnavailable.unknownTitle"),
        {
          exact: true,
        },
      );
      const message = page.getByText(
        widgetsT("widgets.toolUnavailable.unknownMessage"),
        {
          exact: true,
        },
      );

      for (const route of [
        "/tools/coa-profit-loss",
        "/tools/nonexistent-shell-fixture",
      ]) {
        await gotoReady(route, () => title.waitFor());
        await message.waitFor();
        expect(await page.locator("#admin-tools-toolbar").count()).toBe(0);
        expect(await page.locator('[id^="admin-tool-"]').count()).toBe(0);
      }
      // A tool open to guests that has a public page opens that page.
      await gotoReady("/tools/models", () =>
        page.waitForURL((url) => url.pathname.endsWith("/models")),
      );
      expect(await title.count()).toBe(0);
    },
  );
});
