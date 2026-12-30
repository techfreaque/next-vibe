import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const RATIO_HISTORY_ALIAS = "ratio-history";

export const ratioHistoryDashboard: DashboardDefault = {
  dashboard: RATIO_HISTORY_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "ratios",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "ratioHistoryRatios" },
      display: "table",
      width: 12,
    },
    {
      id: "amounts",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "ratioHistoryAmounts" },
      display: "table",
      width: 12,
    },
  ],
};
