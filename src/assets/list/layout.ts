import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const ASSETS_LIST_ALIAS = "assets-list" as const;

export const assetsListDashboard: DashboardDefault = {
  dashboard: ASSETS_LIST_ALIAS,
  sources: [ASSETS_LIST_ALIAS],
  blocks: [
    {
      id: "acquisitionCostByCurrency",
      source: { tool: ASSETS_LIST_ALIAS, figure: "acquisitionCostByCurrency" },
      display: "table",
      width: 12,
    },
  ],
};
