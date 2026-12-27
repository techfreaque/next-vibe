import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { scopedTranslation as stateTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import type { Request } from "playwright";
import { describe, expect } from "vitest";

import { scopedTranslation as reportTranslation } from "@/leads/analytics/acquisition/i18n";
import { scopedTranslation as segmentTranslation } from "@/leads/analytics/i18n";

const { t: stateT } = stateTranslation.scopedT(E2E_LOCALE);
const { t: reportT } = reportTranslation.scopedT(E2E_LOCALE);
const { t: panelT } = panelTranslation.scopedT(E2E_LOCALE);
const { t: segmentT } = segmentTranslation.scopedT(E2E_LOCALE);

describe("Lead acquisition reports", () => {
  const e2e = useE2E("leads/growth/acquisition-report");

  e2e.it(
    "searches the live lead list and opens the acquisition report",
    async ({ goto, loginAs, page }) => {
      await loginAs(await resolveTestAdminUser());
      await goto("/tools/leads-list");
      await page
        .getByText("Website User", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      const search = page.getByRole("textbox", {
        name: panelT("searchLabel"),
        exact: true,
      });
      const missing = "no-results.example.invalid";
      const searches = (request: Request): boolean =>
        new URL(request.url()).pathname.endsWith("/leads/list") &&
        [...readFields(request).values()].includes(missing);
      const [response] = await Promise.all([
        page.waitForResponse((result) => searches(result.request())),
        search.fill(missing).then(() => search.press("Enter")),
      ]);
      expect(response.status(), await response.text()).toBe(200);
      await page
        .getByText(panelT("noRecords"), { exact: true })
        .filter({ visible: true })
        .waitFor();

      await page
        .getByRole("button", {
          name: panelT("toggleSearchPanel"),
          exact: true,
        })
        .click();
      const referrer = page.getByRole("textbox", {
        name: segmentT("leadAnalytics.filters.referrerHost.label"),
        exact: true,
      });
      const host = "referrer.example.invalid";
      await referrer.fill(host);
      const [filtered] = await Promise.all([
        page.waitForResponse(
          (response) =>
            new URL(response.url()).pathname.endsWith("/leads/list") &&
            readFields(response.request()).get("referrerHost") === host,
        ),
        page
          .getByRole("button", { name: panelT("applyFilters"), exact: true })
          .click(),
      ]);
      expect(filtered.ok()).toBe(true);

      const [report] = await Promise.all([
        page.waitForResponse((result) =>
          new URL(result.url()).pathname.endsWith(
            "/leads/analytics/acquisition",
          ),
        ),
        goto("/tools/acquisition-report"),
      ]);
      expect(report.ok()).toBe(true);
      await page.waitForURL("**/tools/acquisition-report");
      await page
        .getByText(reportT("get.titleShort"), { exact: true })
        .filter({ visible: true })
        .waitFor();
      await page
        .getByRole("button", { name: stateT("evidence.sourceDetails") })
        .click();
      await page
        .getByRole("columnheader", { name: "First payments", exact: true })
        .waitFor();
      await page
        .getByRole("columnheader", { name: "Revenue", exact: true })
        .waitFor();
    },
  );
});
