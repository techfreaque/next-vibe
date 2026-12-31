import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";
import type { AccountingFiguresResponseOutput } from "../../figures/definition";

export const EQUITY_CHANGES_ALIAS = "coa-equity-changes" as const;

function tile(figure: keyof AccountingFiguresResponseOutput): SenseBlock {
  return {
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display: "tile",
    width: 3,
  };
}

export const equityDashboard: DashboardDefault = {
  dashboard: EQUITY_CHANGES_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    tile("equity"),
    tile("equityIncome"),
    tile("capitalMovements"),
    tile("dividends"),
  ],
};
