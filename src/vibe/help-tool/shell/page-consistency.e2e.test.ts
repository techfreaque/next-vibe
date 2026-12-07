/**
 * Guard for the /tools design system: walks every tool reachable from the
 * launcher and the app menus, at desktop and phone width, and fails on any
 * deviation from the shared page shell (see `page-consistency.ts`).
 *
 * Long by nature (every route twice): run it alone, e.g.
 * `bun test --isolate src/vibe/help-tool/shell/page-consistency.e2e.test.ts`.
 * `PAGE_CONSISTENCY_ONLY=leads,users` narrows the walk to matching routes.
 * Each run writes its measurements to `.tmp/page-consistency/`.
 */
import { appendFile, mkdir, writeFile } from "node:fs/promises";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import type { Page } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { CATEGORY_REGISTRY } from "@/generated/categories/registry";

import definitions from "../definition";
import { buildToolsApps } from "./apps";
import {
  measureToolPage,
  type ToolPageDeviation,
  toolPageDeviations,
  type ToolPageMeasure,
} from "./page-consistency";

const locale: CountryLanguage = "en-GLOBAL";
const outDir = ".tmp/page-consistency";
const cohorts = 4;
const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

const catalogResponse = z.object({
  success: z.literal(true),
  data: definitions.GET.responseSchema,
});

/** Reads the shell's own catalog request, so the walk sees what the menus show. */
async function menuRoutes(page: Page): Promise<string[]> {
  const response = await page.waitForResponse(
    async (candidate) => {
      if (
        candidate.request().method() !== "GET" ||
        !new URL(candidate.url()).pathname.endsWith("/vibe/help-tool") ||
        candidate.status() !== 200
      ) {
        return false;
      }
      const parsed = catalogResponse.safeParse(
        await candidate.json().catch(() => null),
      );
      return Boolean(parsed.success && parsed.data.data.libraryCatalog);
    },
    { timeout: 90_000 },
  );
  const parsed = catalogResponse.parse(await response.json());
  const catalog = parsed.data.libraryCatalog;
  if (!catalog) {
    return [];
  }
  const routes = new Set<string>();
  for (const app of buildToolsApps(catalog, CATEGORY_REGISTRY, locale)) {
    routes.add(app.defaultRoute);
    for (const section of app.sections) {
      for (const entry of section.entries) {
        routes.add(entry.route);
      }
    }
  }
  const only = process.env["PAGE_CONSISTENCY_ONLY"]?.split(",");
  return [...routes]
    .filter((route) => !only || only.some((part) => route.includes(part)))
    .toSorted();
}

/** Waits until the page has drawn its data: frame or launcher, no skeletons. */
async function settle(page: Page): Promise<void> {
  await page
    .locator('#admin-tools-toolbar[data-admin-ready="true"]')
    .waitFor({ timeout: 60_000 });
  await page
    .locator("[data-tool-page], [data-tools-launcher]")
    .first()
    .waitFor({ timeout: 60_000 })
    .catch(() => undefined);
  await page
    .waitForFunction(
      () =>
        !document.querySelector(
          "main [aria-busy=true], main .animate-pulse, main [data-slot=skeleton]",
        ),
      undefined,
      { timeout: 20_000 },
    )
    .catch(() => undefined);
  await Bun.sleep(500);
}

interface PageResult {
  route: string;
  width: number;
  measure: ToolPageMeasure;
  deviations: ToolPageDeviation[];
}

async function measureRoute(
  page: Page,
  goto: (path: string, locale?: CountryLanguage) => Promise<void>,
  route: string,
  width: number,
): Promise<PageResult> {
  await goto(route ? `/tools/${route}` : "/tools", locale);
  await settle(page);
  const measure = await page.evaluate(measureToolPage);
  return { route, width, measure, deviations: toolPageDeviations(measure) };
}

describe("tool pages share one page shell", () => {
  const e2e = useE2E("tools-page-consistency");

  for (const { width, height } of viewports) {
    for (let cohort = 0; cohort < cohorts; cohort++) {
      e2e.it(
        `every menu route at ${width}px follows the design system, part ${cohort + 1}/${cohorts}`,
        async (fixtures) => {
          const { page, goto } = fixtures;
          await authAtlas(fixtures, await resolveTestAdminUser());
          await page.setViewportSize({ width, height });
          await page.emulateMedia({ colorScheme: "light" });
          const catalog = menuRoutes(page);
          await goto("/tools", locale);
          const routes = await catalog;
          expect(routes.length).toBeGreaterThan(0);
          await mkdir(outDir, { recursive: true });
          const log = `${outDir}/${width}-${cohort + 1}.jsonl`;
          await writeFile(log, "");
          const failures: string[] = [];
          for (const [index, route] of ["", ...routes].entries()) {
            if (index % cohorts !== cohort) {
              continue;
            }
            const result = await measureRoute(page, goto, route, width);
            await appendFile(log, `${JSON.stringify(result)}\n`);
            for (const deviation of result.deviations) {
              failures.push(
                `${route || "launcher"} @${width}: ${deviation.kind} (${deviation.detail})`,
              );
            }
          }
          expect(failures).toEqual([]);
        },
        // Every route of the cohort, each with a full page load.
        3_600_000,
      );
    }
  }

  /**
   * Structural snapshot of one page per template. Pixel snapshots break on
   * live data; these facts are what "looks the same" means here, and the
   * screenshots land next to them for a human look.
   */
  const representative = [
    { route: "", template: "launcher" },
    { route: "users-list", template: "collection" },
    { route: "leads-list", template: "collection with kanban" },
    { route: "grant-credits", template: "action" },
    { route: "user-me", template: "settings" },
    { route: "vibe-sense-graphs", template: "dashboard" },
    { route: "coa-profit-loss", template: "report" },
  ] as const;
  for (const { width, height } of viewports) {
    e2e.it(
      `representative pages keep the shared frame at ${width}px`,
      async (fixtures) => {
        const { page, goto } = fixtures;
        await authAtlas(fixtures, await resolveTestAdminUser());
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: "light" });
        const directory = `${outDir}/snapshots`;
        await mkdir(directory, { recursive: true });
        const panelHeights = new Set<number>();
        const titleSizes = new Set<string>();
        for (const { route, template } of representative) {
          const result = await measureRoute(page, goto, route, width);
          await page.screenshot({
            path: `${directory}/${template.replaceAll(" ", "-")}-${width}.png`,
          });
          expect(result.deviations, `${template} (${route})`).toEqual([]);
          if (!route) {
            continue;
          }
          const frame = await page.evaluate(() => {
            const panel = document.querySelector("[data-control-panel]");
            const title = panel?.querySelector("h1");
            return {
              panelTop: Math.round(panel?.getBoundingClientRect().height ?? 0),
              titleSize: title ? getComputedStyle(title).fontSize : "",
            };
          });
          panelHeights.add(frame.panelTop);
          titleSizes.add(frame.titleSize);
        }
        // One title style on every page; the panel row height may only grow
        // by the optional caption/below rows, never shrink below one row.
        expect([...titleSizes]).toHaveLength(1);
        expect(Math.min(...panelHeights)).toBeGreaterThanOrEqual(44);
      },
      600_000,
    );
  }
});
