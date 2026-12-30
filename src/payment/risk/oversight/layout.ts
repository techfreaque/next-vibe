import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PAYMENT_RISK_OVERSIGHT_ALIAS } from "./constants";

export const paymentRiskDashboard: DashboardDefault = {
  dashboard: PAYMENT_RISK_OVERSIGHT_ALIAS,
  sources: [PAYMENT_RISK_OVERSIGHT_ALIAS],
  blocks: ["medianHoldDuration", "slowestHoldDuration"].map((figure) => ({
    id: figure,
    source: { tool: PAYMENT_RISK_OVERSIGHT_ALIAS, figure },
    display: "tile",
    width: 6,
  })),
};
