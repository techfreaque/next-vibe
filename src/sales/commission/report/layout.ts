import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { SALES_FIGURES_ALIAS } from "../../figures/constants";

export const COMMISSION_REPORT_ALIAS = "sales-commissions";

export const commissionDashboard: DashboardDefault = {
  dashboard: COMMISSION_REPORT_ALIAS,
  sources: [SALES_FIGURES_ALIAS],
  blocks: [
    {
      id: "commissionWarnings",
      source: { tool: SALES_FIGURES_ALIAS, figure: "commissionWarnings" },
      display: "alert",
      width: 12,
    },
    ...["commissionSummary", "commissionAttribution"].map((figure) => ({
      id: figure,
      source: { tool: SALES_FIGURES_ALIAS, figure },
      display: "table" as const,
      width: 12 as const,
    })),
  ],
};
