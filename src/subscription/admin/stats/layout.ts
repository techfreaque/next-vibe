import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { SUBSCRIPTION_ADMIN_STATS_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = 3,
): SenseBlock {
  return {
    id: figure,
    source: { tool: SUBSCRIPTION_ADMIN_STATS_ALIAS, figure },
    display,
    width,
  };
}

export const subscriptionAdminStatsDashboard: DashboardDefault = {
  dashboard: SUBSCRIPTION_ADMIN_STATS_ALIAS,
  sources: [SUBSCRIPTION_ADMIN_STATS_ALIAS],
  blocks: [
    block("activeCount"),
    block("pastDueCount"),
    block("trialingCount"),
    block("canceledCount"),
    block("churnRate"),
    block("monthlyCount"),
    block("yearlyCount"),
    block("yearlyRevenuePct"),
    block("totalPurchased"),
    block("totalSpent"),
    block("spentFromFree"),
    block("packsSold"),
    block("avgPackSize"),
    block("totalReferrals"),
    block("conversionRate"),
    block("totalEarned"),
    block("pendingPayouts"),
    block("mrr"),
    block("arr"),
    block("totalRevenue"),
    block("avgOrderValue"),
    block("revenueChart", "bar", 6),
    block("subscriptionChart", "bar", 6),
  ],
};

export const legacyRevenueBlocks: ReadonlySet<string> = new Set([
  "mrr",
  "arr",
  "totalRevenue",
  "avgOrderValue",
  "revenueChart",
  "subscriptionChart",
]);
