import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { CREDITS_PUBLIC_CAP_ALIAS } from "./constants";

function block(
  figure: string,
  display: SenseBlock["display"],
  width: SenseBlock["width"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: CREDITS_PUBLIC_CAP_ALIAS, figure },
    display,
    width,
  };
}

export const publicCapDashboard: DashboardDefault = {
  dashboard: CREDITS_PUBLIC_CAP_ALIAS,
  sources: [CREDITS_PUBLIC_CAP_ALIAS],
  blocks: [
    block("dailyBudget", "progress", 6),
    block("hourlyBudget", "progress", 6),
    block("allFreeUse", "progress", 12),
    block("capStage", "list", 12),
    block("spentCredits", "tile", 3),
    block("remainingCredits", "tile", 3),
    block("visitorLimit", "tile", 3),
    block("ipLimit", "tile", 3),
    block("stageConversions", "table", 12),
    block("spenders", "table", 6),
    block("capEvents", "table", 6),
  ],
};
