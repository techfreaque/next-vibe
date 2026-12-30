import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { BANK_FIGURES_ALIAS } from "../figures/constants";

export const BANK_LIST_ALIAS = "bank-statement-lines";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
): SenseBlock => ({
  id: figure,
  source: { tool: BANK_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 4 : 12,
});

export const bankDashboard: DashboardDefault = {
  dashboard: BANK_LIST_ALIAS,
  sources: [BANK_FIGURES_ALIAS],
  blocks: [
    block("open"),
    block("matched"),
    block("total"),
    block("progress", "progress"),
    block("filteredTransactions"),
    block("bankOpening"),
    block("ledgerOpening"),
    block("openingDifference"),
    block("bankClosing"),
    block("ledgerClosing"),
    block("closingDifference"),
    block("statementNet"),
    block("accountOverview", "table"),
  ],
};
