import type { PGlite } from "@electric-sql/pglite";
/**
 * Credit usage report on production-shaped ledger rows:
 * - provider cost is only recorded since mid-Nov 2026, so a previous period
 *   without any costed row is "no data" (null), never "$0 cost";
 * - feature labels written in the request locale (legacy rows) fold onto the
 *   stable id new rows store, and the report labels it in the viewer's locale.
 */

import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { WEB_SEARCH_ALIAS } from "next-vibe/agent/tools/web-search/constants";
import { createEndpointLogger } from "next-vibe/logger/server";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { resolveAnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { CreditFundingType, CreditTransactionType } from "../../enum";
import { UsageActor, UsageCreditKind } from "./enum";

let pg: PGlite;

const id = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;

const win = resolveAnalyticsWindow(
  { range: AnalyticsRange.CUSTOM, from: "2026-11-15", to: "2026-11-21" },
  new Date("2026-11-22T12:00:00Z"),
);

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  const usage = CreditTransactionType.USAGE;
  const free = CreditFundingType.FREE_ALLOWANCE;
  await pg.exec(`
    INSERT INTO leads (id, business_name, country, language, source)
      VALUES ('${id(11)}', 'Fixture', 'US', 'en', 'enums.leadSource.website');
    INSERT INTO credit_wallets (id, user_id, lead_id) VALUES ('${id(1)}', NULL, '${id(11)}');
    INSERT INTO credit_transactions (wallet_id, type, amount, metadata, funding_type, model_id, feature, created_at, balance_after) VALUES
      -- previous period (Nov 8-14): real usage, no provider cost recorded yet
      ('${id(1)}', '${usage}', -500, '{"upstreamCostUsd": null}', '${free}', 'kimi-k3', NULL, '2026-11-10 10:00:00', 0),
      ('${id(1)}', '${usage}', -2, '{}', '${free}', NULL, 'Search the Web', '2026-11-10 11:00:00', 0),
      -- current period: half the usage has provider cost
      ('${id(1)}', '${usage}', -400, '{"upstreamCostUsd": 3}', '${free}', 'kimi-k3', NULL, '2026-11-18 10:00:00', 0),
      ('${id(1)}', '${usage}', -400, '{}', '${free}', 'kimi-k3', NULL, '2026-11-18 11:00:00', 0),
      ('${id(1)}', '${usage}', -1, '{}', '${free}', NULL, 'Search the Web', '2026-11-18 12:00:00', 0),
      ('${id(1)}', '${usage}', -1, '{}', '${free}', NULL, 'Im Web suchen', '2026-11-18 12:01:00', 0),
      ('${id(1)}', '${usage}', -1, '{}', '${free}', NULL, 'Rechercher sur le web', '2026-11-18 12:02:00', 0),
      ('${id(1)}', '${usage}', -1, '{}', '${free}', NULL, '${WEB_SEARCH_ALIAS}', '2026-11-19 12:00:00', 0);
  `);
}, 60_000);

afterAll(async () => {
  await pg?.close();
});

test("previous period without cost data has no cost comparison", async () => {
  const { CreditUsageReportRepository } = await import("./repository");
  const { report } = await CreditUsageReportRepository.build(win, {
    actor: UsageActor.ALL,
    creditKind: UsageCreditKind.ALL,
    includeInternal: false,
  });
  expect(report.kpis.creditsSpent.value).toBe(804);
  expect(report.kpis.creditsSpent.previous).toBe(502);
  expect(report.kpis.upstreamCostUsd.value).toBe(3);
  // Not $0: nothing was costed in the previous period.
  expect(report.kpis.upstreamCostUsd.previous).toBeNull();
  expect(report.kpis.marginUsd.previous).toBeNull();
  expect(report.kpis.marginPct.previous).toBeNull();
  expect(report.kpis.costedSpendUsd.value).toBe(4);
  expect(report.kpis.marginUsd.value).toBe(1);
  // Coverage of the previous period really was 0%.
  expect(report.kpis.costCoverage.previous).toBe(0);
  expect(await CreditUsageReportRepository.headline(win)).toEqual({
    estimatedCostUsd: report.kpis.upstreamCostUsd,
    costedUsageMarginUsd: report.kpis.marginUsd,
  });
  const unvalued = resolveAnalyticsWindow({
    range: AnalyticsRange.CUSTOM,
    from: "2026-11-10",
    to: "2026-11-10",
  });
  expect(await CreditUsageReportRepository.headline(unvalued)).toEqual({
    estimatedCostUsd: null,
    costedUsageMarginUsd: null,
  });
});

test("the overview summary uses only the totals and trend queries", async () => {
  const { db } = await import("next-vibe/database");
  const { CreditUsageReportRepository } = await import("./repository");
  const filters = {
    actor: UsageActor.ALL,
    creditKind: UsageCreditKind.ALL,
    includeInternal: false,
  };
  const { report, guestSpendUsd } = await CreditUsageReportRepository.build(
    win,
    filters,
  );
  const execute = spyOn(db, "execute");
  try {
    const summary = await CreditUsageReportRepository.summarize(win, filters);
    expect(execute).toHaveBeenCalledTimes(2);
    expect(summary).toEqual({
      kpis: report.kpis,
      spendByActor: report.spendByActor,
      spendByFunding: report.spendByFunding,
      spendByKind: report.spendByKind,
      costVsSpend: report.costVsSpend,
      guestSpendUsd,
    });
  } finally {
    execute.mockRestore();
  }
});

test("guest spend rounds the ledger total once, independently of the guest share", async () => {
  await pg.exec(`
    INSERT INTO users (id, email, password, private_name, public_name, locale)
      VALUES ('${id(12)}', 'member@synthetic-market.acme', 'x', 'Fixture', 'Fixture', 'en-GLOBAL');
    INSERT INTO credit_wallets (id, user_id, lead_id) VALUES ('${id(2)}', '${id(12)}', NULL);
    INSERT INTO credit_transactions (wallet_id, type, amount, metadata, funding_type, created_at, balance_after) VALUES
      ('${id(1)}', '${CreditTransactionType.USAGE}', -10000.6, '{}', '${CreditFundingType.FREE_ALLOWANCE}', '2026-11-25 01:00:00', 0),
      ('${id(2)}', '${CreditTransactionType.USAGE}', -9999.4, '{}', '${CreditFundingType.FREE_ALLOWANCE}', '2026-11-25 01:00:00', 0);
  `);
  const { CreditUsageReportRepository } = await import("./repository");
  const day = resolveAnalyticsWindow({
    range: AnalyticsRange.CUSTOM,
    from: "2026-11-25",
    to: "2026-11-25",
  });
  const { report, guestSpendUsd } = await CreditUsageReportRepository.build(
    day,
    {
      actor: UsageActor.ALL,
      creditKind: UsageCreditKind.ALL,
      includeInternal: false,
    },
  );
  expect(report.kpis.spendUsd.value).toBe(200);
  expect(report.kpis.guestShare.value).toBe(0.5);
  expect(guestSpendUsd.value).toBe(100.01);
});

test("legacy localized labels and the new id are one feature row, labeled in the viewer's locale", async () => {
  const { CreditUsageReportRepository } = await import("./repository");
  const { default: definition } = await import("./definition");
  const { scopedTranslation } = await import("./i18n");
  const { endpointsMeta } = await import("@/generated/endpoints/meta/de");
  const locale = "de-DE";
  const result = await CreditUsageReportRepository.getReport(
    definition.GET.requestSchema.parse({
      range: AnalyticsRange.CUSTOM,
      from: "2026-11-15",
      to: "2026-11-21",
    }),
    createEndpointLogger(false, locale),
    scopedTranslation.scopedT(locale).t,
    locale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const search = result.data.byFeature.filter(
    (row) => row.key === WEB_SEARCH_ALIAS,
  );
  expect(search).toHaveLength(1);
  expect(search[0]?.metrics.credits).toBe(4);
  expect(
    result.data.byFeature.some(
      (row) => row.key === "Im Web suchen" || row.key === "Search the Web",
    ),
  ).toBe(false);
  const titleDe = endpointsMeta.find(
    (entry) => entry.toolName === WEB_SEARCH_ALIAS,
  )?.title;
  if (titleDe === undefined) {
    return expect.unreachable("Missing German web search title");
  }
  expect(result.data.featureLabels[WEB_SEARCH_ALIAS]).toBe(titleDe);
});

test("a table says in words when the recorded cost carries no margin, and names the model", async () => {
  const { CreditFiguresRepository } = await import("../figures/repository");
  const { default: definition } = await import("../figures/definition");
  const { scopedTranslation } = await import("./i18n");
  const locale = "en-GLOBAL";
  const result = await CreditFiguresRepository.read({
    data: definition.GET.requestSchema.parse({
      figures: ["byModel", "marginPct"],
      range: { from: new Date("2026-11-15T00:00:00Z"), to: new Date("2026-11-22T00:00:00Z") },
    }),
    t: scopedTranslation.scopedT(locale).t,
    logger: createEndpointLogger(false, locale),
    locale,
  });
  if (!result.success) {
    return expect.unreachable(result.message);
  }
  // Half of the spend has a cost: the other half could turn the margin around.
  expect(result.data.marginPct?.current).toEqual({ value: null, state: "missing" });
  const row = result.data.byModel?.rows.find(({ key }) => key === "kimi-k3");
  expect(row?.cells).toMatchObject({ name: "Kimi K3", costUsd: 3, marginPct: "not enough cost data" });
});
