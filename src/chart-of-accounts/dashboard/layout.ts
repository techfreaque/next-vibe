import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PAYMENT_FIGURES_ALIAS } from "@/payment/figures/constants";
import { TAX_FIGURES_ALIAS } from "@/tax/figures/constants";

import { ACCOUNTING_FIGURES_ALIAS } from "../figures/constants";
import { ACCOUNTING_DASHBOARD_ALIAS } from "./constants";

/** The accounting overview until somebody changes it. Billing and tax
 * figures can be added. */
export const accountingDashboard: DashboardDefault = {
  dashboard: ACCOUNTING_DASHBOARD_ALIAS,
  sources: [ACCOUNTING_FIGURES_ALIAS, PAYMENT_FIGURES_ALIAS, TAX_FIGURES_ALIAS],
  blocks: [
    {
      id: "receivables",
      source: { tool: PAYMENT_FIGURES_ALIAS, figure: "openInvoices" },
      display: "tile",
      width: 3,
    },
    {
      id: "payables",
      source: { tool: PAYMENT_FIGURES_ALIAS, figure: "billsToPay" },
      display: "tile",
      width: 3,
    },
    {
      id: "cash",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "cashBalance" },
      display: "tile",
      width: 3,
    },
    {
      id: "profit",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "profit" },
      display: "tile",
      width: 3,
    },
    {
      id: "topCosts",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "topCosts" },
      display: "ranking",
      width: 12,
    },
    {
      id: "books",
      source: { tool: ACCOUNTING_FIGURES_ALIAS, figure: "books" },
      display: "list",
      width: 12,
    },
  ],
};
