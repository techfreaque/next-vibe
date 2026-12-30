import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const RECEIVABLES_AGING_ALIAS = "coa-receivables-aging";

export const receivablesAgingDashboard: DashboardDefault = {
  dashboard: RECEIVABLES_AGING_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "receivables-total",
      source: {
        tool: ACCOUNTING_FIGURES_ALIAS,
        figure: "receivablesAgingTotal",
      },
      display: "tile",
      width: 4,
    },
    {
      id: "receivables-by-customer",
      source: {
        tool: ACCOUNTING_FIGURES_ALIAS,
        figure: "receivablesByCustomer",
      },
      display: "table",
      width: 12,
    },
  ],
};
