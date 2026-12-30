import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const CASH_FLOW_FORECAST_ALIAS = "cash-flow-forecast";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
  display,
  width: 12,
});

export const cashForecastDashboard: DashboardDefault = {
  dashboard: CASH_FLOW_FORECAST_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    block("forecastStartingCash", "tile"),
    block("forecastWarnings", "alert"),
    block("forecastHorizons", "table"),
    block("forecastBuckets", "table"),
  ],
};
