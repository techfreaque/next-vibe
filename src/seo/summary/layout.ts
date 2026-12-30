import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const PUBLISHING_SUMMARY_ALIAS = "publishing-summary";

export const publishingDashboard: DashboardDefault = {
  dashboard: PUBLISHING_SUMMARY_ALIAS,
  sources: [PUBLISHING_SUMMARY_ALIAS],
  blocks: ["threads", "savedUrls"].map((figure) => ({
    id: figure,
    source: { tool: PUBLISHING_SUMMARY_ALIAS, figure },
    display: "tile",
    width: 6,
  })),
};
