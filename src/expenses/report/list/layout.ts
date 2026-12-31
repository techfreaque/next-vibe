import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { EXPENSE_FIGURES_ALIAS } from "../../figures/constants";
import { EXPENSE_REPORTS_ALIAS } from "./constants";

export const openRepaymentsDashboard: DashboardDefault = {
  dashboard: EXPENSE_REPORTS_ALIAS,
  sources: [EXPENSE_FIGURES_ALIAS],
  blocks: [
    {
      id: "openRepaymentsTotal",
      source: { tool: EXPENSE_FIGURES_ALIAS, figure: "openRepaymentsTotal" },
      display: "tile",
      width: 4,
    },
    {
      id: "openRepaymentsByEmployee",
      source: {
        tool: EXPENSE_FIGURES_ALIAS,
        figure: "openRepaymentsByEmployee",
      },
      display: "table",
      width: 8,
    },
  ],
};
