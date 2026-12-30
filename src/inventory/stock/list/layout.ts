import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { INVENTORY_STOCK_ALIAS } from "./constants";

export const stockListDashboard: DashboardDefault = {
  dashboard: INVENTORY_STOCK_ALIAS,
  sources: [INVENTORY_STOCK_ALIAS],
  blocks: [
    {
      id: "stockValueByCurrency",
      source: { tool: INVENTORY_STOCK_ALIAS, figure: "stockValueByCurrency" },
      display: "table",
      width: 12,
    },
  ],
};
