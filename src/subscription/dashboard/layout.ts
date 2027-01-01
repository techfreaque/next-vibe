import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { SUBSCRIPTION_FIGURES_ALIAS } from "../figures/constants";
import { SUBSCRIPTION_DASHBOARD_ALIAS } from "./constants";

const tile = (figure: string): SenseBlock => ({
  id: figure,
  source: { tool: SUBSCRIPTION_FIGURES_ALIAS, figure },
  display: "tile",
  width: 3,
});

/** The subscription overview until somebody changes it. The breakdown by
 * status can be added. */
export const subscriptionDashboard: DashboardDefault = {
  dashboard: SUBSCRIPTION_DASHBOARD_ALIAS,
  sources: [SUBSCRIPTION_FIGURES_ALIAS],
  blocks: [
    tile("active"),
    {
      ...tile("canceling"),
      steps: [{ kind: "limit", when: "above", value: 0 }],
    },
    tile("trial"),
    tile("total"),
    { ...tile("canceledWithReason"), width: 12 },
    { ...tile("cancelReasons"), display: "table", width: 12 },
    { ...tile("cancelCostly"), display: "table", width: 12 },
    { ...tile("cancelAnswers"), display: "table", width: 12 },
  ],
};
