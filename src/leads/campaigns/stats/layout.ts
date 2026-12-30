import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CAMPAIGN_FIGURES_ALIAS } from "../figures/constants";
import { CAMPAIGN_STATS_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: CAMPAIGN_FIGURES_ALIAS, figure },
    display,
    width,
  };
}

export const campaignDashboard: DashboardDefault = {
  dashboard: CAMPAIGN_STATS_ALIAS,
  sources: [CAMPAIGN_FIGURES_ALIAS],
  blocks: [
    block("sent", "tile", 3),
    block("openRate", "tile", 3),
    block("clickRate", "tile", 3),
    block("unsubscribed", "tile", 3),
    block("bounced", "tile", 3),
    block("failed", "tile", 3),
    block("overTime", "line", 12),
    block("problemTrend", "stacked", 6),
    block("variantTrend", "stacked", 6),
    block("byJourney", "table", 12),
    block("byStage", "table", 12),
    block("byLocale", "table", 12),
    block("topErrors", "table", 12),
    block("due", "tile", 3),
    block("oldestDue", "tile", 3),
    block("scheduled", "tile", 3),
    block("stuckClaims", "tile", 3),
  ],
};
