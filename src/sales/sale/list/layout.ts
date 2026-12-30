import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { SALES_REGISTER_ALIAS } from "./constants";

export const salesRegisterDashboard: DashboardDefault = {
  dashboard: SALES_REGISTER_ALIAS,
  sources: [SALES_REGISTER_ALIAS],
  blocks: ["registerTotals", "registerPageTotals"].map((figure) => ({
    id: figure,
    source: { tool: SALES_REGISTER_ALIAS, figure },
    display: "table",
    width: 6,
  })),
};
