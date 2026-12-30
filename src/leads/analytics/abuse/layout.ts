import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FUNNEL_FIGURES_ALIAS } from "../figures/constants";
import { ABUSE_REPORT_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"],
  steps?: SenseBlock["steps"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: FUNNEL_FIGURES_ALIAS, figure },
    display,
    width: display === "tile" ? 3 : 12,
    steps,
  };
}

export const abuseDashboard: DashboardDefault = {
  dashboard: ABUSE_REPORT_ALIAS,
  sources: [FUNNEL_FIGURES_ALIAS],
  blocks: [
    block("burstClusterCount", "tile", [
      { kind: "limit", when: "above", value: 0 },
    ]),
    block("burstLeads", "tile"),
    block("guestCredits", "tile"),
    block("guestSpenders", "tile"),
    block("burstTrend", "bar"),
    block("burstNetworks", "table", [{ kind: "top", count: 15 }]),
    block("guestSpendByLead", "table", [{ kind: "top", count: 10 }]),
  ],
};
