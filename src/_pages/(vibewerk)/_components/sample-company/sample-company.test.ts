import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";

import { AttachmentRecordType } from "@/documents/enum";
import download from "@/documents/attachment/[attachmentId]/download/definition";
import files from "@/documents/attachment/list/definition";
import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import bank from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import { TimeOffRequestScope, TimeOffRequestStatus } from "@/hr/enum";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import refuse from "@/hr/time-off/request/[requestId]/refuse/definition";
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

import contract from "@/contracts/[contractId]/definition";
import partner from "@/contacts/partner/[partnerId]/get/definition";
import request from "@/crm/opportunity/[opportunityId]/get/definition";
import expense from "@/expenses/report/[reportId]/get/definition";
import payroll from "@/finance/payroll-import/[batchId]/definition";
import employee from "@/hr/employee/[employeeId]/get/definition";
import bill from "@/payment/bill/[billId]/get/definition";
import product from "@/products/catalog/[productId]/get/definition";
import project from "@/projects/project/[projectId]/get/definition";
import task from "@/projects/task/[taskId]/get/definition";

import {
  ProjectInvoiceMode,
  ProjectsScope,
  ProjectTaskStatus,
  TaskActivityKind,
  TaskInbox,
  TimesheetBillingState,
} from "@/projects/enum";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import commentTask from "@/projects/task/[taskId]/comment/definition";
import moveTask from "@/projects/task/[taskId]/move/definition";
import updateTask from "@/projects/task/[taskId]/update/definition";
import createTask from "@/projects/task/create/definition";
import tasks from "@/projects/task/list/definition";
import timesheets from "@/projects/timesheet/list/definition";

import { GOODS, RENTED_ORDER, REST_LINE_ID } from "../samples/app-samples";
import { newestBill } from "../samples/ledger";
import { numbered } from "../samples/numbers";
import { sampleCalendar } from "../samples/calendar";
import { SCREENS } from "../app-facts";
import { FIELDS } from "../fields";
import { ask } from "./ask.test-helper";
import { createSampleCompany, type SampleCompany } from "./company";
import { SCREEN_ENDPOINTS } from "./screens";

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

test.each(FIELDS)("%s: the money of a customer pays its invoice, and undoing opens it again", async (field) => {
  const company = createSampleCompany(field, "de-DE");
  const { companyId } = company;
  const finished: string[] = [];
  company.onFinish((job) => finished.push(job));

  const open = await ask(company, bank.GET, { companyId, page: 1 });
  const line = open.lines.find(({ id }) => id === REST_LINE_ID);
  const lineId = line?.id ?? "";
  const { documentCandidates } = await ask(company, candidates.GET, {
    companyId,
    lineId,
  });
  const [best] = documentCandidates ?? [];
  expect(best?.reasons).toEqual(["amount", "counterparty"]);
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
  expect((await ask(company, bank.GET, { companyId, page: 1 })).total).toBe(
    open.total - 1,
  );

  await ask(company, followup.POST, {
    companyId,
    lineId,
    action: "release",
    confirm: true,
  });
  const again = await ask(company, invoice.GET, {}, { invoiceId });
  expect(again).toMatchObject({
    status: InvoiceStatus.OPEN,
    amountDue: Number(line?.amount),
  });
  expect(finished).toEqual(["payment"]);
});

test.each(FIELDS)("%s: the cable is ordered as a draft and is no longer proposed", async (field) => {
  const company = createSampleCompany(field, "de-DE");
  const { companyId } = company;
  const { rows } = await ask(company, replenishment.GET, { companyId });
  const cable = rows.find(({ productId }) => productId === GOODS.cable);
  const { orders } = await ask(company, order.POST, {
    companyId,
    stockLevelIds: [cable?.id ?? ""],
  });
  const net = (cable?.suggestedQuantity ?? 0) * (cable?.unitPrice ?? 0);
  expect(orders).toMatchObject([
    {
      vendorName: company.t("names.kabel"),
      total: Number((net * 1.19).toFixed(2)),
    },
  ]);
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

test.each(FIELDS)("%s: an approved holiday stands in the list and cannot be decided twice", async (field) => {
  const company = createSampleCompany(field, "de-DE");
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

test.each(FIELDS)("%s: a refused holiday ends the job too", async (field) => {
  const company = createSampleCompany(field, "de-DE");
  const waiting = await ask(company, timeOff.GET, {
    page: 1,
    scope: TimeOffRequestScope.TO_APPROVE,
  });
  const requestId = waiting.requests[0]?.id ?? "";
  const { request } = await ask(company, refuse.POST, {}, { requestId });
  expect(request.status).toBe(TimeOffRequestStatus.REFUSED);
  expect(company.isDone("leave")).toBe(true);
});

test.each(FIELDS)("%s: what was ordered costs what its bill says", async (field) => {
  const company = createSampleCompany(field, "de-AT");
  const { bills, purchasing } = company.records;
  for (const [number, supplier] of [
    [61, "kabel"],
    [62, "kraemer"],
  ] as const) {
    const billNumber = newestBill(company.ledger, supplier)?.number;
    const row = purchasing.result.find(
      (order) => order.poNumber === numbered(company, "purchase", number),
    );
    const { result } = await ask(company, purchaseOrder.GET, {}, {
      poId: row?.id ?? "",
    });
    const bill = bills.bills.find((entry) => entry.billNumber === billNumber);
    expect(result.total).toBe(row?.total ?? 0);
    expect(result.total).toBe(Number(bill?.billTotal));
  }
});

test.each(FIELDS)("%s: a delivered order becomes an invoice with its lines, and goes out", async (field) => {
  const company = createSampleCompany(field, "de-DE");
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
    invoiceNumber: null,
    invoiceSequenceNumber: null,
    canManage: true,
    amount: accepted.total.toFixed(2),
  });
  expect(order.total).toBe(accepted.total);
  expect(waiting.orders[0]?.total).toBe(order.total);
  // An order shows its lines without tax, an invoice with it.
  expect(
    ready.lines.map(({ lineTotal, taxAmount }) =>
      Number((lineTotal - taxAmount).toFixed(2)),
    ),
  ).toEqual(order.lines.map(({ lineTotal }) => lineTotal));
  expect(
    ready.lines.reduce((sum, { lineTotal }) => sum + lineTotal, 0),
  ).toBeCloseTo(Number(ready.amount), 2);
  await ask(company, send.POST, {}, { invoiceId });
  expect(company.isDone("quoteToInvoice")).toBe(true);
  const { steps } = await ask(company, trail.GET, {
    recordType: SaleStepKind.INVOICE,
    recordId: invoiceId,
  });
  expect(steps.map(({ name }) => name)).toEqual([
    numbered(company, "quote", 331),
    numbered(company, "order", RENTED_ORDER),
    // A day in the hall is not delivered.
    ...(company.books.rents
      ? []
      : [numbered(company, "delivery", RENTED_ORDER)]),
    numbered(company, "invoice", 1049),
  ]);
});

/** The record behind each row, as the lists of the apps open it. */
const RECORDS = [
  [bill.GET, "billId", ({ bills }) => bills.bills],
  [partner.GET, "partnerId", ({ contacts }) => contacts.partners],
  [request.GET, "opportunityId", ({ crm }) => crm.opportunities],
  [task.GET, "taskId", ({ projects }) => projects.tasks],
  [
    project.GET,
    "projectId",
    ({ projects }) => projects.tasks.map(({ projectId: id }) => ({ id })),
  ],
  [employee.GET, "employeeId", ({ employees }) => employees.employees],
  [expense.GET, "reportId", ({ expenses }) => expenses.reports],
  [payroll.GET, "batchId", ({ payroll: { batches } }) => batches],
  [product.GET, "productId", ({ products }) => products.products],
  [contract.GET, "contractId", ({ contracts }) => contracts.contracts],
  [purchaseOrder.GET, "poId", ({ purchasing }) => purchasing.result],
  [invoice.GET, "invoiceId", ({ invoices }) => invoices.invoices],
  [quote.GET, "estimateId", ({ quotes }) => quotes?.estimates ?? []],
  [salesOrder.GET, "orderId", ({ salesOrders: { orders } }) => orders],
] satisfies [
  CreateApiEndpointAny,
  string,
  (records: SampleCompany["records"]) => { id: string }[],
][];

test.each(
  FIELDS.flatMap((field) =>
    (["de-DE", "de-AT", "en-GLOBAL", "pl-PL", "fr-FR", "it-IT", "es-ES", "sk-SK", "pt-BR", "hi-IN", "id-ID"] as const).map(
      (locale) => [field, locale] as const,
    ),
  ),
)(
  "%s: every app has its list, a search and its records in %s",
  async (field, locale) => {
    const company = createSampleCompany(field, locale);
    const { companyId } = company;
    for (const screen of Object.keys(SCREENS) as (keyof typeof SCREENS)[]) {
      const endpoint = SCREEN_ENDPOINTS[screen]?.GET;
      if (endpoint) {
        await ask(company, endpoint, { companyId });
        await ask(company, endpoint, { companyId, search: "nobody has this" });
      }
    }
    for (const [endpoint, param, rows] of RECORDS) {
      const record: CreateApiEndpointAny = endpoint;
      const found = rows(company.records);
      expect(found.length).toBeGreaterThan(0);
      for (const { id } of found) {
        await ask(company, record, undefined, { [param]: id });
      }
    }
  },
);

test.each(FIELDS)("%s: a bill is the sum of its lines, and the bank paid what it says", async (field) => {
  const company = createSampleCompany(field, "de-DE");
  const { bills, bank: account } = company.records;
  for (const row of bills.bills) {
    const record = await ask(company, bill.GET, undefined, { billId: row.id });
    expect(record.total).toBe(
      Number(((record.subtotal ?? 0) + (record.taxAmount ?? 0)).toFixed(2)),
    );
    if (record.amountPaid > 0) {
      expect(
        account.lines.find(({ description }) => description === row.billNumber)
          ?.amount,
      ).toBe((-record.amountPaid).toFixed(2));
    }
  }
});

test("trade: hours on an invoice carry its number, and nothing waits any more", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const { entries } = await ask(company, timesheets.GET, {
    billingState: TimesheetBillingState.TO_INVOICE,
  });
  const { projectId = "" } = entries[0] ?? {};
  const { invoice: draft } = await ask(
    company,
    projectInvoice.POST,
    { mode: ProjectInvoiceMode.HOURS },
    { projectId },
  );
  expect(draft).toMatchObject({ hours: 15, netAmount: 15 * 68 });
  const { invoiceId } = draft;
  await ask(company, send.POST, {}, { invoiceId });
  const work = await ask(company, project.GET, undefined, { projectId });
  expect(work).toMatchObject({
    canInvoice: false,
    invoices: [{ number: "RE-1049" }],
  });
  expect(company.isDone("quoteToInvoice")).toBe(false);
});

test.each(FIELDS)("%s: the filters of the jobs filter, and a job can be changed", async (field) => {
  const company = createSampleCompany(field, "de-DE");
  const { companyId } = company;
  const names = async (
    data: typeof tasks.GET.types.RequestInput,
  ): Promise<string[]> => {
    const answer = await ask(company, tasks.GET, { companyId, ...data });
    expect(answer.total).toBe(answer.tasks.length);
    expect(
      Object.values(answer.statusCounts ?? {}).reduce((a, b) => a + b, 0),
    ).toBeGreaterThanOrEqual(answer.total);
    return answer.tasks.map(({ title }) => title);
  };
  const arrange = company.t("tasks.arrange");
  const lamp = company.t("tasks.cabinet");
  const all = await names({});
  expect(await names({ inbox: TaskInbox.OVERDUE })).toEqual([arrange]);
  expect(await names({ scope: ProjectsScope.MINE })).toEqual([arrange]);
  expect(await names({ inbox: TaskInbox.NEW_FROM_PEOPLE })).toEqual([
    company.t("tasks.hall"),
  ]);
  expect(await names({ status: ProjectTaskStatus.WAITING_DEPLOY })).toEqual([
    company.t("tasks.signOff"),
  ]);

  // Every change stands in the history, newest first.
  const taskId =
    company.records.projects.tasks.find(({ title }) => title === lamp)?.id ?? "";
  const yesterday = sampleCalendar().day(-1);
  await ask(company, updateTask.PATCH, { deadline: new Date(yesterday) }, {
    taskId,
  });
  expect(await names({ inbox: TaskInbox.OVERDUE })).toHaveLength(2);
  await ask(company, commentTask.POST, { body: "x" }, { taskId });
  await ask(company, moveTask.POST, { status: ProjectTaskStatus.DONE }, {
    taskId,
  });
  const record = await ask(company, task.GET, undefined, { taskId });
  expect(record.activities.map(({ kind }) => kind)).toEqual([
    TaskActivityKind.STATUS,
    TaskActivityKind.COMMENT,
    TaskActivityKind.UPDATED,
    TaskActivityKind.CREATED,
  ]);
  expect(record).toMatchObject({ deadline: yesterday, overdue: false });
  expect(await names({ inbox: TaskInbox.OPEN })).toHaveLength(all.length - 1);

  const { projectId } = record;
  await ask(company, createTask.POST, { projectId, title: "y" });
  expect(await names({ projectId })).toContain("y");
});

test.each(FIELDS)("%s: every file opens, and says that it is made up", async (field) => {
  const written: string[] = [];
  const context = {
    measureText: (text: string) => ({ width: text.length * 12 }),
    fillText: (text: string) => written.push(text),
    fillRect: () => undefined,
  };
  const { document: page } = globalThis;
  Object.assign(globalThis, {
    document: {
      createElement: () => ({
        getContext: () => context,
        toDataURL: () => `data:image/jpeg;base64,${btoa("picture")}`,
      }),
    },
  });
  const company = createSampleCompany(field, "de-DE");
  const { attachments } = await ask(company, files.GET, {
    companyId: company.companyId,
  });
  expect(attachments.length).toBeGreaterThan(0);
  for (const { id: attachmentId, recordLabel, length } of attachments) {
    const file = await ask(company, download.GET, undefined, { attachmentId });
    expect(file).toMatchObject({ length, mimeType: "image/jpeg" });
    expect(length).toBe("picture".length);
    // A till receipt has no number of ours on it.
    if (file.recordType !== AttachmentRecordType.EXPENSE_REPORT) {
      expect(written).toContain(recordLabel);
    }
  }
  expect(
    written.filter((text) => text.startsWith("Musterbild")).length,
  ).toBeGreaterThanOrEqual(attachments.length);
  Object.assign(globalThis, { document: page });
});

test.each(["de-DE", "de-AT", "sk-SK", "pl-PL", "en-US"] as const)(
  "%s: the table of the VAT return is a file with its amount",
  (locale) => {
    const { tax } = createSampleCompany("trade", locale).records;
    expect(tax?.exportCsvFileName).toEndWith(".csv");
    expect(tax?.exportCsv).toContain(tax?.headline?.netDue.toFixed(2) ?? "-");
  },
);
