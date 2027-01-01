import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type {
  SenseBlock,
  SenseStep,
} from "next-vibe/dataflow/dashboard/schema";

import { REVENUE_FIGURES_ALIAS } from "../figures/constants";
import { REVENUE_REPORT_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = 4,
  steps?: SenseStep[],
): SenseBlock {
  return {
    id: figure,
    source: { tool: REVENUE_FIGURES_ALIAS, figure },
    display,
    width,
    steps,
  };
}

const amountWarning: SenseStep = { kind: "limit", when: "above", value: 0 };

export const revenueDashboard: DashboardDefault = {
  dashboard: REVENUE_REPORT_ALIAS,
  sources: [REVENUE_FIGURES_ALIAS],
  blocks: [
    block("today", "tile", 12),
    block("grossRevenueUsd"),
    block("refundsUsd", "tile", 4, [amountWarning]),
    block("totalFees", "tile", 4, [amountWarning]),
    block("alertRefunds", "tile", 4, [amountWarning]),
    block("netRevenueUsd"),
    block("mrrUsd"),
    block("mrrBridge", "table", 6),
    block("cancellationReasons", "table", 6),
    block("observedChurn", "tile", 6),
    block("scheduledChurn", "tile", 6),
    block("retentionCohorts", "heatmap", 6),
    block("upcomingRenewals", "table", 6),
    block("settlement", "table", 12),
    block("givenBackFees", "table", 12),
    block("attention", "list", 12),
    block("checkoutConversion", "table", 12),
    block("collectionsTrend", "bar", 12),
    block("payingCustomers", "tile", 3),
    block("activeSubscriptions", "tile", 3),
    block("newSubscriptions", "tile", 3),
    block("churnedSubscriptions", "tile", 3),
    block("renewals", "tile", 3),
    block("packPurchases", "tile", 3),
    block("failedPayments", "tile", 3, [amountWarning]),
    block("disputes", "tile", 3, [amountWarning]),
    block("revenueByKind", "stacked", 6),
    block("revenueByProcessor", "stacked", 6),
    block("mrrOverTime", "area", 6),
    block("subscriptionFlow", "bar", 6),
    block("churnRate", "line", 6),
    block("churnSamples", "table", 6),
    block("byPlan", "table", 12, [{ kind: "top", count: 8 }]),
    block("byProcessor", "table", 6),
    block("byCurrency", "table", 6),
    block("recentPayments", "table", 12, [{ kind: "top", count: 10 }]),
  ],
};

export const revenueDetailBlocks: ReadonlySet<string> = new Set([
  "payingCustomers",
  "activeSubscriptions",
  "newSubscriptions",
  "churnedSubscriptions",
  "renewals",
  "packPurchases",
  "failedPayments",
  "disputes",
]);

export const revenueMrrBlocks: ReadonlySet<string> = new Set([
  "mrrBridge",
  "cancellationReasons",
  "observedChurn",
  "scheduledChurn",
  "retentionCohorts",
  "upcomingRenewals",
]);
