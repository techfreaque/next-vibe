import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PURCHASING_ORDERS_ALIAS } from "./constants";

export const purchaseOrderDashboard: DashboardDefault = {
  dashboard: PURCHASING_ORDERS_ALIAS,
  sources: [PURCHASING_ORDERS_ALIAS],
  blocks: [
    ...["ordersNeedingAttention", "ordersReadyToBill", "overdueOrders"].map(
      (figure) => ({
        id: figure,
        source: { tool: PURCHASING_ORDERS_ALIAS, figure },
        display: "tile" as const,
        width: 4 as const,
      }),
    ),
    {
      id: "orderTotalsByCurrency",
      source: {
        tool: PURCHASING_ORDERS_ALIAS,
        figure: "orderTotalsByCurrency",
      },
      display: "table",
      width: 12,
    },
  ],
};
