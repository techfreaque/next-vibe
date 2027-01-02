import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import contact from "@/contacts/partner/[partnerId]/get/definition";
import editContact from "@/contacts/partner/[partnerId]/update/definition";
import contacts from "@/contacts/partner/list/definition";
import contract from "@/contracts/[contractId]/definition";
import contractStatus from "@/contracts/[contractId]/status/definition";
import { ContractAction } from "@/contracts/enum";
import contracts from "@/contracts/list/definition";
import recordCall from "@/crm/activity/create/definition";
import { CrmActivityKind } from "@/crm/enum";
import request from "@/crm/opportunity/[opportunityId]/get/definition";
import requests from "@/crm/opportunity/list/definition";
import approveExpense from "@/expenses/report/[reportId]/approve/definition";
import expense from "@/expenses/report/[reportId]/get/definition";
import expenses from "@/expenses/report/list/definition";
import candidates from "@/finance/bank/candidates/definition";
import bank from "@/finance/bank/list/definition";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import bill from "@/payment/bill/[billId]/get/definition";
import payBill from "@/payment/bill/[billId]/pay/definition";
import bills from "@/payment/bill/list/definition";
import { ManualPaymentMethod } from "@/payment/enum";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import quotes from "@/payment/estimate/list/definition";
import invoice from "@/payment/invoice/[invoiceId]/get/definition";
import recordPayment from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoices from "@/payment/invoice/list/definition";
import product from "@/products/catalog/[productId]/get/definition";
import editProduct from "@/products/catalog/[productId]/update/definition";
import products from "@/products/catalog/list/definition";
import { ProjectInvoiceMode, TimesheetBillingState } from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import task from "@/projects/task/[taskId]/get/definition";
import tasks from "@/projects/task/list/definition";
import logTime from "@/projects/timesheet/create/definition";
import timesheets from "@/projects/timesheet/list/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import purchaseOrder from "@/purchasing/order/[poId]/get/definition";
import receive from "@/purchasing/order/[poId]/receive/definition";
import purchaseOrders from "@/purchasing/order/list/definition";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import salesOrders from "@/sales/order/list/definition";
import vatReturn from "@/tax/vat-return/definition";

import type { Screen } from "../app-facts";
import {
  billId,
  CABLE_ORDER_ID,
  CALLED_REQUEST_ID,
  DELIVERED_ORDER_ID,
  DIESEL_REPORT_ID,
  EXTRA_QUOTE_ID,
  GOODS,
  HOLIDAY_REQUEST_ID,
  KEY_TASK_ID,
  OVEN_INVOICE_ID,
  PARTNERS,
  PEOPLE,
  PHONE_CONTRACT_ID,
  PROJECTS,
  REST_LINE_ID,
  SIGN_OFF_TASK_ID,
  WALLBOX_TASK_ID,
} from "../samples/app-samples";
import { newestBill } from "../samples/ledger";
import type { SampleCompany } from "./company";
import type { SampleJob } from "./jobs";
import { plannedCallId } from "./routes/requests";
import type { ScreenEndpoint } from "./screens";

type Push = Pick<UseNavigationStackReturn, "push">;

/** What opens where a page names one record of a screen. */
export const RECORD_STARTS: Partial<
  Record<Screen, (navigation: Push, id: string, companyId: string) => void>
> = {
  invoices: ({ push }, invoiceId) =>
    push(invoice.GET, { urlPathParams: { invoiceId } }),
  bank: ({ push }, lineId, companyId) =>
    push(candidates.GET, { data: { companyId, lineId } }),
};

/** A list of an app, and the record in it that waits for the visitor. */
interface SampleStartScreen {
  list: ScreenEndpoint;
  open?: (navigation: Push, company: SampleCompany) => void;
  /** The field the note is about, by its name. Otherwise the first one. */
  field?: string;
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
  key: {
    list: tasks,
    open: ({ push }) =>
      push(task.GET, { urlPathParams: { taskId: KEY_TASK_ID } }),
  },
  handover: { list: taxAdviser },
  vatReturn: { list: vatReturn },
  logHours: {
    list: tasks,
    field: "hours",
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
  cash: {
    list: invoices,
    open: ({ push }, company) => {
      const urlPathParams = { invoiceId: OVEN_INVOICE_ID };
      if (company.isDone("cash")) {
        push(invoice.GET, { urlPathParams });
      } else {
        push(recordPayment.POST, {
          urlPathParams,
          data: {
            amount: company.records.invoices.invoices.find(
              ({ id }) => id === OVEN_INVOICE_ID,
            )?.amountDue,
            method: ManualPaymentMethod.CASH,
          },
        });
      }
    },
  },
  payBill: {
    list: bills,
    open: ({ push }, company) => {
      const urlPathParams = {
        billId: billId(
          company.ledger,
          newestBill(company.ledger, "kabel")?.number ?? "",
        ),
      };
      if (company.isDone("payBill")) {
        push(bill.GET, { urlPathParams });
      } else {
        push(payBill.POST, { urlPathParams });
      }
    },
  },
  expense: {
    list: expenses,
    open: ({ push }, company) => {
      const urlPathParams = { reportId: DIESEL_REPORT_ID };
      if (company.isDone("expense")) {
        push(expense.GET, { urlPathParams });
      } else {
        push(approveExpense.POST, { urlPathParams });
      }
    },
  },
  delivery: {
    list: purchaseOrders,
    open: ({ push }, company) => {
      const urlPathParams = { poId: CABLE_ORDER_ID };
      if (company.isDone("delivery")) {
        push(purchaseOrder.GET, { urlPathParams });
      } else {
        push(receive.POST, { urlPathParams });
      }
    },
  },
  cancel: {
    list: contracts,
    open: ({ push }, company) => {
      const urlPathParams = { contractId: PHONE_CONTRACT_ID };
      if (company.isDone("cancel")) {
        push(contract.GET, { urlPathParams });
      } else {
        push(contractStatus.POST, {
          urlPathParams,
          data: {
            action: ContractAction.TERMINATE,
            effectiveDate:
              company.records.contracts.contracts.find(
                ({ id }) => id === PHONE_CONTRACT_ID,
              )?.endDate ?? undefined,
            note: company.t("filledIn.cancel"),
          },
        });
      }
    },
  },
  price: {
    list: products,
    field: "fields.basePrice",
    open: ({ push }, company) => {
      const urlPathParams = { productId: GOODS.socket };
      if (company.isDone("price")) {
        push(product.GET, { urlPathParams });
      } else {
        push(editProduct.PATCH, { urlPathParams });
      }
    },
  },
  nextCall: {
    list: requests,
    open: ({ push }, company) => {
      const opportunityId = CALLED_REQUEST_ID;
      if (company.isDone("nextCall")) {
        push(request.GET, { urlPathParams: { opportunityId } });
      } else {
        push(recordCall.POST, {
          data: {
            opportunityId,
            completedActivityId: plannedCallId({ id: opportunityId }),
            completedCallNote: company.t("filledIn.call"),
            kind: CrmActivityKind.CALL,
            summary: company.t("call"),
          },
        });
      }
    },
  },
  newNumber: {
    list: contacts,
    field: "phone",
    open: ({ push }, company) => {
      const urlPathParams = { partnerId: PARTNERS.kabel };
      if (company.isDone("newNumber")) {
        push(contact.GET, { urlPathParams });
      } else {
        push(editContact.PATCH, { urlPathParams });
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
