import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const ASSET_TAX_PLAN_ALIAS = "assets-tax-plan-list" as const;

export const TAX_PLAN_FIGURES = [
  "taxPlanBook",
  "taxPlanTax",
  "taxPlanDifference",
  "taxPlanConfigured",
] as const;

export const taxPlanDashboard: DashboardDefault = {
  dashboard: ASSET_TAX_PLAN_ALIAS,
  sources: [ASSET_TAX_PLAN_ALIAS],
  blocks: TAX_PLAN_FIGURES.map((figure) => ({
    id: figure,
    source: { tool: ASSET_TAX_PLAN_ALIAS, figure },
    display: "tile",
    width: 3,
  })),
};
