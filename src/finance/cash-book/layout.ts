import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "@/chart-of-accounts/figures/constants";

export const CASH_BOOK_ALIAS = "cash-book";

export const cashBookDashboard: DashboardDefault = {
  dashboard: CASH_BOOK_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    {
      id: "cashDeskBalance",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "cashDeskBalance" },
      display: "tile",
      width: 12,
    },
  ],
};
