import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const CREDIT_LIABILITIES_ALIAS = "finance-credit-liabilities";

export const creditLiabilitiesDashboard: DashboardDefault = {
  dashboard: CREDIT_LIABILITIES_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "balances",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "creditLiabilities" },
      display: "table",
      width: 12,
    },
  ],
};
