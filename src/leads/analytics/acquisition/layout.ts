import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FUNNEL_FIGURES_ALIAS } from "../figures/constants";
import { ACQUISITION_REPORT_ALIAS } from "./constants";
import type { ACQUISITION_FIGURES } from "./sense-results";

function block(
  figure: (typeof ACQUISITION_FIGURES)[number],
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: FUNNEL_FIGURES_ALIAS, figure },
    display,
    width,
  };
}

export const acquisitionDashboard: DashboardDefault = {
  dashboard: ACQUISITION_REPORT_ALIAS,
  sources: [FUNNEL_FIGURES_ALIAS],
  blocks: [
    block("acquisitionVisits", "tile", 3),
    block("acquisitionSignups", "tile", 3),
    block("acquisitionAutomatedSignups", "tile", 3),
    block("acquisitionPayers", "tile", 3),
    block("acquisitionVisitRate", "tile", 3),
    block("acquisitionBridge", "table", 6),
    block("acquisitionContribution", "table", 6),
    block("acquisitionConversions", "line", 12),
    block("acquisitionSources", "table", 12),
    block("acquisitionHumanLeads", "tile", 4),
    block("acquisitionBotLeads", "tile", 4),
    block("acquisitionFirstChats", "tile", 4),
    block("acquisitionLeadTrend", "bar", 4),
    block("acquisitionVisitTrend", "line", 4),
    block("acquisitionBotTrend", "bar", 4),
    block("acquisitionAgents", "table", 6),
    block("acquisitionBrowserLanguages", "table", 6),
  ],
};
