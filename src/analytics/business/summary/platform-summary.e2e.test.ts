import { atlasRequest } from "next-vibe/tooling/testing/e2e/atlas-request";
import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";
import { z } from "zod";

import figuresDefinition, {
  type BusinessFiguresResponseOutput,
} from "../figures/definition";
import { scopedTranslation } from "../overview/i18n";
import definition, { type PlatformSummaryOutput } from "./definition";

type Summary = PlatformSummaryOutput["summary"];

describe("Platform summary", () => {
  const e2e = useE2E("analytics/platform-summary");
  e2e.it(
    "uses the same reporting window and amounts as the source reports and opens its acquisition drilldown",
    async (fixtures) => {
      const { page, gotoReady } = fixtures;
      const headers = await authAtlas(fixtures, await resolveTestAdminUser());
      const http = atlasRequest(headers.authorization.slice("Bearer ".length));
      const api = "/api/" + E2E_LOCALE + "/analytics/business/";
      const readSummary = async (section?: string): Promise<Summary> => {
        const answer = await http.get(api + "summary", {
          params: { profile: "home", ...(section ? { section } : {}) },
        });
        expect(answer.ok).toBe(true);
        return z
          .object({
            success: z.literal(true),
            data: definition.GET.responseSchema,
          })
          .parse(await answer.json()).data.summary;
      };
      // The same 30 days, from the source behind the business overview.
      const readFigures = async ({
        from,
        to,
      }: Summary): Promise<BusinessFiguresResponseOutput> => {
        const answer = await http.get(api + "figures", {
          params: {
            range: JSON.stringify({
              from: `${from}T00:00:00.000Z`,
              to: `${to}T23:59:59.999Z`,
            }),
          },
        });
        expect(answer.ok).toBe(true);
        return z
          .object({
            success: z.literal(true),
            data: figuresDefinition.GET.responseSchema,
          })
          .parse(await answer.json()).data;
      };
      const readAll = async () => {
        const summary = await readSummary();
        const [acquisition, money, operations, figures] = await Promise.all([
          readSummary("acquisition"),
          readSummary("money"),
          readSummary("operations"),
          readFigures(summary),
        ]);
        return { summary, acquisition, money, operations, figures };
      };
      // Other runs add accounts and payments to the same database meanwhile.
      let reports = await readAll();
      for (let attempt = 0; attempt < 5; attempt++) {
        const { kpis, attention } = await readSummary();
        if (
          JSON.stringify([kpis, attention]) ===
          JSON.stringify([reports.summary.kpis, reports.summary.attention])
        ) {
          break;
        }
        reports = await readAll();
      }
      const { summary, acquisition, money, operations, figures } = reports;
      expect(acquisition.kpis).toHaveLength(2);
      expect(money.kpis).toHaveLength(2);
      for (const tile of [...acquisition.kpis, ...money.kpis]) {
        expect(tile).toEqual(
          summary.kpis.find((metric) => metric.label === tile.label),
        );
      }
      expect(operations.kpis).toHaveLength(0);
      expect(operations.attention).toEqual(summary.attention);
      for (const [label, figure] of [
        ["get.widget.kpi.humanLeads", figures.newLeads],
        ["get.widget.kpi.signups", figures.signups],
        ["get.widget.kpi.payers", figures.payers],
        ["get.widget.kpi.revenue", figures.collected],
      ] as const) {
        const tile = summary.kpis.find((metric) => metric.label === label);
        expect(figure?.current.value).toBeDefined();
        expect(tile?.value).toBe(figure?.current.value);
        expect(tile?.previous).toBe(figure?.baseline?.value);
        if (figure?.trend) {
          expect(tile?.sparkline).toEqual(figure.trend);
        }
      }
      expect(summary.attentionAvailable).toBe(true);
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const leads = page.getByRole("button", {
        name: new RegExp(String(t("get.widget.kpi.humanLeads"))),
      });
      await gotoReady("/tools/platform-summary", () => leads.first().waitFor());
      const destination = page.waitForResponse(
        (response) =>
          endpointMethod(response.request()) === "GET" &&
          response.url().includes("/leads/analytics/acquisition"),
      );
      await leads.first().click();
      expect((await destination).ok()).toBe(true);
    },
  );
  e2e.it(
    "renders independent home metrics and recovers a timed-out revenue query on retry",
    async (fixtures) => {
      const { page, gotoReady } = fixtures;
      await authAtlas(fixtures, await resolveTestAdminUser());
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      let paused = true;
      let moneyRequests = 0;
      let held: import("playwright").Route | undefined;
      fixtures.cleanup(async () => {
        await held?.abort().catch(() => undefined);
      });
      await page.route("**/analytics/business/summary?**", async (route) => {
        const section = new URL(route.request().url()).searchParams.get(
          "section",
        );
        if (section === "money") {
          moneyRequests++;
          if (paused) {
            held = route;
            return;
          }
        }
        await route.continue();
      });
      const leads = page
        .getByRole("button", {
          name: new RegExp(String(t("get.widget.kpi.humanLeads"))),
        })
        .filter({ visible: true })
        .first();
      await gotoReady("/tools?cat=analytics", () =>
        leads.waitFor({ timeout: 20000 }),
      );
      const retry = page
        .getByRole("button", { name: t("platformSummary.retry"), exact: true })
        .filter({ visible: true })
        .first();
      await retry.waitFor({ timeout: 20000 });
      for (const key of [
        "get.widget.kpi.payers",
        "get.widget.kpi.revenue",
      ] as const) {
        const card = page
          .locator('[aria-live="polite"][aria-busy="false"]')
          .filter({
            has: page.getByText(t(key), { exact: true }),
          })
          .filter({ visible: true });
        expect(
          await card
            .getByRole("button", { name: t("platformSummary.retry") })
            .count(),
        ).toBe(1);
      }
      expect(moneyRequests).toBeGreaterThan(0);
      paused = false;
      const ready = page.waitForResponse(
        (r) =>
          endpointMethod(r.request()) === "GET" &&
          new URL(r.url()).pathname.endsWith("/analytics/business/summary") &&
          new URL(r.url()).searchParams.get("section") === "money",
      );
      await retry.click();
      expect((await ready).ok()).toBe(true);
      await held?.abort().catch(() => undefined);
      held = undefined;
      await page
        .getByRole("button", {
          name: new RegExp(String(t("get.widget.kpi.revenue"))),
        })
        .filter({ visible: true })
        .first()
        .waitFor();
      expect(moneyRequests).toBeGreaterThan(1);
    },
  );
});
