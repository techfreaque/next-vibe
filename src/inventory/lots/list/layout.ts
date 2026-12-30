import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const INVENTORY_LOTS_LIST_ALIAS = "inventory-lots-list" as const;

export const inventoryLotsDashboard: DashboardDefault = {
  dashboard: INVENTORY_LOTS_LIST_ALIAS,
  sources: [INVENTORY_LOTS_LIST_ALIAS],
  blocks: [
    {
      id: "lotValueByCurrency",
      source: { tool: INVENTORY_LOTS_LIST_ALIAS, figure: "lotValueByCurrency" },
      display: "table",
      width: 12,
    },
  ],
};
