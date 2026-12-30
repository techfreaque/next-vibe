import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const PAYABLES_AGING_ALIAS = "coa-payables-aging";

export const payablesAgingDashboard: DashboardDefault = {
  dashboard: PAYABLES_AGING_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "approved-bills",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "approvedPayables" },
      display: "table",
      width: 12,
    },
    {
      id: "received-bills",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "receivedPayables" },
      display: "table",
      width: 12,
    },
    {
      id: "disputed-bills",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "disputedPayables" },
      display: "table",
      width: 12,
    },
  ],
};
