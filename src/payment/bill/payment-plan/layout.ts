import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const PAYMENT_PLAN_ALIAS = "payment-plan" as const;

export const paymentPlanDashboard: DashboardDefault = {
  dashboard: PAYMENT_PLAN_ALIAS,
  sources: [PAYMENT_PLAN_ALIAS],
  blocks: (["planTotals", "planDays"] as const).map((figure) => ({
    id: figure,
    source: { tool: PAYMENT_PLAN_ALIAS, figure },
    display: "table",
    width: 12,
  })),
};
