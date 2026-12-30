import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const DIMENSIONS_REPORT_ALIAS = "coa-dimensions-report";

export const dimensionsDashboard: DashboardDefault = {
  dashboard: DIMENSIONS_REPORT_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "dimension-results",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "resultByDimension" },
      display: "table",
      width: 12,
    },
  ],
};
