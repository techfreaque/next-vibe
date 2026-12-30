import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const TREASURY_DEBT_LIST_ALIAS = "treasury-debt-list";

export const treasuryDebtDashboard: DashboardDefault = {
  dashboard: TREASURY_DEBT_LIST_ALIAS,
  sources: [TREASURY_DEBT_LIST_ALIAS],
  blocks: [
    {
      id: "balancesByCurrency",
      source: { tool: TREASURY_DEBT_LIST_ALIAS, figure: "balancesByCurrency" },
      display: "table",
      width: 12,
    },
  ],
};
