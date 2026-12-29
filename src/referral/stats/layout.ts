import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { REFERRAL_FIGURES_ALIAS } from "../figures/constants";
import { REFERRAL_STATS_ALIAS } from "./constants";

const tile = (figure: string): SenseBlock => ({
  id: figure,
  source: { tool: REFERRAL_FIGURES_ALIAS, figure },
  display: "tile",
  width: 3,
});

/** A partner's own numbers until they change the blocks. */
export const referralDashboard: DashboardDefault = {
  dashboard: REFERRAL_STATS_ALIAS,
  sources: [REFERRAL_FIGURES_ALIAS],
  blocks: [
    tile("signups"),
    tile("purchaseValue"),
    tile("earned"),
    tile("available"),
  ],
};
