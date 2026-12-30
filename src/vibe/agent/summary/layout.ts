import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const AI_SUMMARY_ALIAS = "ai-admin-summary";

export const aiSummaryDashboard: DashboardDefault = {
  dashboard: AI_SUMMARY_ALIAS,
  sources: [AI_SUMMARY_ALIAS],
  blocks: [
    {
      id: "moderation",
      source: { tool: AI_SUMMARY_ALIAS, figure: "moderation" },
      display: "list",
      width: 12,
    },
    ...["conversations", "models", "providers", "skills"].map((figure) => ({
      id: figure,
      source: { tool: AI_SUMMARY_ALIAS, figure },
      display: "tile" as const,
      width: 3 as const,
    })),
  ],
};
