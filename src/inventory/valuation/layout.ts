import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { INVENTORY_FIGURES_ALIAS } from "../figures/constants";
import { INVENTORY_VALUATION_ALIAS } from "./constants";

const table = (figure: string): SenseBlock => ({
  id: figure,
  source: { tool: INVENTORY_FIGURES_ALIAS, figure },
  display: "table",
  width: 12,
});

export const valuationDashboard: DashboardDefault = {
  dashboard: INVENTORY_VALUATION_ALIAS,
  sources: [INVENTORY_FIGURES_ALIAS],
  blocks: [
    table("stockCurrencyTotals"),
    table("stockByAge"),
    table("stockProductValues"),
  ],
};
