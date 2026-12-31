import { expect, test } from "bun:test";
import { getEndpointModule } from "next-vibe/core/installation-modules/catalog";

import { creditUsageDashboard } from "@/credits/analytics/usage/layout";

import { aiSummaryDashboard } from "./layout";

const ids = ({ blocks }: ReturnType<typeof aiSummaryDashboard>): string[] =>
  blocks.map(({ id }) => id);

test("a private installation sees no figures of public chats and community skills", () => {
  expect(ids(aiSummaryDashboard(true))).toContain("moderation");
  const closed = ids(aiSummaryDashboard(false));
  expect(closed).not.toContain("moderation");
  expect(closed).not.toContain("skills");
  expect(closed).toContain("attention");
});

test("prices and margins leave the usage report where nobody buys credits", () => {
  expect(ids(creditUsageDashboard({ websiteOn: true, creditSalesOn: true }))).toContain("marginPct");
  const closed = ids(creditUsageDashboard({ websiteOn: false, creditSalesOn: false }));
  expect(closed).toEqual([
    "upstreamCostUsd",
    "activeSpenders",
    "answers",
    "costByDay",
    "topSpendersShort",
    "byModelShort",
    "creditsSpent",
    "costVsSpend",
    "topSpenders",
    "byModel",
    "byProvider",
    "byFeature",
  ]);
});

test("one person has their own usage, but no margins and no list of people", () => {
  const { blocks } = creditUsageDashboard({
    websiteOn: true,
    creditSalesOn: true,
    person: true,
  });
  expect(blocks.map(({ id }) => id)).toEqual([
    "upstreamCostUsd",
    "creditsSpent",
    "answers",
    "creditsByDay",
    "byModelShort",
    "costVsSpend",
    "byModel",
    "byProvider",
    "byFeature",
  ]);
});

test("the tools for public content belong to the website", () => {
  for (const path of [
    ["vibe", "agent", "refusal-index", "runs"],
    ["vibe", "agent", "chat", "moderation"],
    ["vibe", "agent", "skills", "moderation"],
  ]) {
    expect(getEndpointModule(path)).toBe("website");
  }
  expect(getEndpointModule(["vibe", "agent", "skills"])).toBe("ai");
});
