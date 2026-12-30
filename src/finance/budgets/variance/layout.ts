import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const BUDGET_VARIANCE_ALIAS = "finance-budget-variance";

function block(figure: string, display: SenseBlock["display"]): SenseBlock {
  return {
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display,
    width: 12,
  };
}

export const budgetVarianceDashboard: DashboardDefault = {
  dashboard: BUDGET_VARIANCE_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    block("budgetVarianceAlerts", "alert"),
    block("planAndActual", "table"),
    block("budgetVarianceAccounts", "table"),
    block("budgetVarianceMonths", "table"),
  ],
};
