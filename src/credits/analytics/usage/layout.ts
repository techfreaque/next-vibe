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

/** Prices, margins and what people bought: nothing to see where nobody buys. */
const SALES_FIGURES: ReadonlySet<string> = new Set([
  "paidShare",
  "spendUsd",
  "marginUsd",
  "marginPct",
  "freeShare",
  "costedSpendUsd",
  "freeCostUsd",
  "spendByFunding",
  "costVsSpend",
]);
/** People without an account, who only come through the public website. */
const GUEST_FIGURES: ReadonlySet<string> = new Set([
  "guestShare",
  "spendByActor",
]);

export function creditUsageDashboard({
  websiteOn,
  creditSalesOn,
}: {
  websiteOn: boolean;
  creditSalesOn: boolean;
}): DashboardDefault {
  return {
    ...fullDashboard,
    blocks: fullDashboard.blocks.filter(
      ({ id }) =>
        (creditSalesOn || !SALES_FIGURES.has(id)) &&
        (websiteOn || !GUEST_FIGURES.has(id)),
    ),
  };
}

const fullDashboard: DashboardDefault = {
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
