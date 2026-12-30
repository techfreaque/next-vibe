import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const LEDGER_TREND_ALIAS = "finance-trends";

function block(
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display,
    width,
  };
}

export const ledgerTrendDashboard: DashboardDefault = {
  dashboard: LEDGER_TREND_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    block("ledgerTrendRevenue", "tile", 4),
    block("ledgerTrendExpenses", "tile", 4),
    block("ledgerTrendResult", "tile", 4),
    block("ledgerTrendSummary", "table", 12),
    block("ledgerTrendMonthly", "table", 12),
    block("ledgerTrendMovers", "table", 12),
  ],
};
