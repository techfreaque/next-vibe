import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { CONTRACT_FIGURES_ALIAS } from "../figures/constants";

export const CONTRACTS_ALIAS = "contracts" as const;

export const contractsDashboard: DashboardDefault = {
  dashboard: CONTRACTS_ALIAS,
  sources: [CONTRACT_FIGURES_ALIAS],
  blocks: [
    {
      id: "monthlyOutgoingCosts",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "monthlyOutgoingCosts" },
      display: "table",
      width: 12,
    },
  ],
};
