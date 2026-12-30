import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

export const PAYMENT_ESTIMATE_LIST_ALIAS = "payment-estimate-list" as const;

export const estimateListDashboard: DashboardDefault = {
  dashboard: PAYMENT_ESTIMATE_LIST_ALIAS,
  sources: [PAYMENT_ESTIMATE_LIST_ALIAS],
  blocks: [
    {
      id: "estimatePageTotal",
      source: {
        tool: PAYMENT_ESTIMATE_LIST_ALIAS,
        figure: "estimatePageTotal",
      },
      display: "table",
      width: 12,
    },
  ],
};
