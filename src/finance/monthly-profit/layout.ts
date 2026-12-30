import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const MONTHLY_PROFIT_ALIAS = "finance-monthly-profit";

export const monthlyProfitDashboard: DashboardDefault = {
  dashboard: MONTHLY_PROFIT_ALIAS,
  sources: [MONTHLY_PROFIT_ALIAS],
  blocks: [
    { id: "resultByCurrency", width: 12 },
    { id: "expenseSources", width: 12 },
    { id: "revenueAccounts", width: 6 },
    { id: "expenseAccounts", width: 6 },
    { id: "modelEstimates", width: 12 },
  ].map(({ id, width }) => ({
    id,
    source: { tool: MONTHLY_PROFIT_ALIAS, figure: id },
    display: "table",
    width: width === 6 ? 6 : 12,
  })),
};
