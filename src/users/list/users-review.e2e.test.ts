import { randomUUID } from "node:crypto";

import { scopedTranslation as tableTranslation } from "next-vibe/dataflow/views/table/i18n";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { describe, expect } from "vitest";
import { z } from "zod";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { USERS_VIEW_ALIAS } from "../view/constants";
import { waitForAtlasRead } from "./atlas-read-test-helper";
import definition from "./definition";
import { UsersAudience } from "./enum";
import { scopedTranslation } from "./i18n";

const directoryResult = z.object({
  success: z.literal(true),
  data: definition.GET.responseSchema,
});

const errorResult = z.object({
  success: z.literal(false),
  errorType: z.object({ errorCode: z.number() }),
});


describe("Users shared collection", () => {
  const e2e = useE2E("users/shared-collection");
  const locale = "de-DE";
  const { t } = scopedTranslation.scopedT(locale);
  const { t: panelT } = panelTranslation.scopedT(locale);
  const { t: collectionT } = collectionTranslation.scopedT(locale);
  const { t: tableT } = tableTranslation.scopedT(locale);

  e2e.it(
    "searches across accounts, applies the audience filter, exports and opens the authorized user record",
    async (fixture) => {
      const { cleanup, page, uniqueEmail } = fixture;
      const name = "Mira Beispiel";
      const email = uniqueEmail("users-collection");
      const account = await createTestUser(email, name);
      expect(account.success).toBe(true);
      if (!account.success) {
        return;
      }
      const { id } = account.data.user;
      cleanup(() => deleteTestUser(id));
      const auth = await authAtlas(fixture, await resolveTestAdminUser());

      await page.setViewportSize({ width: 1440, height: 900 });
      await fixture.goto(`/tools/users-list?arg.search=${encodeURIComponent(email)}`, locale);
      const canvas = page.locator("[data-resource-workspace]");
      const desktopCell = canvas.getByRole("cell").filter({
        has: page.getByText(name, { exact: true }),
        hasText: email,
      });
      const mobileOpen = canvas.getByRole("button", {
        name: panelT("open", { name }),
        exact: true,
      }).filter({ visible: true }).first();
      await waitForAtlasRead(page, locale, desktopCell);
      const humans = canvas.getByRole("tab", {
        name: t(UsersAudience.HUMANS),
        exact: true,
      });
      await humans.click();
      await waitForAtlasRead(page, locale, canvas.locator('[data-resource-empty="filtered"]'));
      expect(await desktopCell.count()).toBe(0);
      await canvas.getByRole("tab", { name: collectionT("allViews"), exact: true }).click();
      await waitForAtlasRead(page, locale, desktopCell);

      await page.locator("button[data-control-panel-page-actions]").click();
      await page.getByRole("menuitem", { name: t("widget.actions.exportMatches"), exact: true }).click();
      const exportDialog = page.getByRole("dialog", { name: t("widget.actions.exportMatches") });
      const [exported] = await Promise.all([
        page.waitForResponse((response) =>
          new URL(response.url()).pathname === `/api/${locale}/users/list` &&
          readFields(response.request()).get("collection.export") === "true",
        ),
        exportDialog.getByRole("button", { name: tableT("exportMatchingCsv"), exact: true }).click(),
      ]);
      const exportData = directoryResult.parse(await exported.json()).data;
      expect(exportData.collectionExport?.csv).toContain(email);
      expect(exportData.summary.totalCount).toBe(1);
      const downloaded = page.waitForEvent("download");
      await exportDialog.getByRole("button", { name: tableT("downloadCsv"), exact: true }).click();
      expect((await downloaded).suggestedFilename()).toBe("users-list.csv");
      await page.keyboard.press("Escape");
      await exportDialog.waitFor({ state: "hidden" });

      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 900 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        const row = width === 1440 ? desktopCell : mobileOpen;
        await waitForAtlasRead(page, locale, row);
        await row.click();
        await page.waitForURL((url) => url.pathname.endsWith(`/tools/${USERS_VIEW_ALIAS}`));
        await waitForAtlasRead(page, locale, page.getByRole("heading", { name, exact: true }).last());
        expect(new URL(page.url()).searchParams.get("arg.userId")).toBe(id);
        await page.goBack();
        await waitForAtlasRead(page, locale, row);
        expect(new URL(page.url()).searchParams.get("arg.search")).toBe(email);
        expect(new URL(page.url()).searchParams.get("preset")).toBe("all");
      }

      const strangerUrl = new URL(`/api/${locale}/users/user/${randomUUID()}`, fixture.baseUrl);
      const readStranger = () => page.request.get(strangerUrl.toString(), { headers: auth });
      let stranger = await readStranger();
      for (let attempt = 0; stranger.status() === 503 && attempt < 2; attempt++) {
        stranger = await readStranger();
      }
      expect(stranger.status()).toBe(404);
      expect(errorResult.parse(await stranger.json()).errorType.errorCode).toBe(
        ErrorResponseTypes.NOT_FOUND.errorCode,
      );
    },
    120_000,
  );
});
