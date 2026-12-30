import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { EXPERIMENTS_REPORT_ALIAS } from "./constants";

export const experimentsDashboard: DashboardDefault = {
  dashboard: EXPERIMENTS_REPORT_ALIAS,
  sources: [EXPERIMENTS_REPORT_ALIAS],
  blocks: [
    {
      id: "experimentPrimary",
      source: { tool: EXPERIMENTS_REPORT_ALIAS, figure: "experimentPrimary" },
      display: "table",
      width: 12,
    },
    {
      id: "experimentDaily",
      source: { tool: EXPERIMENTS_REPORT_ALIAS, figure: "experimentDaily" },
      display: "table",
      width: 12,
    },
  ],
};
