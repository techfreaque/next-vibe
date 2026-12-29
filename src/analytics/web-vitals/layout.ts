import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { WEB_VITALS_ALIAS } from "./definition";
import { PAGE_SPEED_FIGURES_ALIAS } from "./figures/constants";

export const webVitalsDashboard: DashboardDefault = {
  dashboard: WEB_VITALS_ALIAS,
  sources: [PAGE_SPEED_FIGURES_ALIAS],
  blocks: [
    {
      id: "measurements",
      source: { tool: PAGE_SPEED_FIGURES_ALIAS, figure: "measurements" },
      display: "tile",
      width: 6,
    },
    {
      id: "byPageAndMetric",
      source: { tool: PAGE_SPEED_FIGURES_ALIAS, figure: "byPageAndMetric" },
      display: "table",
      width: 12,
    },
  ],
};
