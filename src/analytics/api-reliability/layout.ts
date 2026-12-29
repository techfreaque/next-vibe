import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { V1_REQUEST_OUTCOMES_ALIAS } from "@/v1/request-outcomes/constants";

import { API_FIGURES_ALIAS } from "./figures/constants";

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: API_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 3 : 12,
});

export const apiReliabilityDashboard: DashboardDefault = {
  dashboard: V1_REQUEST_OUTCOMES_ALIAS,
  sources: [API_FIGURES_ALIAS],
  blocks: [
    block("requests", "tile"),
    block("successRate", "tile"),
    block("medianLatency", "tile"),
    block("slowRequests", "tile"),
    block("medianFirstToken", "tile"),
    block("firstToken", "tile"),
    block("credits", "tile"),
    block("byModel", "table"),
    block("byKey", "table"),
    block("byFailure", "table"),
  ],
};
