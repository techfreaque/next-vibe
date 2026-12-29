import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CREDIT_FIGURES_ALIAS } from "../figures/constants";
import { CREDIT_USAGE_REPORT_ALIAS } from "./constants";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = display === "tile" ? 3 : 12,
): SenseBlock => ({
  id: figure,
  source: { tool: CREDIT_FIGURES_ALIAS, figure },
  display,
  width,
});

export const creditUsageDashboard: DashboardDefault = {
  dashboard: CREDIT_USAGE_REPORT_ALIAS,
  sources: [CREDIT_FIGURES_ALIAS],
  blocks: [
    block("creditsSpent"),
    block("paidShare"),
    block("spendUsd"),
    block("upstreamCostUsd"),
    block("marginUsd"),
    block("marginPct"),
    block("guestShare"),
    block("activeSpenders"),
    block("freeShare"),
    block("costedSpendUsd"),
    block("freeCostUsd"),
    block("spendByActor", "stacked", 6),
    block("spendByFunding", "stacked", 6),
    block("costVsSpend", "line"),
    block("byModel", "table"),
    block("byFeature", "table"),
    block("byProvider", "table"),
    block("topSpenders", "table"),
  ],
};
