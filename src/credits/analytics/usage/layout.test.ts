import { expect, test } from "bun:test";
import { getEndpointModule } from "next-vibe/core/installation-modules/catalog";

import { creditReportDashboard } from "./layout";

const ids = (...args: Parameters<typeof creditReportDashboard>): string[] =>
  creditReportDashboard(...args).blocks.map(({ id }) => id);

test("the usage report holds no prices and margins, they have their own report", () => {
  const usage = ids("usage", { websiteOn: false });
  expect(usage).toEqual([
    "upstreamCostUsd",
    "activeSpenders",
    "creditsSpent",
    "answers",
    "costByDay",
    "topSpendersShort",
    "byModelShort",
    "byProviderShort",
    "byFeatureShort",
  ]);
  expect(ids("usage", { websiteOn: true })).toContain("guestShare");
  expect(ids("usage", { websiteOn: true, subscriptionUsed: true })).toContain(
    "planValueUsd",
  );
  expect(ids("margin", { websiteOn: true })).toEqual(
    expect.arrayContaining(["marginPct", "spendByFunding", "topSpenders"]),
  );
  expect(getEndpointModule(["credits", "analytics", "margin"])).toBe(
    "creditSales",
  );
});

test("one person has their own usage and no list of people", () => {
  expect(ids("usage", { websiteOn: true, person: true })).toEqual([
    "upstreamCostUsd",
    "creditsSpent",
    "answers",
    "creditsByDay",
    "byModelShort",
    "byProviderShort",
    "byFeatureShort",
  ]);
});
