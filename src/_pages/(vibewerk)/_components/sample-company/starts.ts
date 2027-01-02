import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import candidates from "@/finance/bank/candidates/definition";
import bank from "@/finance/bank/list/definition";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import quotes from "@/payment/estimate/list/definition";
import { ProjectInvoiceMode, TimesheetBillingState } from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import task from "@/projects/task/[taskId]/get/definition";
import tasks from "@/projects/task/list/definition";
import logTime from "@/projects/timesheet/create/definition";
import timesheets from "@/projects/timesheet/list/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import purchaseOrder from "@/purchasing/order/[poId]/get/definition";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import salesOrders from "@/sales/order/list/definition";

import {
  DELIVERED_ORDER_ID,
  EXTRA_QUOTE_ID,
  GOODS,
  HOLIDAY_REQUEST_ID,
  PARTNERS,
  PEOPLE,
  PROJECTS,
  REST_LINE_ID,
  SIGN_OFF_TASK_ID,
  WALLBOX_TASK_ID,
} from "../samples/app-samples";
import type { SampleCompany } from "./company";
import type { SampleJob } from "./jobs";
import type { ScreenEndpoint } from "./screens";

/** A list of an app, and the record in it that waits for the visitor. */
interface SampleStartScreen {
  list: ScreenEndpoint;
  open?: (
    navigation: Pick<UseNavigationStackReturn, "push">,
    company: SampleCompany,
  ) => void;
}

/**
 * Every job names its own record. "The first one that waits" is another one as
 * soon as the visitor did something else before. A finished job shows what came
 * of it.
 */
export const JOB_STARTS: Partial<Record<SampleJob, SampleStartScreen>> = {
  payment: {
    list: bank,
    open: ({ push }, { companyId }) =>
      push(candidates.GET, { data: { companyId, lineId: REST_LINE_ID } }),
  },
  cable: {
    list: replenishment,
    open: ({ push }, { companyId, records }) => {
      const row = records.replenishment?.rows.find(
        ({ productId }) => productId === GOODS.cable,
      );
      const ordered = records.purchasing.result.find(
        ({ vendorId, status }) =>
          vendorId === PARTNERS.kabel && status === PurchaseOrderStatus.DRAFT,
      );
      if (row) {
        push(order.POST, { data: { companyId, stockLevelIds: [row.id] } });
      } else if (ordered) {
        push(purchaseOrder.GET, { urlPathParams: { poId: ordered.id } });
      }
    },
  },
  quoteToInvoice: {
    list: salesOrders,
    open: ({ push }) =>
      push(salesOrder.GET, { urlPathParams: { orderId: DELIVERED_ORDER_ID } }),
  },
  hours: {
    list: timesheets,
    open: ({ push }, { records }) => {
      const urlPathParams = { projectId: PROJECTS.lindner };
      const waits = records.timesheets?.entries.some(
        ({ projectId, billingState }) =>
          projectId === urlPathParams.projectId &&
          billingState === TimesheetBillingState.TO_INVOICE,
      );
      if (waits) {
        push(projectInvoice.POST, {
          urlPathParams,
          data: { mode: ProjectInvoiceMode.HOURS },
        });
      } else {
        push(project.GET, { urlPathParams });
      }
    },
  },
  signOff: {
    list: tasks,
    open: ({ push }) =>
      push(task.GET, { urlPathParams: { taskId: SIGN_OFF_TASK_ID } }),
  },
  handover: { list: taxAdviser },
  logHours: {
    list: tasks,
    open: ({ push }, company) => {
      const taskId = WALLBOX_TASK_ID;
      if (company.isDone("logHours")) {
        push(task.GET, { urlPathParams: { taskId } });
      } else {
        push(logTime.POST, {
          data: {
            projectId: PROJECTS.berger,
            taskId,
            employeeId: PEOPLE.weber,
            hours: 3,
          },
        });
      }
    },
  },
  extra: {
    list: quotes,
    open: ({ push }) =>
      push(quote.GET, { urlPathParams: { estimateId: EXTRA_QUOTE_ID } }),
  },
  leave: {
    list: timeOff,
    open: ({ push }, company) => {
      if (!company.isDone("leave")) {
        push(approve.POST, {
          urlPathParams: { requestId: HOLIDAY_REQUEST_ID },
        });
      }
    },
  },
};
