import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

const endpoint = "vibe_agent_cortex_list_overview_GET";

export const cortexOverviewDashboard: DashboardDefault = {
  dashboard: endpoint,
  sources: [endpoint],
  blocks: [
    {
      id: "documentCount",
      source: { tool: endpoint, figure: "documentCount" },
      display: "tile",
      width: 4,
    },
    {
      id: "topicCounts",
      source: { tool: endpoint, figure: "topicCounts" },
      display: "table",
      width: 8,
    },
    ...["recentDocuments", "guardedPaths"].map((figure) => ({
      id: figure,
      source: { tool: endpoint, figure },
      display: "table" as const,
      width: 12 as const,
    })),
  ],
};
