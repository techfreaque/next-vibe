import { appTileTone } from "next-vibe/help-tool/shell/app-tones";
import { scopedTranslation as launcherTranslation } from "next-vibe/help-tool/shell/i18n";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { BUSINESS_APP_GROUPS, businessApps } from "./business-apps";
import type { BusinessDemo } from "./demo-data";
import { scopedTranslation } from "./i18n";

const { t: sampleT } = scopedTranslation.scopedT(E2E_LOCALE);

/** One record each sample shows, so a blank or crashed widget fails. */
const sampleRecords = {
  invoices: "INV-1042",
  bills: "HF-208",
  bank: "Atelier Nora",
  reports: sampleT("sample.sales"),
  crm: sampleT("sample.opportunity"),
  pos: "POS-086",
  projects: sampleT("sample.taskTable"),
  employees: "Jonas Linde",
  salesOrders: "SO-1043",
  contacts: "Holzwerk Falk",
  purchasing: "PO-0032",
  contracts: sampleT("sample.project"),
  payroll: "PAY-2026-11-001",
  expenses: "EXP-0012",
  tax: "Linden Studio",
  products: sampleT("sample.productBench"),
  inventory: sampleT("sample.stockBoards"),
  documents: "SO-1043-signed.pdf",
  notifications: sampleT("sample.notifyEndingTitle"),
  support: "T-7",
  newsletter: "reader@example.com",
  chat: sampleT("sample.chatQuestion"),
  settings: "DE123456789",
} satisfies Record<BusinessDemo, string>;

const MOBILE = { width: 390, height: 844 };
const DATA_API =
  /^\/api\/[^/]+\/(payment|finance|chart-of-accounts|crm|pos|projects|hr|sales|contacts|purchasing|expenses|tax|products|inventory|documents|notifications|newsletter|contact|companies|agent)\//;

/** Opens the page on mobile and records every data request it makes. */
async function openBusinessPage(
  page: Page,
  gotoReady: E2EFixtures["gotoReady"],
): Promise<string[]> {
  await page.setViewportSize(MOBILE);
  const dataRequests: string[] = [];
  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;
    if (DATA_API.test(path)) {
      dataRequests.push(path);
    }
  });
  await gotoReady("/story/business", async () => {
    await page
      .getByText(sampleRecords.invoices, { exact: true })
      .filter({ visible: true })
      .first()
      .waitFor();
  });
  return dataRequests;
}

describe("E2E: business story", () => {
  const e2e = useE2E("story/business");

  e2e.it(
    "jumps to both hero targets and lists every app on mobile",
    async ({ page, gotoReady }) => {
      const dataRequests = await openBusinessPage(page, gotoReady);
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      for (const [label, target] of [
        [t("hero.demo"), "#workflow"],
        [t("hero.start"), "#start"],
      ] as const) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.getByRole("link", { name: label, exact: true }).click();
        await page.waitForFunction((hash) => location.hash === hash, target);
        await page.waitForFunction(
          (selector) => {
            const top = document
              .querySelector(selector)
              ?.getBoundingClientRect().top;
            return top !== undefined && top > -2 && top < window.innerHeight / 2;
          },
          target,
        );
      }

      const { t: launcherT } = launcherTranslation.scopedT(E2E_LOCALE);
      const launcher = page.getByRole("navigation", {
        name: launcherT("apps"),
        exact: true,
      });
      const apps = businessApps(E2E_LOCALE);
      expect(await launcher.getByRole("link").count()).toBe(apps.length);
      for (const app of apps) {
        const tile = launcher.getByRole("link", { name: app.label, exact: true });
        expect(await tile.getAttribute("href")).toBe(`#app-${app.key}`);
        await tile
          .locator(`span.${appTileTone(app.key).split(" ").join(".")} svg`)
          .waitFor({ state: "visible" });
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(MOBILE.width);
      expect(dataRequests).toEqual([]);
    },
  );

  for (const group of BUSINESS_APP_GROUPS) {
    e2e.it(
      `opens the ${group.id} samples from their launcher tiles on mobile`,
      async ({ page, gotoReady }) => {
        const dataRequests = await openBusinessPage(page, gotoReady);
        const { t: launcherT } = launcherTranslation.scopedT(E2E_LOCALE);
        const launcher = page.getByRole("navigation", {
          name: launcherT("apps"),
          exact: true,
        });
        const apps = businessApps(E2E_LOCALE).filter((app) =>
          group.apps.some((key) => key === app.key),
        );
        for (const app of apps) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await launcher
            .getByRole("link", { name: app.label, exact: true })
            .click();
          expect(new URL(page.url()).hash).toBe(`#app-${app.key}`);
          const target = page.locator(`#app-${app.key}`);
          await target
            .getByRole("heading", { name: app.label, exact: true })
            .first()
            .waitFor();
          const preview = page.locator(`#sample-${app.demo}`);
          await target.locator(`a[href="#sample-${app.demo}"]`).click();
          expect(new URL(page.url()).hash).toBe(`#sample-${app.demo}`);
          // Mobile cards join fields into one line, so match inside the text.
          await preview
            .getByText(sampleRecords[app.demo])
            .filter({ visible: true })
            .first()
            .waitFor();
          expect(await preview.locator("img").count()).toBe(0);
          // Read-only: nothing leaves the page or takes input. Local controls
          // (a CSV download, page size) are fine; the request check proves
          // none of them reaches the server.
          expect(
            await preview.locator("a[href], input:enabled, textarea").count(),
          ).toBe(0);
        }
        expect(dataRequests).toEqual([]);
      },
    );
  }
});
