import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";
import { OPERATIONS_FIGURES_ALIAS } from "next-vibe/logger/figures/constants";
import { TASK_FIGURES_ALIAS } from "next-vibe/tasks/cron/figures/constants";

import { API_FIGURES_ALIAS } from "@/analytics/api-reliability/figures/constants";
import { PAGE_SPEED_FIGURES_ALIAS } from "@/analytics/web-vitals/figures/constants";
import { CREDIT_FIGURES_ALIAS } from "@/credits/analytics/figures/constants";
import { FARMING_FIGURES_ALIAS } from "@/credits/anti-farming/figures/constants";
import { ABSORBED_COST_FIGURES_ALIAS } from "@/finance/absorbed-costs/figures/constants";
import { FUNNEL_FIGURES_ALIAS } from "@/leads/analytics/figures/constants";
import { CAMPAIGN_FIGURES_ALIAS } from "@/leads/campaigns/figures/constants";
import { MAIL_FIGURES_ALIAS } from "@/messenger/messages/figures/constants";
import { REVENUE_FIGURES_ALIAS } from "@/payment/analytics/figures/constants";
import { REFERRAL_PROGRAM_FIGURES_ALIAS } from "@/referral/admin/figures/constants";
import { SUBSCRIPTION_FIGURES_ALIAS } from "@/subscription/figures/constants";
import { USER_FIGURES_ALIAS } from "@/users/figures/constants";

import { BUSINESS_FIGURES_ALIAS } from "../figures/constants";
import type { BusinessFiguresResponseOutput } from "../figures/definition";
import { BUSINESS_OVERVIEW_ALIAS } from "./constants";

function block(
  figure: keyof BusinessFiguresResponseOutput,
  width: SenseBlock["width"] = 3,
  display: SenseBlock["display"] = "tile",
  steps?: SenseBlock["steps"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: BUSINESS_FIGURES_ALIAS, figure },
    display,
    width,
    steps,
  };
}

/** The first screen of an admin until they change the blocks. */
export const businessDashboard: DashboardDefault = {
  dashboard: BUSINESS_OVERVIEW_ALIAS,
  sources: [
    BUSINESS_FIGURES_ALIAS,
    FUNNEL_FIGURES_ALIAS,
    REVENUE_FIGURES_ALIAS,
    SUBSCRIPTION_FIGURES_ALIAS,
    CREDIT_FIGURES_ALIAS,
    ABSORBED_COST_FIGURES_ALIAS,
    USER_FIGURES_ALIAS,
    REFERRAL_PROGRAM_FIGURES_ALIAS,
    CAMPAIGN_FIGURES_ALIAS,
    OPERATIONS_FIGURES_ALIAS,
    TASK_FIGURES_ALIAS,
    MAIL_FIGURES_ALIAS,
    API_FIGURES_ALIAS,
    PAGE_SPEED_FIGURES_ALIAS,
    FARMING_FIGURES_ALIAS,
  ],
  blocks: [
    block("visits"),
    block("newLeads"),
    block("signups"),
    block("payers"),
    block("collected"),
    block("aiUsage"),
    block("aiMargin", 3, "tile", [{ kind: "limit", when: "below", value: 0 }]),
    block("botShare", 3, "tile", [
      { kind: "limit", when: "above", value: 0.5 },
    ]),
    block("refusedToolCalls"),
    block("attention", 12, "list"),
    block("leadsOverTime", 6, "line"),
    block("collectedOverTime", 6, "bar"),
    block("sources", 12, "table"),
    block("referralCodes", 12, "table"),
  ],
};
