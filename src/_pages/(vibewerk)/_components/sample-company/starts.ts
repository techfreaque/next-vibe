import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";

import candidates from "@/finance/bank/candidates/definition";
import bank from "@/finance/bank/list/definition";
import { TimeOffRequestStatus } from "@/hr/enum";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import quotes from "@/payment/estimate/list/definition";
import { ProjectInvoiceMode, TimesheetBillingState } from "@/projects/enum";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import task from "@/projects/task/[taskId]/get/definition";
import tasks from "@/projects/task/list/definition";
import timesheets from "@/projects/timesheet/list/definition";
import { SalesInvoiceStatus } from "@/sales/enum";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import salesOrders from "@/sales/order/list/definition";

import {
  EXTRA_QUOTE_ID,
  GOODS,
  SIGN_OFF_TASK_ID,
} from "../samples/app-samples";
import type { SampleCompany } from "./company";
import type { SampleJob } from "./jobs";
import type { ScreenEndpoint } from "./screens";

/** A list of an app, and the record in it that waits for the visitor. */
interface SampleStartScreen {
  list: ScreenEndpoint;
  open?: (company: SampleCompany, navigation: UseNavigationStackReturn) => void;
}

export const JOB_STARTS: Partial<Record<SampleJob, SampleStartScreen>> = {
  payment: {
    list: bank,
    open: ({ companyId, records }, { push }) => {
      const line = records.bank.lines.find(
        ({ isMatched, suggestion }) => !isMatched && suggestion,
      );
      if (line) {
        push(candidates.GET, { data: { companyId, lineId: line.id } });
      }
    },
  },
  cable: {
    list: replenishment,
    open: ({ companyId, records }, { push }) => {
      const row = records.replenishment?.rows.find(
        ({ productId }) => productId === GOODS.cable,
      );
      if (row) {
        push(order.POST, { data: { companyId, stockLevelIds: [row.id] } });
      }
    },
  },
  quoteToInvoice: {
    list: salesOrders,
    open: ({ records }, { push }) => {
      const sale =
        records.salesOrders.orders.find(
          ({ invoiceStatus }) =>
            invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
        ) ?? records.salesOrders.orders[0];
      if (sale) {
        push(salesOrder.GET, { urlPathParams: { orderId: sale.id } });
      }
    },
  },
  hours: {
    list: timesheets,
    open: ({ records }, { push }) => {
      const entry = records.timesheets?.entries.find(
        ({ billingState }) => billingState === TimesheetBillingState.TO_INVOICE,
      );
      if (entry) {
        push(projectInvoice.POST, {
          urlPathParams: { projectId: entry.projectId },
          data: { mode: ProjectInvoiceMode.HOURS },
        });
      }
    },
  },
  signOff: {
    list: tasks,
    open: ({ records }, { push }) => {
      const job = records.projects.tasks.find(
        ({ id }) => id === SIGN_OFF_TASK_ID,
      );
      if (job) {
        push(task.GET, { urlPathParams: { taskId: job.id } });
      }
    },
  },
  extra: {
    list: quotes,
    open: ({ records }, { push }) => {
      const extra = records.quotes?.estimates.find(
        ({ id }) => id === EXTRA_QUOTE_ID,
      );
      if (extra) {
        push(quote.GET, { urlPathParams: { estimateId: extra.id } });
      }
    },
  },
  leave: {
    list: timeOff,
    open: ({ records }, { push }) => {
      const request = records.timeOff?.requests.find(
        ({ status }) => status === TimeOffRequestStatus.SUBMITTED,
      );
      if (request) {
        push(approve.POST, { urlPathParams: { requestId: request.id } });
      }
    },
  },
};
