import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const ASSET_LIFECYCLE_LIST_ALIAS = "assets-lifecycle-list" as const;

export const assetLifecycleDashboard: DashboardDefault = {
  dashboard: ASSET_LIFECYCLE_LIST_ALIAS,
  sources: [ASSET_LIFECYCLE_LIST_ALIAS],
  blocks: ["lifecycleAmounts", "lifecycleGainOrLoss"].map((figure) => ({
    id: figure,
    source: { tool: ASSET_LIFECYCLE_LIST_ALIAS, figure },
    display: "table",
    width: 6,
  })),
};
