import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import { OPERATIONS_FIGURES_ALIAS } from "next-vibe/logger/figures/constants";

import { OPS_ERROR_COUNTS_ALIAS } from "./definition";

export const opsErrorDashboard: DashboardDefault = {
  dashboard: OPS_ERROR_COUNTS_ALIAS,
  sources: [OPERATIONS_FIGURES_ALIAS],
  blocks: ["unresolved", "recentUnresolved"].map((figure) => ({
    id: figure,
    source: { tool: OPERATIONS_FIGURES_ALIAS, figure },
    display: "tile",
    width: 6,
  })),
};
