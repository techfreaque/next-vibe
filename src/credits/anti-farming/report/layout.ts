import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FARMING_FIGURES_ALIAS } from "../figures/constants";
import { ANTI_FARMING_REPORT_ALIAS } from "./constants";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: FARMING_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 4 : 12,
});

export const farmingDashboard: DashboardDefault = {
  dashboard: ANTI_FARMING_REPORT_ALIAS,
  sources: [FARMING_FIGURES_ALIAS],
  blocks: [
    block("blocked", "tile"),
    block("subnetAccountLimit", "tile"),
    block("subnetGuestLimit", "tile"),
    block("subnetSignupLimit", "tile"),
    block("duplicateEmail", "tile"),
    block("disposableEmail", "tile"),
    block("subnetsByBlocked", "table"),
    block("subnetsByClaims", "table"),
    block("emailDomains", "table"),
    block("thresholds", "table"),
  ],
};
