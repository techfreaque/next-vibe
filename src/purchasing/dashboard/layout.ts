import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";

import { PAYMENT_FIGURES_ALIAS } from "@/payment/figures/constants";

import { PURCHASING_FIGURES_ALIAS } from "../figures/constants";
import { PURCHASING_DASHBOARD_ALIAS } from "./constants";

const purchasing = (figure: string): { tool: string; figure: string } => ({
  tool: PURCHASING_FIGURES_ALIAS,
  figure,
});
const billing = (figure: string): { tool: string; figure: string } => ({
  tool: PAYMENT_FIGURES_ALIAS,
  figure,
});
const anyWaiting = { kind: "limit", when: "above", value: 0 } as const;

/** The purchasing overview until somebody changes it: money first, then orders.
 * The other billing figures can be added. */
export const purchasingDashboard: DashboardDefault = {
  dashboard: PURCHASING_DASHBOARD_ALIAS,
  sources: [PURCHASING_FIGURES_ALIAS, PAYMENT_FIGURES_ALIAS],
  blocks: [
    {
      id: "paid-month",
      source: purchasing("paidToSuppliers"),
      display: "tile",
      width: 3,
      period: "this-month",
    },
    {
      id: "paid-year",
      source: purchasing("paidToSuppliers"),
      display: "tile",
      width: 3,
      period: "this-year",
    },
    {
      id: "bills",
      source: billing("billsReceived"),
      display: "tile",
      width: 3,
      period: "this-year",
    },
    {
      id: "without-bill",
      source: purchasing("paymentsWithoutBill"),
      display: "tile",
      width: 3,
      period: "this-year",
      steps: [anyWaiting],
    },
    {
      id: "top-suppliers",
      source: purchasing("topSuppliers"),
      display: "table",
      width: 6,
      period: "this-year",
    },
    {
      id: "recent-bills",
      source: billing("recentBills"),
      display: "table",
      width: 6,
      period: "this-year",
    },
    {
      id: "drafts",
      source: purchasing("draftOrders"),
      display: "tile",
      width: 3,
    },
    {
      id: "confirmed",
      source: purchasing("confirmedOrders"),
      display: "tile",
      width: 3,
    },
    {
      id: "to-receive",
      source: purchasing("ordersToReceive"),
      display: "tile",
      width: 3,
    },
    {
      id: "late",
      source: purchasing("lateDeliveries"),
      display: "tile",
      width: 3,
      steps: [anyWaiting],
    },
    {
      id: "open-value",
      source: purchasing("openOrderValue"),
      display: "tile",
      width: 4,
    },
    {
      id: "settled",
      source: billing("billsSettled"),
      display: "tile",
      width: 4,
      period: "this-month",
    },
    {
      id: "suppliers",
      source: purchasing("activeSuppliers"),
      display: "tile",
      width: 4,
    },
    {
      id: "deliveries",
      source: purchasing("upcomingDeliveries"),
      display: "table",
      width: 12,
    },
  ],
};
