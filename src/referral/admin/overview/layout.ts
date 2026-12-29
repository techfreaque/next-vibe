import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { REFERRAL_PROGRAM_FIGURES_ALIAS } from "../figures/constants";
import { REFERRAL_OVERVIEW_ALIAS } from "./constants";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = display === "tile" ? 3 : 12,
): SenseBlock => ({
  id: figure,
  source: { tool: REFERRAL_PROGRAM_FIGURES_ALIAS, figure },
  display,
  width,
});

export const referralOverviewDashboard: DashboardDefault = {
  dashboard: REFERRAL_OVERVIEW_ALIAS,
  sources: [REFERRAL_PROGRAM_FIGURES_ALIAS],
  blocks: [
    block("clicks"),
    block("leads"),
    block("signups"),
    block("payers"),
    block("revenue"),
    block("commission"),
    block("payoutsPaid"),
    {
      ...block("openPayouts"),
      steps: [{ kind: "limit", when: "above", value: 0 }],
    },
    block("trafficOverTime", "line", 6),
    block("conversionsOverTime", "bar", 6),
    block("moneyOverTime", "bar"),
    { ...block("codes", "table"), steps: [{ kind: "top", count: 15 }] },
    block("payoutStates", "table"),
  ],
};
