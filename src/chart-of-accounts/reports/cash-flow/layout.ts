import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";
import type { AccountingFiguresResponseOutput } from "../../figures/definition";

export const CASH_FLOW_ALIAS = "coa-cash-flow" as const;

function tile(figure: keyof AccountingFiguresResponseOutput): SenseBlock {
  return {
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display: "tile",
    width: 6,
  };
}

export const cashFlowDashboard: DashboardDefault = {
  dashboard: CASH_FLOW_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    tile("openingCash"),
    tile("closingCash"),
    {
      id: "cashFlow",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "cashFlow" },
      display: "table",
      width: 12,
    },
  ],
};
