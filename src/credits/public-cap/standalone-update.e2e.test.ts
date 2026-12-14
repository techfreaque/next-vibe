import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import definition from "./definition";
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
    "shows normal and high-demand limited phases with switch time on GET",
    async (fixture) => {
      const { page } = fixture;
      const locale = "en-US" as const;
      const { t } = scopedTranslation.scopedT(locale);
      const current = definition.GET.responseSchema.parse(
        definition.GET.examples.responses?.default,
      );
      let limited = false;
      const switchedAt = "2026-12-14T09:15:00.000Z";
      await page.route(
        `**/api/${locale}/credits/public-cap*`,
        async (route) => {
          await route.fulfill({
            json: {
              success: true,
              data: limited
                ? {
                    ...current,
                    spendToday: 600,
                    capAmount: 1000,
                    remainingToday: 400,
                    percentUsed: 60,
                    phase: "limited",
                    highDemandSwitchedAt: switchedAt,
                    recentEvents: [
                      {
                        kind: "high-demand-cap",
                        leadId: "lead-1",
                        ipHash: "",
                        model: "gpt-5",
                        cost: 5,
                        createdAt: "2026-12-14T09:30:00.000Z",
                      },
                      {
                        kind: "threshold-50",
                        leadId: "lead-1",
                        ipHash: "",
                        model: "",
                        cost: 10,
                        createdAt: switchedAt,
                      },
                    ],
                  }
                : current,
            },
          });
        },
      );
      await authAtlas(fixture, await resolveTestAdminUser());

      // Normal phase below 50%.
      await fixture.goto("/tools/credits/public-cap", locale);
      const phaseRow = page.getByTestId("public-cap-phase");
      await phaseRow.waitFor();
      expect(await phaseRow.textContent()).toContain(t("get.phaseNormal"));
      expect(await phaseRow.textContent()).toContain("50%");

      // Limited phase at/above 50% with switch timestamp and event labels.
      limited = true;
      await page.reload();
      await phaseRow.waitFor();
      const limitedText = await phaseRow.textContent();
      expect(limitedText).toContain(
        t("get.phaseLimited", { limit: String(current.highDemandDailyLimit) }),
      );
      expect(limitedText).toContain("Switched");
      await page
        .getByText(
          t("get.highDemandCap", {
            limit: String(current.highDemandDailyLimit),
          }),
          { exact: true },
        )
        .waitFor();
      await page
        .getByText(
          t("get.threshold50", {
            percent: String(Math.round(current.highDemandStartShare * 100)),
          }),
          { exact: true },
        )
        .waitFor();
    },
  );
});
