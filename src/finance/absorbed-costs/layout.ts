import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { FINANCE_ABSORBED_COSTS_ALIAS } from "./definition";
import { ABSORBED_COST_FIGURES_ALIAS } from "./figures/constants";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: ABSORBED_COST_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 3 : 12,
});

export const absorbedCostsDashboard: DashboardDefault = {
  dashboard: FINANCE_ABSORBED_COSTS_ALIAS,
  sources: [ABSORBED_COST_FIGURES_ALIAS],
  blocks: [
    block("absorbed", "tile"),
    block("attempts", "tile"),
    block("share", "tile"),
    block("unsettled", "tile"),
    block("waived", "table"),
    block("daily", "table"),
    block("byModel", "table"),
  ],
};
