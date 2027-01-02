import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import reports from "@/chart-of-accounts/reports/profit-loss/definition";
import contacts from "@/contacts/partner/list/definition";
import contracts from "@/contracts/list/definition";
import crm from "@/crm/opportunity/list/definition";
import documents from "@/documents/attachment/list/definition";
import expenses from "@/expenses/report/list/definition";
import bank from "@/finance/bank/list/definition";
import payroll from "@/finance/payroll-import/list/definition";
import employees from "@/hr/employee/list/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import inventory from "@/inventory/stock/list/definition";
import notifications from "@/notifications/list/definition";
import bills from "@/payment/bill/list/definition";
import quotes from "@/payment/estimate/list/definition";
import invoices from "@/payment/invoice/list/definition";
import products from "@/products/catalog/list/definition";
import projects from "@/projects/task/list/definition";
import timesheets from "@/projects/timesheet/list/definition";
import purchasing from "@/purchasing/order/list/definition";
import salesOrders from "@/sales/order/list/definition";
import tax from "@/tax/vat-return/definition";

import type { Screen } from "../app-facts";

/** A list, or a report, an app starts with. */
export interface ScreenEndpoint {
  GET: CreateApiEndpointAny;
}

/** The screens the sample company answers. The chat draws the other ones. */
export const SCREEN_ENDPOINTS: Partial<Record<Screen, ScreenEndpoint>> = {
  invoices,
  bills,
  bank,
  reports,
  taxAdviser,
  tax,
  expenses,
  quotes,
  salesOrders,
  crm,
  contacts,
  notifications,
  purchasing,
  contracts,
  inventory,
  replenishment,
  products,
  projects,
  timesheets,
  documents,
  employees,
  timeOff,
  payroll,
};
