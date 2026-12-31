import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { PAYMENT_FIGURES_ALIAS } from "../../../figures/constants";
import type { PaymentFiguresResponseOutput } from "../../../figures/definition";

export const RECURRING_INVOICES_ALIAS = "recurring-invoices" as const;

function tile(figure: keyof PaymentFiguresResponseOutput): SenseBlock {
  return {
    id: figure,
    source: { tool: PAYMENT_FIGURES_ALIAS, figure },
    display: "tile",
    width: 3,
  };
}

export const recurringDashboard: DashboardDefault = {
  dashboard: RECURRING_INVOICES_ALIAS,
  sources: [PAYMENT_FIGURES_ALIAS],
  blocks: [
    tile("recurringMonthly"),
    tile("recurringRunning"),
    tile("recurringDueSoon"),
    tile("recurringOverdue"),
  ],
};
