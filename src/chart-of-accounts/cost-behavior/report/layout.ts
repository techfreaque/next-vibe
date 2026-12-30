import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const BREAK_EVEN_DASHBOARD_ALIAS = "coa-break-even";

export const breakEvenDashboard: DashboardDefault = {
  dashboard: BREAK_EVEN_DASHBOARD_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "status",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "breakEvenStatus" },
      display: "list",
      width: 12,
    },
    {
      id: "summary",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "breakEvenSummary" },
      display: "table",
      width: 12,
    },
    {
      id: "accounts",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "breakEvenAccounts" },
      display: "table",
      width: 12,
    },
  ],
};
