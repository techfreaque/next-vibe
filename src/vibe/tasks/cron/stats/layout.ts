import type { DashboardDefault } from "../../../dataflow/dashboard/repository";
import { CRON_STATS_ALIAS } from "./constants";

const trends = [
  ["runsOverTime", "stacked", 12],
  ["failuresOverTime", "stacked", 12],
  ["successOverTime", "bar", 4],
  ["medianOverTime", "bar", 4],
  ["slowOverTime", "bar", 4],
] as const;

export const TREND_FIGURES = new Set<string>(trends.map(([figure]) => figure));

export const cronStatsDashboard: DashboardDefault = {
  dashboard: CRON_STATS_ALIAS,
  sources: [CRON_STATS_ALIAS],
  blocks: [
    {
      id: "watchdogStatus",
      source: { tool: CRON_STATS_ALIAS, figure: "watchdogStatus" },
      display: "alert",
      width: 12,
    },
    ...["attentionCount", "healthyCount"].map((figure) => ({
      id: figure,
      source: { tool: CRON_STATS_ALIAS, figure },
      display: "tile" as const,
      width: 6 as const,
    })),
    {
      id: "taskStates",
      source: { tool: CRON_STATS_ALIAS, figure: "taskStates" },
      display: "table",
      width: 12,
    },
    ...[
      "runs",
      "failedRuns",
      "successRate",
      "tasksFailed",
      "medianDuration",
      "slowRuns",
    ].map((figure) => ({
      id: figure,
      source: { tool: CRON_STATS_ALIAS, figure },
      display: "tile" as const,
      width: 4 as const,
    })),
    ...trends.map(([figure, display, width]) => ({
      id: figure,
      source: { tool: CRON_STATS_ALIAS, figure },
      display,
      width,
    })),
  ],
};
