import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { REFERRAL_PROGRAM_FIGURES_ALIAS } from "../figures/constants";
import { REFERRAL_CODE_REPORT_ALIAS } from "./constants";

const block = (
  figure: string,
  display: SenseBlock["display"] = "tile",
  width: SenseBlock["width"] = 3,
  extras: Partial<SenseBlock> = {},
): SenseBlock => ({
  id: figure,
  source: { tool: REFERRAL_PROGRAM_FIGURES_ALIAS, figure },
  display,
  width,
  ...extras,
});

export const referralCodeDashboard: DashboardDefault = {
  dashboard: REFERRAL_CODE_REPORT_ALIAS,
  sources: [REFERRAL_PROGRAM_FIGURES_ALIAS],
  blocks: [
    block("balanceCheck", "alert", 12),
    block("balanceFree", "tile", 3, {
      steps: [{ kind: "limit", when: "below", value: 10 }],
    }),
    block("balanceOpen", "tile", 3, {
      steps: [{ kind: "limit", when: "above", value: 0 }],
    }),
    block("balanceConfirmed"),
    block("balancePaidOut"),
    block("clicks", "tile", 4),
    block("leads", "tile", 4),
    block("signups", "tile", 4),
    block("payers", "tile", 4),
    block("revenue", "tile", 4),
    block("commission", "tile", 4),
    block("conversionFunnel", "funnel", 6),
    block("conversionsOverTime", "bar", 6),
    block("moneyOverTime", "bar", 12),
    block("commissionByLevel", "table", 12),
    block("referredAccounts", "table", 12, { preview: 15 }),
    block("partnerPayouts", "table", 12),
  ],
};
