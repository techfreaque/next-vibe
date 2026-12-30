import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";

import { eq, max } from "drizzle-orm";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { scopedTranslation as shellTranslation } from "next-vibe/help-tool/shell/i18n";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as controlPanelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { category } from "../category";
import { scopedTranslation as createTranslation } from "../create/i18n";
import { scopedTranslation as importTranslation } from "../import/i18n";
import dashboard from "./definition";
import { leadDashboardFigures } from "./figures";
import { scopedTranslation } from "./i18n";
import { leadsDashboard } from "./layout";

const { t } = scopedTranslation.scopedT(E2E_LOCALE);
const { t: shellT } = shellTranslation.scopedT(E2E_LOCALE);
const categoryLabel = category.label[E2E_LOCALE] ?? category.label["en-US"];
const dashboardPath = "/tools/leads-dashboard";

function dashboardExample(
  example: "default" | "empty",
  locale: Parameters<typeof scopedTranslation.scopedT>[0],
) {
  const { t } = scopedTranslation.scopedT(locale);
  const response = dashboard.GET.responseSchema.parse(
    dashboard.GET.examples.responses?.[example],
  );
  const figures = new Map(
    Object.entries(leadDashboardFigures(response.last7Days, response.recentLeads, t)),
  );
  const headings = new Map([
    ["humanLeads", t("widget.humanLeads")],
    ["signups", t("widget.signups")],
    ["payers", t("widget.payers")],
    ["flaggedNetworks", t("widget.flaggedNetworks")],
    ["acquisitionAttention", t("widget.attention")],
    ["recentIdentifiedLeads", t("widget.recentLeads")],
  ]);
  const view = {
    dashboard: leadsDashboard.dashboard,
    title: t("get.title"),
    companyId: null,
    origin: "default",
    canShare: true,
    period: null,
    range: null,
    actions: [],
    links: [],
    blocks: leadsDashboard.blocks.map((block) => ({
      ...block,
      heading: headings.get(block.source.figure) ?? block.source.figure,
      result: figures.get(block.source.figure) ?? null,
    })),
  };
  return dashboard.GET.responseSchema.parse({ ...response, view });
}

function marketingTile(page: Page) {
  return page
    .locator(`[data-tools-launcher] [data-tools-app="${category.key}"]`)
    .and(page.getByRole("link", { name: categoryLabel, exact: true }));
}

function currentBreadcrumb(page: Page, locale = E2E_LOCALE) {
  const { t: panelT } = controlPanelTranslation.scopedT(locale);
  return page
    .getByRole("navigation", { name: panelT("breadcrumbs"), exact: true })
    .locator('[aria-current="page"]')
    .filter({ visible: true });
}

async function captureFixture(page: Page, state: "default" | "empty" | "detail"): Promise<void> {
  if (process.env["PEOPLE_OPERATIONS_SHOTS"] !== "1") {
    return;
  }
  const root = "scratchpad/erp/shots/v2/leads";
  await mkdir(root, { recursive: true });
  const theme = (await page.locator("html.dark").count()) ? "dark" : "light";
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: `${root}/workspace-${state}-en-desktop-${theme}.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${root}/workspace-${state}-en-phone-${theme}.png` });
  await page.setViewportSize({ width: 1440, height: 900 });
}

describe("E2E: Leads workspace", () => {
  const e2e = useE2E("leads-dashboard");

  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(`opens the dashboard actions with saved report data in ${locale}`, async (fixture) => {
      const { page } = fixture;
      const { t: reviewT } = scopedTranslation.scopedT(locale);
      const { t: createT } = createTranslation.scopedT(locale);
      const { t: importT } = importTranslation.scopedT(locale);
      const sample = dashboardExample("default", locale);
      await page.route(/\/api\/[^/]+\/leads\/dashboard(?:\?|$)/u, (route) =>
        route.fulfill({ json: { success: true, data: sample } }),
      );
      await authAtlas(fixture, await resolveTestAdminUser());
      const dashboardTool = page.locator("#admin-tool-leads-dashboard");
      const opener = dashboardTool
        .locator('[data-sense-block="humanLeads"]')
        .getByText(reviewT("widget.humanLeads"));
      await fixture.goto(dashboardPath, locale);
      await opener.waitFor();
      await saveAdminReviewScreenshots(page, "leads-dashboard", locale);

      await opener.click();
      await page.locator("#admin-tool-acquisition-report").waitFor();
      await fixture.goto(dashboardPath, locale);
      const create = dashboardTool.getByRole("button", {
        name: reviewT("widget.newLead"),
        exact: true,
      });
      await create.click();
      await currentBreadcrumb(page, locale)
        .getByText(createT("post.titleShort"), { exact: true })
        .waitFor();
      await fixture.goto(dashboardPath, locale);
      await dashboardTool
        .getByRole("button", { name: reviewT("widget.importLeads"), exact: true })
        .click();
      await currentBreadcrumb(page, locale)
        .getByText(importT("post.titleShort"), { exact: true })
        .waitFor();
      await page.getByLabel(importT("post.file.label"), { exact: true }).waitFor();
    });
  }

  e2e.it(
    "opens Marketing from the app grid, drills into its recent lead and follows acquisition",
    async ({ cleanup, gotoReady, loginAs, page }) => {
      const id = randomUUID();
      const businessName = `Fixture lead ${id.slice(0, 8)}`;
      const { country, language } = getLanguageAndCountryFromLocale(E2E_LOCALE);
      const [clock] = await db.select({ latest: max(leads.createdAt) }).from(leads);
      // Keep the disposable row in the bounded list while other suites seed data.
      const createdAt = new Date(
        Math.max(Date.now() + 60_000, (clock?.latest?.getTime() ?? 0) + 1),
      );
      cleanup(async () => {
        await db.delete(leads).where(eq(leads.id, id));
      });
      await db.insert(leads).values({
        id,
        businessName,
        country,
        language,
        createdAt,
        status: LeadStatus.WEBSITE_USER,
        source: LeadSource.WEBSITE,
      });
      await loginAs(await resolveTestAdminUser());
      await gotoReady("/tools", () => waitForToolsShell(page));
      await marketingTile(page).click();
      const dashboardTool = page.locator("#admin-tool-leads-dashboard");
      const name = dashboardTool.getByText(businessName, { exact: true });
      await name.waitFor();
      await captureFixture(page, "default");
      await name.click();
      await currentBreadcrumb(page).getByText(businessName, { exact: true }).waitFor();
      expect(await page.getByText(id, { exact: true }).count()).toBe(0);
      await captureFixture(page, "detail");

      const acquisition = dashboardTool
        .locator('[data-sense-block="humanLeads"]')
        .getByText(t("widget.humanLeads"));
      await gotoReady(dashboardPath, () => acquisition.waitFor());
      await acquisition.click();
      await page.locator("#admin-tool-acquisition-report").waitFor();
    },
  );

  e2e.it(
    "opens an empty Lead Dashboard from the app grid and finds it again in search",
    async ({ gotoReady, loginAs, page }) => {
      await loginAs(await resolveTestAdminUser());
      const response = dashboardExample("empty", E2E_LOCALE);
      expect(response.summary?.kpis.every((kpi) => kpi.value === 0)).toBe(true);
      expect(response.summary?.recent).toEqual([]);
      const populated = dashboardExample("default", E2E_LOCALE);
      expect(populated.summary?.kpis[0]?.value).toBe(120);
      await page.route(/\/api\/[^/]+\/leads\/dashboard(?:\?|$)/, (route) =>
        route.fulfill({ json: { success: true, data: response } }),
      );
      await gotoReady("/tools", () => waitForToolsShell(page));
      await marketingTile(page).click();
      const dashboardTool = page.locator("#admin-tool-leads-dashboard");
      await dashboardTool.getByText(t("widget.noAttention"), { exact: true }).waitFor();
      expect(
        await dashboardTool.locator('[data-sense-block="recentIdentifiedLeads"]').count(),
      ).toBe(0);
      await captureFixture(page, "empty");

      await gotoReady("/tools", () => waitForToolsShell(page));
      await page.getByRole("button", { name: shellT("search"), exact: true }).click();
      const palette = page.getByRole("dialog");
      const title = t("get.titleShort");
      await palette.getByRole("textbox").fill(title);
      await palette
        .getByRole("button")
        .filter({
          has: page.getByText(title, { exact: true }),
        })
        .click();
      await palette.waitFor({ state: "hidden" });
      await currentBreadcrumb(page).getByText(title, { exact: true }).waitFor();
      await dashboardTool.getByText(t("widget.noLeadsYet"), { exact: true }).waitFor();
    },
  );
});
