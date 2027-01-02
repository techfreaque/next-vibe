import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import bank from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import { TimeOffRequestScope, TimeOffRequestStatus } from "@/hr/enum";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import { InvoiceStatus } from "@/payment/enum";
import invoice from "@/payment/invoice/[invoiceId]/get/definition";
import send from "@/payment/invoice/[invoiceId]/send/definition";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import {
  SaleStepKind,
  SalesInvoiceMode,
  SalesInvoiceStatus,
} from "@/sales/enum";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import orderInvoice from "@/sales/order/[orderId]/invoice/definition";
import salesOrders from "@/sales/order/list/definition";
import trail from "@/sales/trail/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import purchaseOrder from "@/purchasing/order/[poId]/get/definition";

import { GOODS } from "../samples/app-samples";
import { createSampleCompany, type SampleCompany } from "./company";

const logger = createEndpointLogger(false, "de-DE");
const originalFetch = globalThis.fetch;
const sent = mock(() => Promise.reject(new Error("asked the server")));

beforeAll(() => {
  globalThis.fetch = Object.assign(sent, {
    preconnect: originalFetch.preconnect,
  });
});
afterAll(() => {
  globalThis.fetch = originalFetch;
  expect(sent).not.toHaveBeenCalled();
});

/** One call of the app, the way its screens make it. */
async function ask<T extends CreateApiEndpointAny>(
  company: SampleCompany,
  endpoint: T,
  data: T["types"]["RequestOutput"],
  urlPathParams?: T["types"]["UrlVariablesOutput"],
): Promise<T["types"]["ResponseOutput"]> {
  const { callApi } =
    await import("next-vibe/unified-ui/hooks/call-api");
  const response: ResponseType<T["types"]["ResponseOutput"]> = await callApi(
    endpoint,
    logger,
    company.user,
    company.locale,
    data,
    urlPathParams,
  );
  if (!response.success) {
    expect.unreachable(response.message);
  }
  // What a screen gets has to be what the server could have sent.
  expect(endpoint.responseSchema.safeParse(response.data).error).toBeUndefined();
  return response.data;
}

test("the money of a customer pays its invoice, and undoing opens it again", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const { companyId } = company;
  const finished: string[] = [];
  company.onFinish((job) => finished.push(job));

  const open = await ask(company, bank.GET, { companyId, page: 1 });
  expect(open.lines).toHaveLength(1);
  const [line] = open.lines;
  const lineId = line?.id ?? "";
  const { documentCandidates } = await ask(company, candidates.GET, {
    companyId,
    lineId,
  });
  const [best] = documentCandidates ?? [];
  expect(best?.reasons).toEqual(["amount", "counterparty", "reference"]);
  const invoiceId = best?.id ?? "";

  await ask(company, split.POST, {
    companyId,
    lineId,
    confirm: true,
    allocations: [
      { targetType: "invoice", targetId: invoiceId, amount: line?.amount ?? "" },
    ],
  });
  const paid = await ask(company, invoice.GET, {}, { invoiceId });
  expect(paid).toMatchObject({ status: InvoiceStatus.PAID, amountDue: 0 });
  expect(
    paid.receipts.reduce((sum, { amount }) => sum + amount, 0),
  ).toBe(Number(paid.amount));
  expect(finished).toEqual(["payment"]);
  expect((await ask(company, bank.GET, { companyId, page: 1 })).total).toBe(0);

  await ask(company, followup.POST, {
    companyId,
    lineId,
    action: "release",
    confirm: true,
  });
  const again = await ask(company, invoice.GET, {}, { invoiceId });
  expect(again).toMatchObject({ status: InvoiceStatus.OPEN, amountDue: 1380 });
  expect(finished).toEqual(["payment"]);
});

test("the cable is ordered as a draft and is no longer proposed", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const { companyId } = company;
  const { rows } = await ask(company, replenishment.GET, { companyId });
  const cable = rows.find(({ productId }) => productId === GOODS.cable.id);
  const { orders } = await ask(company, order.POST, {
    companyId,
    stockLevelIds: [cable?.id ?? ""],
  });
  expect(orders).toMatchObject([{ vendorName: "Kabel Nord", total: 76.16 }]);
  expect(company.isDone("cable")).toBe(true);
  const left = await ask(company, replenishment.GET, { companyId });
  expect(left.rows).toHaveLength(rows.length - 1);
  const { result } = await ask(company, purchaseOrder.GET, {}, {
    poId: orders[0]?.poId ?? "",
  });
  expect(result).toMatchObject({
    status: PurchaseOrderStatus.DRAFT,
    total: orders[0]?.total,
  });
});

test("an approved holiday stands in the list and cannot be decided twice", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const waiting = await ask(company, timeOff.GET, {
    page: 1,
    scope: TimeOffRequestScope.TO_APPROVE,
  });
  const requestId = waiting.requests[0]?.id ?? "";
  const { request } = await ask(company, approve.POST, {}, { requestId });
  expect(request.status).toBe(TimeOffRequestStatus.APPROVED);
  expect(company.isDone("leave")).toBe(true);
  const { requests } = await ask(company, timeOff.GET, {
    page: 1,
    requestId,
    scope: TimeOffRequestScope.ALL,
  });
  expect(requests).toMatchObject([{ canDecide: false }]);
});

test("what was ordered costs what its bill says", async () => {
  const company = createSampleCompany("trade", "de-AT");
  const { bills, purchasing } = company.records;
  for (const [poNumber, billNumber] of [
    ["B-0061", "KN-5521"],
    ["B-0062", "WK-2290"],
  ]) {
    const row = purchasing.result.find((order) => order.poNumber === poNumber);
    const { result } = await ask(company, purchaseOrder.GET, {}, {
      poId: row?.id ?? "",
    });
    const bill = bills.bills.find((entry) => entry.billNumber === billNumber);
    expect(result.total).toBe(row?.total ?? 0);
    expect(result.total).toBe(Number(bill?.billTotal));
  }
});

test("a delivered order becomes an invoice with its lines, and goes out", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const waiting = await ask(company, salesOrders.GET, {
    page: 1,
    invoiceStatus: SalesInvoiceStatus.TO_INVOICE,
  });
  const orderId = waiting.orders[0]?.id ?? "";
  const order = await ask(company, salesOrder.GET, {}, { orderId });
  const accepted = await ask(company, quote.GET, {}, {
    estimateId: order.estimateId ?? "",
  });
  const draft = await ask(
    company,
    orderInvoice.POST,
    { mode: SalesInvoiceMode.DELIVERED },
    { orderId },
  );
  const { invoiceId } = draft.invoice;
  const ready = await ask(company, invoice.GET, {}, { invoiceId });
  expect(ready).toMatchObject({
    status: InvoiceStatus.DRAFT,
    canManage: true,
    amount: accepted.total.toFixed(2),
  });
  expect(order.total).toBe(accepted.total);
  expect(waiting.orders[0]?.total).toBe(order.total);
  expect(ready.lines.map(({ lineTotal }) => lineTotal)).toEqual(
    order.lines.map(({ lineTotal }) => lineTotal),
  );
  await ask(company, send.POST, {}, { invoiceId });
  expect(company.isDone("quoteToInvoice")).toBe(true);
  const { steps } = await ask(company, trail.GET, {
    recordType: SaleStepKind.INVOICE,
    recordId: invoiceId,
  });
  expect(steps.map(({ name }) => name)).toEqual([
    "AN-329",
    "AB-218",
    "LS-218",
    "RE-1049",
  ]);
});
