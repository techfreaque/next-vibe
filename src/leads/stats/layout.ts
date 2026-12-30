import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { LEADS_STATS_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: LEADS_STATS_ALIAS, figure },
    display,
    width,
  };
}

export const leadsStatsDashboard: DashboardDefault = {
  dashboard: LEADS_STATS_ALIAS,
  sources: [LEADS_STATS_ALIAS],
  blocks: [
    block("statsTotal", "tile", 3),
    block("statsActive", "tile", 3),
    block("statsConverted", "tile", 3),
    block("statsConversionRate", "tile", 3),
    block("statsOpenRate", "tile", 3),
    block("statsClickRate", "tile", 3),
    block("statsUnsubscribeRate", "tile", 3),
    block("statsConversionFunnel", "funnel", 12),
    block("statsToday", "tile", 4),
    block("statsWeek", "tile", 4),
    block("statsMonth", "tile", 4),
    block("statsStatus", "table", 6),
    block("statsSource", "table", 6),
    block("statsTopCampaigns", "table", 6),
    block("statsTopSources", "table", 6),
    block("statsRecent", "list", 12),
    block("statsCountry", "table", 6),
    block("statsCampaignStage", "table", 6),
  ],
};
