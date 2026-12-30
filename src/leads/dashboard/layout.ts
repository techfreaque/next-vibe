import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { LEADS_DASHBOARD_ALIAS } from "./constants";

function block(figure: string, display: SenseBlock["display"]): SenseBlock {
  return {
    id: figure,
    source: { tool: LEADS_DASHBOARD_ALIAS, figure },
    display,
    width: display === "tile" ? 3 : 12,
  };
}

export const leadsDashboard: DashboardDefault = {
  dashboard: LEADS_DASHBOARD_ALIAS,
  sources: [LEADS_DASHBOARD_ALIAS],
  blocks: [
    block("humanLeads", "tile"),
    block("signups", "tile"),
    block("payers", "tile"),
    block("flaggedNetworks", "tile"),
    block("acquisitionAttention", "list"),
    block("recentIdentifiedLeads", "list"),
  ],
};
