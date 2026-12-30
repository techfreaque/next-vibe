import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { OPERATIONS_FIGURES_ALIAS } from "../figures/constants";

export const OPERATIONS_SUMMARY_ALIAS = "operations-summary";

export const operationsDashboard: DashboardDefault = {
  dashboard: OPERATIONS_SUMMARY_ALIAS,
  sources: [OPERATIONS_FIGURES_ALIAS],
  blocks: [
    ...["openErrors", "failingTasks", "unhealthyConnections"].map((figure) => ({
      id: figure,
      source: { tool: OPERATIONS_FIGURES_ALIAS, figure },
      display: "tile" as const,
      width: 4 as const,
    })),
    {
      id: "operationsAttention",
      source: { tool: OPERATIONS_FIGURES_ALIAS, figure: "operationsAttention" },
      display: "list",
      width: 12,
    },
  ],
};
