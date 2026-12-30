import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { BUSINESS_FIGURES_ALIAS } from "../figures/constants";
import type { PlatformSummaryInput } from "./definition";

export const PLATFORM_SUMMARY_ALIAS = "platform-summary" as const;

function tile(
  figure: string,
  tool: string = BUSINESS_FIGURES_ALIAS,
): SenseBlock {
  return { id: figure, source: { tool, figure }, display: "tile", width: 3 };
}

const activity: SenseBlock = {
  id: "platformRecent",
  source: { tool: PLATFORM_SUMMARY_ALIAS, figure: "platformRecent" },
  display: "list",
  width: 12,
};

const attention: SenseBlock = {
  id: "platformAttention",
  source: { tool: PLATFORM_SUMMARY_ALIAS, figure: "platformAttention" },
  display: "list",
  width: 12,
};

const metrics: SenseBlock = {
  id: "platformMetrics",
  source: { tool: PLATFORM_SUMMARY_ALIAS, figure: "platformMetrics" },
  display: "table",
  width: 12,
};

const acquisition = [tile("newLeads"), tile("signups")];
const money = [tile("payers"), tile("collected")];
const usage = [
  tile("platformCost", PLATFORM_SUMMARY_ALIAS),
  tile("platformMargin", PLATFORM_SUMMARY_ALIAS),
];

export function platformSummaryDashboard(
  section?: PlatformSummaryInput["section"],
  profile?: PlatformSummaryInput["profile"],
): DashboardDefault {
  const sections = {
    acquisition,
    money,
    usage,
    activity: [activity],
    operations: [attention],
    payments: [metrics, attention, activity],
    referral: [metrics, attention],
    instances: [metrics, attention],
    credits: [metrics],
    subscriptions: [metrics],
    messenger: [metrics],
    companies: [metrics],
  };
  return {
    dashboard: PLATFORM_SUMMARY_ALIAS,
    sources: [BUSINESS_FIGURES_ALIAS, PLATFORM_SUMMARY_ALIAS],
    blocks: section
      ? sections[section]
      : profile === "home"
        ? [...acquisition, ...money, ...usage, attention, activity]
        : [...acquisition, ...money],
  };
}
