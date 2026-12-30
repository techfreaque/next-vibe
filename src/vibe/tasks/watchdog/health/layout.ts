import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { TASK_WATCHDOG_HEALTH_ALIAS } from "../constants";

export const watchdogDashboard: DashboardDefault = {
  dashboard: TASK_WATCHDOG_HEALTH_ALIAS,
  sources: [TASK_WATCHDOG_HEALTH_ALIAS],
  blocks: [
    "creditsToday",
    "creditsCap",
    "runningCount",
    "incidentCount",
    "recentFailureCount",
  ].map((figure) => ({
    id: figure,
    source: { tool: TASK_WATCHDOG_HEALTH_ALIAS, figure },
    display: "tile" as const,
    width: 3 as const,
  })),
};
