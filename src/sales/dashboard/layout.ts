import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PAYMENT_FIGURES_ALIAS } from "@/payment/figures/constants";

import { SALES_FIGURES_ALIAS } from "../figures/constants";
import { SALES_DASHBOARD_ALIAS } from "./constants";

const sales = (figure: string): { tool: string; figure: string } => ({
  tool: SALES_FIGURES_ALIAS,
  figure,
});
const anyWaiting = { kind: "limit", when: "above", value: 0 } as const;

/** The sales overview until somebody changes it: work first, then numbers.
 * Billing figures can be added. */
export const salesDashboard: DashboardDefault = {
  dashboard: SALES_DASHBOARD_ALIAS,
  sources: [SALES_FIGURES_ALIAS, PAYMENT_FIGURES_ALIAS],
  blocks: [
    { id: "quotes", source: sales("openQuotes"), display: "tile", width: 3 },
    {
      id: "ship",
      source: sales("ordersToShip"),
      display: "tile",
      width: 3,
      steps: [anyWaiting],
    },
    {
      id: "invoice",
      source: sales("ordersToInvoice"),
      display: "tile",
      width: 3,
      steps: [anyWaiting],
    },
    {
      id: "orders",
      source: sales("confirmedOrders"),
      display: "tile",
      width: 3,
      period: "this-month",
    },
    {
      id: "invoice-notice",
      source: sales("ordersToInvoice"),
      display: "alert",
      width: 12,
      steps: [anyWaiting],
    },
    {
      id: "drafts",
      source: sales("draftOrderList"),
      display: "list",
      width: 6,
    },
    {
      id: "to-invoice",
      source: sales("orderToInvoiceList"),
      display: "list",
      width: 6,
    },
    { id: "quoted", source: sales("quotedAmount"), display: "tile", width: 6 },
    {
      id: "sold",
      source: sales("soldAmount"),
      display: "tile",
      width: 6,
      period: "this-month",
    },
    {
      id: "months",
      source: sales("salesByMonth"),
      display: "bar",
      width: 8,
      period: "this-year",
    },
    {
      id: "month-table",
      source: sales("salesByMonth"),
      display: "table",
      width: 4,
      period: "this-year",
    },
    {
      id: "latest",
      source: sales("latestDocuments"),
      display: "table",
      width: 12,
    },
    {
      id: "requests",
      source: sales("requestList"),
      display: "list",
      width: 12,
    },
  ],
};
