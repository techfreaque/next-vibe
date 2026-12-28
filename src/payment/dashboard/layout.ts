import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { SALES_FIGURES_ALIAS } from "@/sales/figures/constants";

import { PAYMENT_FIGURES_ALIAS } from "../figures/constants";
import { PAYMENT_DASHBOARD_ALIAS } from "./constants";

const billing = (figure: string): { tool: string; figure: string } => ({
  tool: PAYMENT_FIGURES_ALIAS,
  figure,
});

/** The billing overview until somebody changes it. Sales figures can be added. */
export const paymentDashboard: DashboardDefault = {
  dashboard: PAYMENT_DASHBOARD_ALIAS,
  sources: [PAYMENT_FIGURES_ALIAS, SALES_FIGURES_ALIAS],
  blocks: [
    { id: "open", source: billing("openInvoices"), display: "tile", width: 4 },
    {
      id: "overdue",
      source: billing("overdueInvoices"),
      display: "tile",
      width: 4,
      steps: [{ kind: "limit", when: "above", value: 0 }],
    },
    { id: "bills", source: billing("unpaidBills"), display: "tile", width: 4 },
    {
      id: "drafts",
      source: billing("draftInvoices"),
      display: "tile",
      width: 6,
    },
    { id: "quotes", source: billing("sentQuotes"), display: "tile", width: 6 },
    {
      id: "recent-invoices",
      source: billing("recentInvoices"),
      display: "table",
      width: 12,
    },
    {
      id: "recent-quotes",
      source: billing("recentQuotes"),
      display: "table",
      width: 12,
    },
  ],
};
