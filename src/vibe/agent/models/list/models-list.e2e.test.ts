/**
 * E2E: model browser tool page — real browser against the running server.
 * Static catalogue (no provider calls), so no fixtures.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { IntelligenceLevel } from "../../skills/enum";
import modelsListEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = modelsListEndpoints.GET;

describe("E2E: model browser", () => {
  const e2e = useE2E("vibe/agent/models/list");
  const { t } = scopedTranslation.scopedT(defaultLocale);

  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(`filters the admin catalog in ${locale}`, async (fixture) => {
      const { page } = fixture;
      const { t: label } = scopedTranslation.scopedT(locale);
      await authAtlas(fixture, await resolveTestAdminUser());
      await fixture.goto("/tools/models", locale);
      const images = page.getByRole("tab", {
        name: new RegExp(`^${label("enums.modelType.image")}`),
      });
      await images.click();
      await page.locator('[role="tab"][aria-selected="true"]').waitFor();
      expect(await images.getAttribute("aria-selected")).toBe("true");
      await saveAdminReviewScreenshots(page, "models", locale);
      const uncensored = await fixture.capture(endpoint, async () => {
        await page
          .getByRole("combobox", {
            name: label("get.fields.contentLevel.label"),
            exact: true,
          })
          .click();
        await page
          .getByRole("option", { name: label("enums.content.uncensored") })
          .first()
          .click();
      });
      expect(uncensored.response.success).toBe(true);
      const clear = page.getByRole("button", {
        name: label("get.browser.clearFilters"),
        exact: true,
      });
      await clear.click();
      await clear.waitFor({ state: "hidden" });
      expect(await page.getByRole("tab").count()).toBeGreaterThan(1);
    });
  }

  e2e.it(
    "lists every model type on load, then narrows to image models",
    async ({ open, page, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      const loaded = await form.firstCall();
      expect(
        loaded.response.success,
        JSON.stringify(loaded.response).slice(0, 500),
      ).toBe(true);
      if (!loaded.response.success) return;
      expect(loaded.response.data.models).toHaveLength(
        loaded.response.data.totalCount,
      );
      const allTypes = new Set(loaded.response.data.models.map((m) => m.type));
      expect(allTypes.size).toBeGreaterThan(1);
      // No raw validation error on first paint
      expect(await form.alert.count()).toBe(0);

      const { models } = loaded.response.data;
      const image = models.find(({ type }) => type === "image");
      expect(image).toBeDefined();
      await page
        .getByRole("tab", { name: new RegExp(`^${t("enums.modelType.image")}`) })
        .click();
      await page
        .getByText(image?.name ?? "", { exact: true })
        .first()
        .waitFor({ state: "visible" });
    },
  );

  e2e.it(
    "shows the empty state when no model matches the search",
    async ({ open, page, loginAs }) => {
      await loginAs(await resolveTestAdminUser());
      const form = await open(endpoint);
      await form.firstCall();
      const intelligence = IntelligenceLevel.BRILLIANT;
      const intelligenceCall = form.nextCall();
      await form.fill({ intelligence });
      expect((await intelligenceCall).requestBody).toMatchObject({ intelligence });
      const query = "e2e-no-such-model-zzz";
      const searchCall = form.nextCall();
      await form.fill({ query });
      const result = await searchCall;
      expect(result.requestBody).toMatchObject({ intelligence, query });
      expect(result.response.success).toBe(true);
      if (!result.response.success) return;
      expect(result.response.data.models).toEqual([]);
      await page
        .getByText(t("get.browser.emptyTitle"), { exact: true })
        .first()
        .waitFor({ state: "visible" });
    },
  );
});
