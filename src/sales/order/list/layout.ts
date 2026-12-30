import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { SALES_ORDERS_ALIAS } from "./constants";

export const salesOrdersDashboard: DashboardDefault = {
  dashboard: SALES_ORDERS_ALIAS,
  sources: [SALES_ORDERS_ALIAS],
  blocks: [
    {
      id: "matchingOrders",
      source: { tool: SALES_ORDERS_ALIAS, figure: "matchingOrders" },
      display: "tile",
      width: 4,
    },
    {
      id: "visibleOrderValue",
      source: { tool: SALES_ORDERS_ALIAS, figure: "visibleOrderValue" },
      display: "table",
      width: 8,
    },
  ],
};
