import { randomUUID } from "node:crypto";

import {
  endpointMethod,
  readFields,
} from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Route } from "playwright";
import { describe, expect } from "vitest";

import { workspaceCompanyCookieName } from "@/companies/_shared/workspace-company";

import {
  JournalEntryStatus,
  JournalSourceType,
  PeriodStatus,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { prepareAtlasCompany } from "../../tests/atlas-workflow-fixture";

describe("Journal export period scope", () => {
  const e2e = useE2E("journal/export-period");

  e2e.it(
    "waits for a cold period lookup and preserves the explicit lower bound",
    async (fixture) => {
      const locale = "en-US";
      const { t } = scopedTranslation.scopedT(locale);
      const { page } = fixture;
      const { companyId, userId } = await prepareAtlasCompany(
        fixture,
        "E2E journal export",
      );
      const periodId = randomUUID();
      const held = Promise.withResolvers<Route>();
      await fixture.context.addCookies([
        {
          name: workspaceCompanyCookieName(userId),
          value: companyId,
          url: fixture.baseUrl,
        },
      ]);
      await page.route("**/api/**", (route) =>
        endpointMethod(route.request()) === "GET"
          ? route.continue()
          : route.abort(),
      );
      await page.route(
        "**/api/en-US/chart-of-accounts/journal/list*",
        (route) =>
          route.fulfill({
            json: { success: true, data: { entries: [], totalCount: 0 } },
          }),
      );
      await page.route(
        "**/api/en-US/chart-of-accounts/period/list*",
        (route) => {
          const params = readFields(route.request());
          if (params.get("companyId") === companyId) {
            held.resolve(route);
            return;
          }
          return route.fulfill({
            json: { success: true, data: { periods: [] } },
          });
        },
      );

      const filters = new URLSearchParams({
        "arg.companyId": companyId,
        "arg.search": "Demo_50%",
        "arg.periodId": periodId,
        "arg.dateFrom": "2023-02-12",
        "arg.status": JournalEntryStatus.POSTED,
        "arg.sourceType": JournalSourceType.MANUAL,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      const download = page.getByRole("button", {
        name: t("reports.widget.downloadCsv"),
        exact: true,
      });
      await fixture.gotoReady(
        `/tools/coa-journal-list?${filters}`,
        () => download.waitFor({ state: "visible", timeout: 60_000 }),
        locale,
      );
      const periodRequest = await held.promise;
      try {
        expect(await download.isDisabled()).toBe(true);
      } finally {
        await periodRequest.fulfill({
          json: {
            success: true,
            data: {
              periods: [
                {
                  id: periodId,
                  companyId,
                  name: "Historical journal period",
                  startDate: "2023-01-01T00:00:00.000Z",
                  endDate: "2023-03-31T00:00:00.000Z",
                  status: PeriodStatus.CLOSED,
                  closedAt: null,
                },
              ],
            },
          },
        });
      }

      await download.click();
      await page.waitForURL((url) =>
        url.pathname.endsWith("/tools/coa-journal-export"),
      );
      const scope = new URL(page.url()).searchParams;
      expect(scope.get("arg.companyId")).toBe(companyId);
      expect(scope.get("arg.search")).toBe("Demo_50%");
      expect(scope.get("arg.periodId")).toBe(periodId);
      expect(scope.get("arg.dateFrom")?.slice(0, 10)).toBe("2023-02-12");
      expect(scope.get("arg.dateTo")?.slice(0, 10)).toBe("2023-03-31");
      expect(scope.get("arg.status")).toMatch(/POSTED$/u);
      expect(scope.get("arg.sourceType")).toMatch(/MANUAL$/u);
    },
    120_000,
  );
});
