import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

export const STORAGE_USAGE_ALIAS = "storage-usage";

const blocks = [
  ["storageSnapshot", "table", 12],
  ["storageDuplicates", "list", 12],
  ["storageQuota", "list", 12],
  ["storageCostNow", "tile", 3],
  ["storageGrowthAverage", "tile", 3],
  ["storageProjectedBytes", "tile", 3],
  ["storageProjectedCost", "tile", 3],
  ["storageGrowth", "table", 12],
  ["storageLargestFiles", "table", 12],
] as const satisfies readonly [
  string,
  SenseBlock["display"],
  SenseBlock["width"],
][];

export const storageUsageDashboard: DashboardDefault = {
  dashboard: STORAGE_USAGE_ALIAS,
  sources: [STORAGE_USAGE_ALIAS],
  blocks: blocks.map(([figure, display, width]) => ({
    id: figure,
    source: { tool: STORAGE_USAGE_ALIAS, figure },
    display,
    width,
  })),
};
