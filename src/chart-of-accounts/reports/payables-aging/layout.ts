import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const PAYABLES_AGING_ALIAS = "coa-payables-aging";

export const PAYABLES_RECORD_FIGURES = [
  "approvedPayables",
  "receivedPayables",
  "disputedPayables",
] as const;

export const payablesAgingDashboard: DashboardDefault = {
  dashboard: PAYABLES_AGING_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: PAYABLES_RECORD_FIGURES.map((figure) => ({
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display: "table",
    width: 12,
  })),
};
