import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PURCHASING_FIGURES_ALIAS } from "../../figures/constants";

export const VENDOR_PERFORMANCE_ALIAS = "purchasing-vendor-performance";

export const vendorPerformanceDashboard: DashboardDefault = {
  dashboard: VENDOR_PERFORMANCE_ALIAS,
  sources: [PURCHASING_FIGURES_ALIAS],
  blocks: [
    {
      id: "supplierPerformanceRanking",
      source: {
        tool: PURCHASING_FIGURES_ALIAS,
        figure: "supplierPerformanceRanking",
      },
      display: "table",
      width: 12,
    },
    {
      id: "supplierPerformanceByMonth",
      source: {
        tool: PURCHASING_FIGURES_ALIAS,
        figure: "supplierPerformanceByMonth",
      },
      display: "table",
      width: 12,
    },
  ],
};
