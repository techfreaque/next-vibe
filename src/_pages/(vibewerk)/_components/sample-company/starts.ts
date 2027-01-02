import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";

import candidates from "@/finance/bank/candidates/definition";
import bank from "@/finance/bank/list/definition";
import { TimeOffRequestStatus } from "@/hr/enum";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import { SalesInvoiceStatus } from "@/sales/enum";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import salesOrders from "@/sales/order/list/definition";

import { GOODS } from "../samples/app-samples";
import type { SampleCompany } from "./company";
import type { SampleJob } from "./jobs";

/** A list of an app, and the record in it that waits for the visitor. */
interface SampleStartScreen {
  list: { GET: CreateApiEndpointAny };
  open?: (company: SampleCompany, navigation: UseNavigationStackReturn) => void;
}

export const JOB_STARTS: Partial<Record<SampleJob, SampleStartScreen>> = {
  payment: {
    list: bank,
    open: ({ companyId, records }, { push }) => {
      const line = records.bank.lines.find(
        ({ description }) => description === "RE-1047",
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
        ({ productId }) => productId === GOODS.cable.id,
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
