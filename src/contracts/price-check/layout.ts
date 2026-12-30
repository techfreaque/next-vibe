import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { CONTRACT_FIGURES_ALIAS } from "../figures/constants";

export const PRICE_CHECK_ALIAS = "contracts-price-check";

export const priceCheckDashboard: DashboardDefault = {
  dashboard: PRICE_CHECK_ALIAS,
  sources: [CONTRACT_FIGURES_ALIAS],
  blocks: [
    {
      id: "overpaid",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "priceCheckOverpaid" },
      display: "tile",
      width: 6,
    },
    {
      id: "underbilled",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "priceCheckUnderbilled" },
      display: "tile",
      width: 6,
    },
    {
      id: "audit",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "priceCheckAudit" },
      display: "alert",
      width: 12,
    },
    {
      id: "differences",
      source: { tool: CONTRACT_FIGURES_ALIAS, figure: "priceCheckDifferences" },
      display: "table",
      width: 12,
    },
  ],
};
