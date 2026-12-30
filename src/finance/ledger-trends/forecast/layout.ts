import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const LEDGER_FORECAST_ALIAS = "finance-forecast";

const block = (
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"] = 12,
): SenseBlock => ({
  id: figure,
  source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
  display,
  width,
});

export const ledgerForecastDashboard: DashboardDefault = {
  dashboard: LEDGER_FORECAST_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    block("ledgerForecastNotes", "table"),
    block("ledgerForecastRevenue", "tile", 4),
    block("ledgerForecastExpenses", "tile", 4),
    block("ledgerForecastResult", "tile", 4),
    block("ledgerForecastHistory", "table"),
    block("ledgerForecastMonths", "table"),
  ],
};
