import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { USER_FIGURES_ALIAS } from "../figures/constants";
import { USERS_STATS_ALIAS } from "./constants";

export const ACTIVITY_FIGURES = new Set([
  "activeAccounts",
  "payingUsers",
  "revenue",
  "revenuePerPayer",
  "activity",
  "byPlan",
  "bannedSignups",
  "freeBurn",
  "freeBurners",
]);

const block = (figure: string, display: SenseBlock["display"]): SenseBlock => ({
  id: figure,
  source: { tool: USER_FIGURES_ALIAS, figure },
  display,
  width: display === "tile" ? 3 : 12,
});

export const usersStatsDashboard: DashboardDefault = {
  dashboard: USERS_STATS_ALIAS,
  sources: [USER_FIGURES_ALIAS],
  blocks: [
    block("signups", "tile"),
    block("verifiedRate", "tile"),
    block("activatedRate", "tile"),
    block("paidConversion", "tile"),
    block("activeAccounts", "tile"),
    block("payingUsers", "tile"),
    block("revenue", "tile"),
    block("revenuePerPayer", "tile"),
    block("activity", "line"),
    block("byPlan", "table"),
    block("bannedSignups", "tile"),
    block("freeBurn", "tile"),
    block("freeBurners", "table"),
    block("signupOutcomes", "stacked"),
    block("milestones", "table"),
    block("byChannel", "table"),
    block("byRefCode", "table"),
    block("byLocale", "table"),
  ],
};
