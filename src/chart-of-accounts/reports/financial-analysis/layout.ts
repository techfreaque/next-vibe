import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const FINANCIAL_ANALYSIS_ALIAS = "coa-financial-analysis";

export const financialAnalysisDashboard: DashboardDefault = {
  dashboard: FINANCIAL_ANALYSIS_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    ...[
      "currentRatio",
      "quickRatio",
      "grossMargin",
      "ebitda",
      "returnOnEquity",
      "cashConversionCycle",
    ].map((figure) => ({
      id: figure,
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
      display: "tile" as const,
      width: 4 as const,
      ...(figure === "quickRatio"
        ? {
            steps: [
              { kind: "limit" as const, when: "below" as const, value: 1 },
            ],
          }
        : {}),
    })),
    ...[
      "financialLiquidity",
      "financialProfitability",
      "financialDebt",
      "financialEfficiency",
      "financialDupont",
      "financialVerticalPnl",
      "financialVerticalBalance",
      "financialRisk",
    ].map((figure) => ({
      id: figure,
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
      display: "table" as const,
      width: 12 as const,
    })),
  ],
};
