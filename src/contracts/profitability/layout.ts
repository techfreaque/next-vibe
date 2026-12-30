import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { CONTRACT_FIGURES_ALIAS } from "../figures/constants";

export const CONTRACT_PROFITABILITY_ALIAS = "contracts-profitability";

export const contractProfitabilityDashboard: DashboardDefault = {
  dashboard: CONTRACT_PROFITABILITY_ALIAS,
  sources: [CONTRACT_FIGURES_ALIAS],
  blocks: [
    {
      id: "revenue",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "profitabilityRevenue" },
      display: "tile",
      width: 4,
    },
    {
      id: "cost",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "profitabilityCost" },
      display: "tile",
      width: 4,
    },
    {
      id: "margin",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "profitabilityMargin" },
      display: "tile",
      width: 4,
    },
    {
      id: "contracts",
      source: {
        tool: CONTRACT_FIGURES_ALIAS,
        figure: "profitabilityContracts",
      },
      display: "table",
      width: 12,
    },
  ],
};
