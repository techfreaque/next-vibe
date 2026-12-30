import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { PAYMENT_FIGURES_ALIAS } from "../../figures/constants";

export const LATE_CHARGES_ALIAS = "credit-control-late-charges";

function tile(figure: string, watch = false): SenseBlock {
  return {
    id: figure,
    source: { tool: PAYMENT_FIGURES_ALIAS, figure },
    display: "tile",
    width: 3,
    steps: watch ? [{ kind: "limit", when: "above", value: 0 }] : undefined,
  };
}

export const lateChargesDashboard: DashboardDefault = {
  dashboard: LATE_CHARGES_ALIAS,
  sources: [PAYMENT_FIGURES_ALIAS],
  blocks: [
    tile("lateFeesToApprove", true),
    tile("lateFeesApproved"),
    tile("lateFeesWaived"),
    tile("lateFeeOverdueInvoices", true),
  ],
};
