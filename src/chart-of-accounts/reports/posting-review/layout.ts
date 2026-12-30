import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { ACCOUNTING_FIGURES_ALIAS } from "../../figures/constants";

export const POSTING_REVIEW_ALIAS = "coa-posting-review";

export const postingReviewDashboard: DashboardDefault = {
  dashboard: POSTING_REVIEW_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS],
  blocks: [
    "postingMissingLines",
    "postingInvalidLegs",
    "postingInvoiceLinks",
    "postingBillLinks",
  ].map((figure) => ({
    id: figure,
    source: { tool: ACCOUNTING_FIGURES_ALIAS, figure },
    display: "tile",
    width: 3,
  })),
};
