import { scopedTranslation as senseTranslation } from "next-vibe/dataflow/dashboard/i18n";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import definition from "./definition";
import { publicCapFigures } from "./figures";
import { publicCapDashboard } from "./layout";
import { scopedTranslation } from "./i18n";

describe("E2E: update the free-tier cap", () => {
  const e2e = useE2E("credits/public-cap");
  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(
      `loads the saved limits and submits an exact amount in ${locale}`,
      async (fixture) => {
        const { page } = fixture;
        const { t } = scopedTranslation.scopedT(locale);
        const current = definition.GET.responseSchema.parse(
          definition.GET.examples.responses?.default,
        );
        const fixtureCap = 734;
        const updatedCap = 25_000;
        const message = t("repository.capUpdated", { capAmount: updatedCap });

        // The free-tier cap is shared with every Atlas visitor. Keep this browser's changes isolated.
        await page.route(
          `**/api/${locale}/credits/public-cap*`,
          async (route) => {
            if (route.request().method() === "POST") {
              await route.fulfill({
                json: { success: true, data: { message } },
              });
              return;
            }
            await route.fulfill({
              json: {
                success: true,
                data: { ...current, capAmount: fixtureCap },
              },
            });
          },
        );
        await authAtlas(fixture, await resolveTestAdminUser());
        await fixture.goto("/tools/credits/public-cap/POST", locale);
        const cap = page.getByLabel(t("post.capAmount.label"), { exact: true });
        await cap.waitFor();
        expect(await cap.inputValue()).toBe(String(fixtureCap));
        expect(
          await page
            .getByLabel(t("post.perLeadCap.label"), { exact: true })
            .inputValue(),
        ).toBe(String(current.perLeadCap));
        await cap.fill(String(updatedCap));
        await saveAdminReviewScreenshots(
          page,
          "credits_public-cap_POST",
          locale,
        );
        const [request] = await Promise.all([
          page.waitForRequest(
            (request) =>
              request.method() === "POST" &&
              new URL(request.url()).pathname ===
                `/api/${locale}/credits/public-cap`,
          ),
          page.getByTestId("endpoint-submit").filter({ visible: true }).click(),
        ]);
        expect(request.postDataJSON()).toMatchObject({ capAmount: updatedCap });
        await page.getByText(message, { exact: true }).waitFor();
      },
    );
  }

  e2e.it(
    "shows the hourly slot stage, switch time, conversion table and event labels on GET",
    async (fixture) => {
      const { page } = fixture;
      const locale = "en-US" as const;
      const { t } = scopedTranslation.scopedT(locale);
      const current = definition.GET.responseSchema.parse(
        definition.GET.examples.responses?.default,
      );
      const { t: senseT } = senseTranslation.scopedT(locale);
      const range = {
        from: new Date("2026-12-08T00:00:00.000Z"),
        to: new Date("2026-12-15T00:00:00.000Z"),
      };
      let limited = false;
      const switchedAt = "2026-12-14T09:15:00.000Z";
      await page.route(
        `**/api/${locale}/credits/public-cap*`,
        async (route) => {
          const cap = limited
            ? {
                ...current,
                stage: "limited" as const,
                slotSpend: 80,
                slotPressurePercent: 75.2,
                stageSwitchedAt: new Date(switchedAt),
                recentEvents: [
                  {
                    kind: "tier-limit",
                    leadId: "lead-1",
                    ipHash: "",
                    model: "gpt-5",
                    cost: 5,
                    createdAt: new Date("2026-12-14T09:30:00.000Z"),
                  },
                  {
                    kind: "stage-limited",
                    leadId: "lead-1",
                    ipHash: "",
                    model: "",
                    cost: 10,
                    createdAt: new Date(switchedAt),
                  },
                ],
              }
            : { ...current, stageSwitchedAt: null };
          const figures = publicCapFigures(cap, locale, undefined, range);
          const blocks = publicCapDashboard.blocks.map((block) => {
            const figure = Object.entries(figures).find(([key]) => key === block.id)?.[1];
            const field = Object.entries(definition.GET.fields.children).find(([key]) => key === block.id)?.[1];
            return {
              ...block,
              heading: field && "label" in field && field.label ? t(field.label) : block.id,
              result: figure ?? null,
            };
          });
          await route.fulfill({
            json: {
              success: true,
              data: {
                ...cap,
                view: {
                  dashboard: publicCapDashboard.dashboard,
                  blocks,
                  companyId: null,
                  title: t("get.container.title"),
                  origin: "default",
                  canShare: false,
                  period: null,
                  range: { from: range.from.toISOString(), to: range.to.toISOString() },
                  actions: [],
                  links: [],
                },
              },
            },
          });
        },
      );
      await authAtlas(fixture, await resolveTestAdminUser());

      // Prompt stage: thresholds hint, no switch time yet.
      await fixture.goto("/tools/credits/public-cap", locale);
      const stage = page.locator('[data-sense-block="capStage"]');
      const funnel = page.locator('[data-sense-block="stageConversions"]');
      const events = page.locator('[data-sense-block="capEvents"]');
      await stage.getByText(t("get.stages.prompt"), { exact: true }).waitFor();
      await stage.getByText("Prompts at 50%", { exact: false }).waitFor();
      await funnel.getByRole("table").filter({ visible: true }).waitFor();

      limited = true;
      await page.getByRole("combobox", { name: senseT("view.period") }).click();
      await page.getByRole("option", { name: senseT("view.periods.last-month") }).click();
      await stage.getByText(t("get.stages.limited"), { exact: true }).waitFor();
      await stage.getByText("Stage since", { exact: false }).waitFor();
      await events.getByText(t("get.tierLimit"), { exact: false }).filter({ visible: true }).waitFor();
      await events.getByText(t("get.stageLimited"), { exact: true }).filter({ visible: true }).waitFor();
    },
  );
});
