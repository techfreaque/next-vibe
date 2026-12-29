import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";

import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import {
  endpointMethod,
  readFields,
} from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as stateTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { scopedTranslation as operationsTranslation } from "../../operations-summary/i18n";
import { errorLogs } from "../db";
import endpoint from "./definition";
import {
  ErrorLogLevelFilter,
  ErrorLogSourceFilter,
  ErrorLogStatusFilter,
} from "./enum";
import { scopedTranslation } from "./i18n";

const locales = [
  { locale: "en-US", short: "en" },
  { locale: "de-DE", short: "de" },
  { locale: "sk-SK", short: "sk" },
] as const;

const isLogsApi = (url: string): boolean =>
  new URL(url).pathname.endsWith("/vibe/logger/error-monitor/logs");

async function save(
  page: Page,
  state: string,
  verify?: () => Promise<void>,
): Promise<void> {
  if (process.env["LOG_LAYOUT_SHOTS"] !== "1") {
    await verify?.();
    return;
  }
  const path = "scratchpad/erp/shots/v2/serviceHealth";
  await mkdir(path, { recursive: true });
  for (const theme of ["light", "dark"] as const) {
    await page.evaluate((value) => {
      const key = "theme_v2";
      const oldValue = localStorage.getItem(key);
      localStorage.setItem(key, value);
      window.dispatchEvent(
        new StorageEvent("storage", { key, oldValue, newValue: value }),
      );
    }, theme);
    await page.locator(`html.${theme}`).waitFor({ state: "attached" });
    await verify?.();
    await page.screenshot({
      path: `${path}/${state}-${theme}.png`,
      animations: "disabled",
    });
  }
}

describe("Error log filters and System health on Atlas", () => {
  const e2e = useE2E("logger/log-layout");
  for (const { locale, short } of locales) {
    e2e.it(
      `filters alert records on a phone and opens System health in ${locale}`,
      async (fixture) => {
        await authAtlas(fixture, await resolveTestAdminUser());
        const { baseUrl, cleanup, page } = fixture;
        const { t } = scopedTranslation.scopedT(locale);
        const { t: ops } = operationsTranslation.scopedT(locale);
        const marker = `Browser fixture ${randomUUID().slice(0, 8)}`;
        const fingerprints = [randomUUID(), randomUUID(), randomUUID()];
        const [errorId, warningId, resolvedId] = fingerprints;
        if (!errorId || !warningId || !resolvedId) {
          return;
        }
        cleanup(async () => {
          await db
            .delete(errorLogs)
            .where(inArray(errorLogs.fingerprint, fingerprints));
        });
        await db.insert(errorLogs).values([
          {
            fingerprint: errorId,
            message: `${marker} server error`,
            level: "error",
          },
          {
            fingerprint: warningId,
            message: `[client] ${marker} browser warning`,
            level: "warn",
          },
          {
            fingerprint: resolvedId,
            message: `[client] ${marker} resolved warning`,
            level: "warn",
            resolved: true,
          },
        ]);
        const logsPath = `/tools/error-logs?arg.search=${encodeURIComponent(marker)}`;
        const warning = page
          .getByText(`${marker} browser warning`, { exact: true })
          .first();
        const server = page
          .getByText(`${marker} server error`, { exact: true })
          .first();

        await page.setViewportSize({ width: 390, height: 844 });
        await fixture.goto(logsPath, locale);
        await warning.waitFor({ timeout: 60_000 });
        await server.waitFor();
        await page
          .getByText(t("widget.kpi.unresolvedInScope"), { exact: true })
          .waitFor();
        expect(
          await page
            .getByText(t("widget.chart.emptyFiltered"), { exact: true })
            .count(),
        ).toBe(0);
        expect(
          await page
            .getByText(t("widget.chart.endpointTitle"), { exact: true })
            .count(),
        ).toBe(0);
        const button = page.getByRole("button", {
          name: t("widget.filter.more"),
          exact: true,
        });
        expect(await button.isVisible()).toBe(true);
        expect(
          await page
            .getByRole("radio", {
              name: t(ErrorLogLevelFilter.WARN),
              exact: true,
            })
            .count(),
        ).toBe(0);
        await save(page, `error-logs-populated-${short}-phone`);
        await button.click();
        const sheet = page.getByRole("dialog");
        await sheet.waitFor();
        const statuses = sheet.getByRole("radiogroup", {
          name: t("get.fields.status.label"),
        });
        await statuses
          .getByRole("radio", {
            name: t(ErrorLogStatusFilter.ALL),
            exact: true,
          })
          .click();
        await sheet
          .getByRole("radio", {
            name: t(ErrorLogLevelFilter.WARN),
            exact: true,
          })
          .click();
        const sources = sheet.getByRole("radiogroup", {
          name: t("get.fields.source.label"),
        });
        const clientSource = sources.getByRole("radio", {
          name: t(ErrorLogSourceFilter.CLIENT),
          exact: true,
        });
        await clientSource.click();
        expect(
          await sources.getByRole("radio", { checked: true }).count(),
        ).toBe(1);
        expect(await clientSource.getAttribute("aria-checked")).toBe("true");
        expect(
          await sources
            .getByRole("radio", {
              name: t(ErrorLogSourceFilter.ALL),
              exact: true,
            })
            .getAttribute("aria-checked"),
        ).toBe("false");
        await save(page, `error-logs-filters-${short}-phone`, async () => {
          const contrast = await sheet.evaluate((element) => {
            const title = element.querySelector("h2");
            const context = document.createElement("canvas").getContext("2d");
            if (!title || !context) {
              return 0;
            }
            const luminance = (color: string): number => {
              context.clearRect(0, 0, 1, 1);
              context.fillStyle = color;
              context.fillRect(0, 0, 1, 1);
              const pixels = context.getImageData(0, 0, 1, 1).data;
              const channel = (index: number): number => {
                const srgb = (pixels[index] ?? 0) / 255;
                return srgb <= 0.04045
                  ? srgb / 12.92
                  : ((srgb + 0.055) / 1.055) ** 2.4;
              };
              return (
                0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2)
              );
            };
            const background = luminance(
              getComputedStyle(element).backgroundColor,
            );
            const foreground = luminance(getComputedStyle(title).color);
            return (
              (Math.max(background, foreground) + 0.05) /
              (Math.min(background, foreground) + 0.05)
            );
          });
          expect(contrast).toBeGreaterThanOrEqual(4.5);
        });
        const loaded = page.waitForResponse((reply) => {
          const fields = readFields(reply.request());
          return (
            reply.ok() &&
            isLogsApi(reply.url()) &&
            fields.get("status") === ErrorLogStatusFilter.ALL &&
            fields.get("level") === ErrorLogLevelFilter.WARN &&
            fields.get("source") === ErrorLogSourceFilter.CLIENT
          );
        });
        await sheet
          .getByRole("button", { name: t("widget.filter.apply"), exact: true })
          .click();
        expect((await loaded).ok()).toBe(true);
        await sheet.waitFor({ state: "hidden" });
        await page
          .getByRole("button", {
            name: t("widget.filter.moreCount", { count: 3 }),
            exact: true,
          })
          .waitFor();
        await warning.waitFor();
        expect(await server.count()).toBe(0);
        await page
          .getByText(`${marker} resolved warning`, { exact: true })
          .first()
          .waitFor();

        await page.setViewportSize({ width: 1440, height: 900 });
        await fixture.goto(logsPath, locale);
        await server.waitFor({ timeout: 60_000 });
        await saveAdminReviewScreenshots(page, "error-logs", locale);
        await save(page, `error-logs-populated-${short}-desktop`);

        if (short === "en") {
          const { t: state } = stateTranslation.scopedT(locale);
          let failRead = true;
          await page.route(
            (url) => isLogsApi(url.href),
            async (route) => {
              if (failRead && endpointMethod(route.request()) === "GET") {
                await route.fulfill({
                  status: 503,
                  json: {
                    success: false,
                    message: "Fixture transport failure",
                  },
                });
              } else {
                await route.continue();
              }
            },
          );
          await fixture.goto(logsPath, locale);
          const error = page
            .getByText(state("failed"), { exact: true })
            .filter({ visible: true })
            .first();
          await error.waitFor({ timeout: 45_000 });
          await save(page, "error-logs-transport-error-en-desktop");
          failRead = false;
          await page
            .getByRole("button", {
              name: state("retry"),
              exact: true,
            })
            .filter({ visible: true })
            .first()
            .click();
          await server.waitFor({ timeout: 45_000 });
        }

        await page.goto(`${baseUrl}/${locale}/tools?cat=serviceHealth`, {
          waitUntil: "domcontentloaded",
        });
        const review = page.getByRole("button", {
          name: ops("reviewErrors"),
          exact: true,
        });
        await review.waitFor({ timeout: 60_000 });
        await save(page, `operations-actionable-${short}-desktop`);
        await page.setViewportSize({ width: 390, height: 844 });
        await review.waitFor();
        await save(page, `operations-actionable-${short}-phone`);
        if (short === "en") {
          const response = page.waitForResponse(
            (reply) =>
              reply.ok() &&
              isLogsApi(reply.url()) &&
              readFields(reply.request()).get("level") ===
                ErrorLogLevelFilter.ERROR,
          );
          await review.click();
          expect((await response).ok()).toBe(true);
        }
      },
    );
  }

  e2e.it(
    "resolves a matching group and restores only the classes it changed",
    async (fixture) => {
      const locale = "en-US";
      const { capture, cleanup, page } = fixture;
      const { t } = scopedTranslation.scopedT(locale);
      const marker = `Sample error group ${randomUUID().slice(0, 8)}`;
      const message = `${marker} ${"diagnostic".repeat(12)}`;
      const stackTrace = `Error: ${"frame".repeat(60)}`;
      const open = [randomUUID(), randomUUID()];
      const alreadyResolved = randomUUID();
      const fingerprints = [...open, alreadyResolved];
      cleanup(async () => {
        await db
          .delete(errorLogs)
          .where(inArray(errorLogs.fingerprint, fingerprints));
      });
      await db.insert(errorLogs).values(
        fingerprints.map((fingerprint): typeof errorLogs.$inferInsert => ({
          fingerprint,
          message,
          level: "error",
          resolved: fingerprint === alreadyResolved,
          stackTrace,
          metadata: [{ sample: "Synthetic evidence" }],
        })),
      );

      await authAtlas(fixture, await resolveTestAdminUser());
      await fixture.goto(
        `/tools/error-logs?arg.search=${encodeURIComponent(marker)}`,
        locale,
      );
      const tool = page.locator("#admin-tool-error-logs");
      const resolve = tool.getByRole("button", {
        name: t("widget.list.resolveGroup", { count: 2 }),
        exact: true,
      });
      const card = tool.getByRole("button", {
        name: new RegExp(`^${marker}`, "u"),
      });
      const details = tool.getByRole("button", {
        name: t("widget.list.open"),
        exact: true,
      });
      const close = tool.getByRole("button", {
        name: t("widget.list.close"),
        exact: true,
      });
      const search = tool.getByRole("textbox", {
        name: t("get.fields.search.label"),
      });
      const empty = tool.getByText(t("widget.emptyFiltered"), { exact: true });

      for (const width of [390, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await card.waitFor({ timeout: 60_000 });
        expect(await details.getAttribute("aria-expanded")).toBe("false");
        await card.scrollIntoViewIfNeeded();
        await save(page, `error-logs-group-closed-${width}`);
        if (width === 390) {
          await card.click();
        } else {
          await card.press("Enter");
        }
        expect(await close.getAttribute("aria-expanded")).toBe("true");
        const trace = tool.getByText(stackTrace, { exact: true });
        await trace.waitFor();
        await tool.getByText(/Synthetic evidence/u).waitFor();
        for (const label of [
          t("widget.list.focus"),
          t("widget.list.viewGroup", { count: 2 }),
          t("widget.list.resolveGroup", { count: 2 }),
          t("widget.detail.editNote"),
          t("widget.detail.clearDetails"),
        ]) {
          const action = tool.getByRole("button", { name: label, exact: true });
          expect(await action.isEnabled()).toBe(true);
          const bounds = await action.boundingBox();
          expect(bounds?.x).toBeGreaterThanOrEqual(0);
          expect(bounds && bounds.x + bounds.width).toBeLessThanOrEqual(width);
        }
        await trace.scrollIntoViewIfNeeded();
        await save(page, `error-logs-group-open-${width}`);
        await close.click();
        await trace.waitFor({ state: "hidden" });
        await search.fill(`${marker} no match`);
        await empty.waitFor();
        expect(await card.count()).toBe(0);
        await empty.scrollIntoViewIfNeeded();
        await save(page, `error-logs-group-empty-${width}`);
        await search.fill(marker);
        await card.waitFor();
      }

      await resolve.waitFor({ timeout: 60_000 });
      await saveAdminReviewScreenshots(page, "update-error-log", locale);
      const resolved = await capture(endpoint.PATCH, () => resolve.click());
      expect(resolved.response.success).toBe(true);
      if (!resolved.response.success) {
        return;
      }
      expect(resolved.response.data.affectedFingerprints?.toSorted()).toEqual(
        open.toSorted(),
      );

      const undo = tool.getByRole("button", {
        name: t("widget.list.undo"),
        exact: true,
      });
      const undone = await capture(endpoint.PATCH, () => undo.click());
      expect(undone.response.success).toBe(true);
      const rows = await db
        .select({
          fingerprint: errorLogs.fingerprint,
          resolved: errorLogs.resolved,
        })
        .from(errorLogs)
        .where(inArray(errorLogs.fingerprint, fingerprints));
      expect(
        rows
          .filter(({ resolved: value }) => value)
          .map(({ fingerprint }) => fingerprint),
      ).toEqual([alreadyResolved]);
    },
  );
});
