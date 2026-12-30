import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const TIME_OFF_BALANCE_ALIAS = "hr-time-off-balance";
export const BALANCES_PAGE_SIZE = 1000;
export const FIRST_BALANCE_YEAR = 2000;
export const LAST_BALANCE_YEAR = 2100;

export const timeOffBalanceDashboard: DashboardDefault = {
  dashboard: TIME_OFF_BALANCE_ALIAS,
  sources: [TIME_OFF_BALANCE_ALIAS],
  blocks: [
    {
      id: "leaveBalances",
      source: { tool: TIME_OFF_BALANCE_ALIAS, figure: "leaveBalances" },
      display: "table",
      width: 12,
    },
  ],
};
