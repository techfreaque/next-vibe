import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { TAX_FIGURES_ALIAS, TAX_REPORT_TOOL } from "../figures/constants";
import type { TaxFiguresResponseOutput } from "../figures/definition";

const TILES = [
  "salesTax",
  "taxableSales",
  "purchaseTax",
  "taxablePurchases",
] as const satisfies readonly (keyof TaxFiguresResponseOutput)[];

export const taxReportDashboard: DashboardDefault = {
  dashboard: TAX_REPORT_TOOL,
  sources: [TAX_FIGURES_ALIAS],
  blocks: TILES.map((figure) => ({
    id: figure,
    source: { tool: TAX_FIGURES_ALIAS, figure },
    display: "tile",
    width: 3,
  })),
};
