import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as tableTranslation } from "next-vibe/dataflow/views/table/i18n";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import definition from "./definition";
import { scopedTranslation } from "./i18n";

describe("E2E: model catalog scan", () => {
  const e2e = useE2E("models/model-catalog-scan");
  for (const { locale, width, height } of [
    { locale: "en-US", width: 1920, height: 1080 },
    { locale: "de-DE", width: 390, height: 844 },
  ] as const) {
    e2e.it(
      `inspects changes and retries a scan in ${locale} at ${width}px`,
      async (fixture) => {
        const { page } = fixture;
        const { t } = scopedTranslation.scopedT(locale);
        const collection = collectionTranslation.scopedT(locale);
        const table = tableTranslation.scopedT(locale);
        const saved = definition.GET.responseSchema.parse(
          definition.GET.examples.responses?.default,
        );
        const { history, ...report } = saved;
        const sourceError = "Replay: provider catalog unavailable";
        const scanError = "Replay: scan failed";
        const snapshot = {
          ...report,
          report: report.report && {
            ...report.report,
            sources: [
              ...report.report.sources,
              { source: "replay-provider", ok: false, modelCount: 0, error: sourceError },
            ],
          },
        };
        let empty = true;
        let submissions = 0;

        await page.setViewportSize({ width, height });
        // Fulfill every scan request before opening the tool so neither provider nor mail runs.
        await page.route(
          `**/api/${locale}/vibe/agent/models/model-catalog-scan*`,
          (route) => {
            if (route.request().method() === "POST") {
              submissions += 1;
              if (submissions === 1) {
                return route.fulfill({
                  status: 500,
                  json: {
                    success: false,
                    message: scanError,
                    errorType: ErrorResponseTypes.INTERNAL_ERROR,
                  },
                });
              }
              return route.fulfill({
                json: {
                  success: true,
                  data: {
                    ...snapshot,
                    skipped: false,
                    scan: snapshot.scan && { ...snapshot.scan, emailedTo: [] },
                  },
                },
              });
            }
            return route.fulfill({
              json: {
                success: true,
                data: empty
                  ? { scan: null, report: null, history: [], reportText: "" }
                  : { ...snapshot, history },
              },
            });
          },
        );
        await authAtlas(fixture, await resolveTestAdminUser());
        await fixture.goto("/tools/model-catalog-scan", locale);
        const run = page.getByRole("button", { name: t("widget.runNow"), exact: true });
        await page.getByText(t("widget.empty.title"), { exact: true }).waitFor();
        expect(await run.isEnabled()).toBe(true);

        empty = false;
        await fixture.goto("/tools/model-catalog-scan", locale);
        const reportRoot = page.locator("#admin-tool-model-catalog-scan");
        const search = reportRoot.getByRole("textbox", { name: table.t("search") });
        await search.fill("no-such-model");
        await reportRoot.getByText(table.t("empty"), { exact: true }).filter({ visible: true }).waitFor();
        await search.fill("hydrogen");
        await reportRoot
          .getByRole("button", {
            name: collection.t("peekNamed", { name: "Google: Gemini 4 Hydrogen" }),
            exact: true,
          })
          .filter({ visible: true })
          .waitFor();

        for (const { section, name, detail } of [
          { section: t("widget.sections.newModels"), name: "Google: Gemini 4 Hydrogen", detail: t("widget.publishedAt") },
          { section: t("widget.sections.priceChanges"), name: "deepseek-v4.1-flash · inputTokenCost", detail: t("widget.suspect") },
          { section: t("widget.sections.missing"), name: "claude-opus-5-fast", detail: t("widget.legacy") },
          { section: t("widget.sections.deprecations"), name: "gpt-5-image-mini", detail: t("widget.expiresAt") },
          { section: t("widget.sections.sources"), name: "replay-provider", detail: sourceError },
        ]) {
          await reportRoot
            .getByRole("navigation", { name: collection.t("views") })
            .filter({ visible: true })
            .getByRole("button", { name: new RegExp(section, "u") })
            .click();
          await reportRoot
            .getByRole("button", { name: collection.t("peekNamed", { name }), exact: true })
            .filter({ visible: true })
            .click();
          const preview = page.getByRole(width < 1024 ? "dialog" : "region", { name, exact: true });
          await preview.getByText(detail, { exact: detail !== t("widget.suspect") }).waitFor();
          await page.keyboard.press("Escape");
          await preview.waitFor({ state: "hidden" });
        }
        await saveAdminReviewScreenshots(page, "model-catalog-scan", locale);

        await run.click();
        const force = page.getByLabel(t("post.fields.force.label"), { exact: true });
        const sendEmail = page.getByLabel(t("post.fields.sendEmail.label"), { exact: true });
        const submit = page.getByTestId("endpoint-submit").filter({ visible: true });
        await force.setChecked(true);
        await sendEmail.setChecked(false);
        const [request] = await Promise.all([
          page.waitForRequest(
            (candidate) =>
              candidate.method() === "POST" &&
              new URL(candidate.url()).pathname ===
                `/api/${locale}/${definition.POST.path.join("/")}`,
          ),
          submit.click(),
        ]);
        expect(request.postDataJSON()).toMatchObject({
          force: true,
          sendEmail: false,
        });
        await page.getByRole("alert").filter({ hasText: scanError }).waitFor();
        await submit.click();
        await page
          .locator("#admin-tool-model-catalog-scan-run")
          .getByRole("button", { name: collection.t("peekNamed", { name: "Google: Gemini 4 Hydrogen" }), exact: true })
          .filter({ visible: true })
          .waitFor();
        await page.getByText(t("widget.notEmailed"), { exact: false }).filter({ visible: true }).waitFor();
        expect(submissions).toBe(2);
        await saveAdminReviewScreenshots(page, "model-catalog-scan-run", locale);
      },
    );
  }
});
