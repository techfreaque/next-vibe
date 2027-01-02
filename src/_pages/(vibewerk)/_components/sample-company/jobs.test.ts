import { expect, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import handover from "@/chart-of-accounts/datev/export/definition";
import { z } from "zod";
import { readExtf } from "@/chart-of-accounts/datev/extf";
import partner from "@/contacts/partner/[partnerId]/get/definition";
import editPartner from "@/contacts/partner/[partnerId]/update/definition";
import contract from "@/contracts/[contractId]/definition";
import contractStatus from "@/contracts/[contractId]/status/definition";
import { ContractAction, ContractStatus } from "@/contracts/enum";
import recordCall from "@/crm/activity/create/definition";
import request from "@/crm/opportunity/[opportunityId]/get/definition";
import { ExpenseReportStatus } from "@/expenses/enum";
import approveExpense from "@/expenses/report/[reportId]/approve/definition";
import expense from "@/expenses/report/[reportId]/get/definition";
import accounts from "@/chart-of-accounts/account/list/definition";
import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import bank from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import stock from "@/inventory/stock/list/definition";
import bill from "@/payment/bill/[billId]/get/definition";
import payBill from "@/payment/bill/[billId]/pay/definition";
import {
  BillStatus,
  EstimateStatus,
  InvoiceStatus,
  ManualPaymentMethod,
} from "@/payment/enum";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import sendQuote from "@/payment/estimate/[estimateId]/send/definition";
import invoice from "@/payment/invoice/[invoiceId]/get/definition";
import recordPayment from "@/payment/invoice/[invoiceId]/record-payment/definition";
import send from "@/payment/invoice/[invoiceId]/send/definition";
import { ProjectInvoiceMode, ProjectTaskStatus } from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import task from "@/projects/task/[taskId]/get/definition";
import moveTask from "@/projects/task/[taskId]/move/definition";
import logTime from "@/projects/timesheet/create/definition";
import product from "@/products/catalog/[productId]/get/definition";
import editProduct from "@/products/catalog/[productId]/update/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import purchaseOrder from "@/purchasing/order/[poId]/get/definition";
import receive from "@/purchasing/order/[poId]/receive/definition";
import { SalesInvoiceMode } from "@/sales/enum";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import orderInvoice from "@/sales/order/[orderId]/invoice/definition";
import vatReturn from "@/tax/vat-return/definition";

import { FIELDS } from "../fields";
import { CABLE_LINE_ID, newSupplierPhone } from "../samples/app-samples";
import { newestBill } from "../samples/ledger";
import { ask } from "./ask.test-helper";
import { createSampleCompany, type SampleCompany } from "./company";
import { COMPANY_JOBS, type SampleJob } from "./jobs";
import { fileSaved } from "./routes/reports";
import { JOB_STARTS } from "./starts";

const addressOf = z.record(z.string(), z.string()).optional();
const sentTo = z
  .object({ stockLevelIds: z.array(z.string()).optional() })
  .catchall(z.union([z.string(), z.number()]).optional())
  .optional();

interface Pushed {
  endpoint: CreateApiEndpointAny;
  params?: z.output<typeof addressOf>;
  data?: z.output<typeof sentTo>;
}

/** What a note opens now: its record, or the list if there is none. */
function opened(company: SampleCompany, job: SampleJob): Pushed | undefined {
  const list = JOB_STARTS[job]?.list.GET;
  let pushed: Pushed | undefined = list && { endpoint: list };
  JOB_STARTS[job]?.open?.(
    {
      push: (endpoint, options) => {
        pushed = {
          endpoint,
          params: addressOf.parse(options?.urlPathParams),
          data: sentTo.parse(options?.data),
        };
      },
    },
    company,
  );
  return pushed;
}

/** Links the money on a line to the invoice the program proposes first. */
async function link(
  company: SampleCompany,
  lineId: string,
  targetType: "invoice" | "bill" = "invoice",
): Promise<void> {
  const { companyId } = company;
  const { documentCandidates, statementLine } = await ask(
    company,
    candidates.GET,
    { companyId, lineId },
  );
  await ask(company, split.POST, {
    companyId,
    lineId,
    confirm: true,
    allocations: [
      {
        targetType,
        targetId: documentCandidates?.[0]?.id ?? "",
        amount: statementLine.amount,
      },
    ],
  });
}

async function lastMonth(
  company: SampleCompany,
): Promise<typeof taxAdviser.GET.types.ResponseOutput> {
  const { from, to } = company.ledger.month;
  return ask(company, taxAdviser.GET, {
    companyId: company.companyId,
    dateFrom: new Date(from),
    dateTo: new Date(to),
  });
}

interface Play {
  /** Who or what the opened record is about. */
  subject: (company: SampleCompany, pushed: Pushed) => Promise<string | null>;
  expected: (company: SampleCompany) => string;
  /** Does it the way the opened screen does. */
  finish: (company: SampleCompany, pushed: Pushed) => Promise<void>;
}

const PLAYS: Partial<Record<SampleJob, Play>> = {
  payment: {
    subject: async (company, { data }) => {
      const { statementLine } = await ask(company, candidates.GET, {
        companyId: company.companyId,
        lineId: String(data?.lineId),
      });
      return statementLine.counterparty ?? null;
    },
    expected: ({ t }) => t("names.huber"),
    finish: (company, { data }) => link(company, String(data?.lineId)),
  },
  cable: {
    subject: async (company, { data, params }) => {
      if (params?.poId) {
        const { result } = await ask(company, purchaseOrder.GET, {}, {
          poId: params.poId,
        });
        return result?.lines[0]?.description ?? null;
      }
      const { rows } = await ask(company, replenishment.GET, {
        companyId: company.companyId,
      });
      return (
        rows.find(({ id }) => data?.stockLevelIds?.includes(id))?.productName ??
        null
      );
    },
    expected: ({ t, books }) =>
      `${t("products.cable")} (${t(`units.${books.goods.cable.unit}`)})`,
    finish: async (company, { data }) => {
      await ask(company, order.POST, {
        companyId: company.companyId,
        stockLevelIds: data?.stockLevelIds ?? [],
      });
    },
  },
  leave: {
    subject: async (company, { params }) => {
      const { requests } = await ask(company, timeOff.GET, {
        requestId: params?.requestId,
      });
      return requests[0]?.employeeName ?? null;
    },
    expected: ({ t }) => t("names.vogt"),
    finish: async (company, { params }) => {
      await ask(company, approve.POST, {}, {
        requestId: params?.requestId ?? "",
      });
    },
  },
  quoteToInvoice: {
    subject: async (company, { params }) =>
      (await ask(company, salesOrder.GET, {}, { orderId: params?.orderId ?? "" }))
        .partnerName,
    expected: ({ t }) => t("names.lindner"),
    finish: async (company, { params }) => {
      const { invoice } = await ask(
        company,
        orderInvoice.POST,
        { mode: SalesInvoiceMode.DELIVERED },
        { orderId: params?.orderId ?? "" },
      );
      await ask(company, send.POST, {}, { invoiceId: invoice.invoiceId });
    },
  },
  hours: {
    subject: async (company, { params }) =>
      (
        await ask(company, project.GET, undefined, {
          projectId: params?.projectId ?? "",
        })
      ).name,
    expected: ({ t }) => t("names.lindner"),
    finish: async (company, { params }) => {
      const { invoice } = await ask(
        company,
        projectInvoice.POST,
        { mode: ProjectInvoiceMode.HOURS },
        { projectId: params?.projectId ?? "" },
      );
      await ask(company, send.POST, {}, { invoiceId: invoice.invoiceId });
    },
  },
  signOff: {
    subject: async (company, { params }) =>
      (await ask(company, task.GET, undefined, { taskId: params?.taskId ?? "" }))
        .title,
    expected: ({ t }) => t("tasks.signOff"),
    finish: async (company, { params }) => {
      await ask(
        company,
        moveTask.POST,
        { status: ProjectTaskStatus.DONE },
        { taskId: params?.taskId ?? "" },
      );
      const { status } = await ask(company, task.GET, undefined, {
        taskId: params?.taskId ?? "",
      });
      expect(status).toBe(ProjectTaskStatus.DONE);
    },
  },
  key: {
    subject: async (company, { params }) =>
      (await ask(company, task.GET, undefined, { taskId: params?.taskId ?? "" }))
        .title,
    expected: ({ t }) => t("tasks.key"),
    finish: async (company, { params }) => {
      await ask(company, moveTask.POST, { status: ProjectTaskStatus.DONE }, {
        taskId: params?.taskId ?? "",
      });
    },
  },
  handover: {
    subject: async (company) =>
      (await lastMonth(company)).companyName,
    expected: ({ t }) => t("names.company"),
    finish: async (company) => {
      const before = await lastMonth(company);
      const file = await ask(company, handover.POST, {
        companyId: company.companyId,
        dateFrom: new Date(before.fromOut),
        dateTo: new Date(before.toOut),
      });
      // The page promised exactly what is in the file.
      expect(file).toMatchObject({
        bookingCount: before.bookingCount,
        partnerCount: before.partnerCount,
        documentCount: before.documentCount,
      });
      const batch = readExtf(unzipped(file.contents, "EXTF_Buchungsstapel.csv"));
      expect(batch?.rows).toHaveLength(file.bookingCount);
      const revenue = company.records.reports.revenue.map(({ code }) => code);
      const amounts = (batch?.rows ?? [])
        .filter(({ fields }) => revenue.includes(fields[6] ?? ""))
        .map(({ fields }) => Number((fields[0] ?? "").replace(",", ".")));
      // With VAT, as DATEV wants it: the sales of the profit and loss.
      expect(amounts.reduce((a, b) => a + b, 0)).toBeCloseTo(
        company.records.reports.totalRevenue * 1.19,
        0,
      );
      expect((await lastMonth(company)).handovers[0]?.filename).toBe(
        file.filename,
      );
    },
  },
  vatReturn: {
    subject: async (company) =>
      (await ask(company, vatReturn.GET, {
        companyId: company.companyId,
      })).returnCompanyName ?? null,
    expected: ({ t }) => t("names.company"),
    finish: async (company) => {
      const { headline, kvFileName, kvXml, exportCsv, exportCsvFileName } =
        await ask(company, vatReturn.GET, {
        companyId: company.companyId,
      });
      const period = company.ledger.month.to.slice(0, 7);
      expect(kvFileName).toEndWith(`_${period}.xml`);
      expect(kvXml).toContain(`<Kz83>${headline?.netDue.toFixed(2)}</Kz83>`);
      // The table is a real one too, but it is not the return.
      expect(exportCsv).toContain(`${headline?.netDue.toFixed(2)}`);
      fileSaved(company, exportCsvFileName);
      expect(company.isDone("vatReturn")).toBe(false);
      fileSaved(company, kvFileName);
    },
  },
  logHours: {
    subject: async (company, { data, params }) =>
      (
        await ask(company, task.GET, undefined, {
          taskId: String(data?.taskId ?? params?.taskId),
        })
      ).projectName,
    expected: ({ t }) => t("names.berger"),
    finish: async (company, { data }) => {
      const taskId = String(data?.taskId);
      const before = await ask(company, task.GET, undefined, { taskId });
      await ask(company, logTime.POST, {
        projectId: String(data?.projectId),
        taskId,
        employeeId: String(data?.employeeId),
        hours: Number(data?.hours),
        description: before.title,
      });
      const after = await ask(company, task.GET, undefined, { taskId });
      expect(after.loggedHours).toBe(before.loggedHours + 3);
    },
  },
  cash: {
    subject: async (company, { params }) =>
      (
        await ask(company, invoice.GET, undefined, {
          invoiceId: params?.invoiceId ?? "",
        })
      ).customerName,
    expected: ({ t }) => t("names.sommer"),
    finish: async (company, { params, data }) => {
      const invoiceId = params?.invoiceId ?? "";
      expect(data?.method).toBe(ManualPaymentMethod.CASH);
      await ask(
        company,
        recordPayment.POST,
        { amount: Number(data?.amount), method: ManualPaymentMethod.CASH },
        { invoiceId },
      );
      const paid = await ask(company, invoice.GET, undefined, { invoiceId });
      expect(paid).toMatchObject({ status: InvoiceStatus.PAID, amountDue: 0 });
      expect(paid.receipts.map(({ amount }) => amount)).toEqual([
        Number(paid.amount),
      ]);
    },
  },
  payBill: {
    subject: async (company, { params }) =>
      (
        await ask(company, bill.GET, undefined, {
          billId: params?.billId ?? "",
        })
      ).supplierName,
    expected: ({ t }) => t("names.kabel"),
    finish: async (company, { params }) => {
      const billId = params?.billId ?? "";
      const [account] = (
        await ask(company, accounts.GET, { companyId: company.companyId })
      ).accounts;
      const before = await ask(company, bill.GET, undefined, { billId });
      await ask(
        company,
        payBill.POST,
        { accountNodeId: account?.id, amount: before.openAmount ?? 0 },
        { billId },
      );
      expect(await ask(company, bill.GET, undefined, { billId })).toMatchObject(
        {
          status: BillStatus.PAID,
          openAmount: 0,
          amountPaid: before.total,
        },
      );
    },
  },
  expense: {
    subject: async (company, { params }) =>
      (
        await ask(company, expense.GET, undefined, {
          reportId: params?.reportId ?? "",
        })
      ).employeeName,
    expected: ({ t }) => t("names.weber"),
    finish: async (company, { params }) => {
      const reportId = params?.reportId ?? "";
      const waits = await ask(company, expense.GET, undefined, { reportId });
      expect(waits.canDecide).toBe(true);
      await ask(company, approveExpense.POST, undefined, { reportId });
      const decided = await ask(company, expense.GET, undefined, { reportId });
      expect(decided.status).toBe(ExpenseReportStatus.APPROVED);
      expect(decided.canDecide).toBe(false);
      expect(decided.approvedAt).not.toBeNull();
    },
  },
  delivery: {
    subject: async (company, { params }) =>
      (
        await ask(company, purchaseOrder.GET, undefined, {
          poId: params?.poId ?? "",
        })
      ).result?.vendorName ?? null,
    expected: ({ t }) => t("names.kabel"),
    finish: async (company, { params }) => {
      const poId = params?.poId ?? "";
      const inStore = async (): Promise<[number, number]> => {
        const [level] = (
          await ask(company, stock.GET, { companyId: company.companyId })
        ).stockLevels;
        return [level?.quantityOnHand ?? 0, level?.quantityOnOrder ?? 0];
      };
      const [lay, came] = await inStore();
      const { result } = await ask(company, purchaseOrder.GET, undefined, {
        poId,
      });
      const [cable, sockets] = result?.lines ?? [];
      if (!cable || !sockets) {
        return expect.unreachable("the order has no lines");
      }
      // The sockets are still missing.
      const first = await ask(
        company,
        receive.POST,
        {
          lines: [{ poLineId: cable.id, quantityReceived: cable.quantity }],
        },
        { poId },
      );
      expect(first.result?.status).toBe(PurchaseOrderStatus.PARTIALLY_RECEIVED);
      expect(await inStore()).toEqual([
        lay + cable.quantity,
        came - cable.quantity,
      ]);
      const rest = await ask(
        company,
        receive.POST,
        {
          lines: [{ poLineId: sockets.id, quantityReceived: sockets.quantity }],
        },
        { poId },
      );
      expect(rest.result?.status).toBe(PurchaseOrderStatus.RECEIVED);
      const after = await ask(company, purchaseOrder.GET, undefined, { poId });
      expect(after.result?.receipts).toHaveLength(2);
      expect(
        after.result?.lines.every(
          ({ quantity, quantityReceived }) => quantity === quantityReceived,
        ),
      ).toBe(true);
    },
  },
  cancel: {
    subject: async (company, { params }) =>
      (
        await ask(company, contract.GET, undefined, {
          contractId: params?.contractId ?? "",
        })
      ).contract.partnerName,
    expected: ({ t }) => t("names.netz"),
    finish: async (company, { params, data }) => {
      const contractId = params?.contractId ?? "";
      await ask(
        company,
        contractStatus.POST,
        {
          action: ContractAction.TERMINATE,
          effectiveDate: String(data?.effectiveDate),
          note: String(data?.note),
        },
        { contractId },
      );
      const ended = await ask(company, contract.GET, undefined, { contractId });
      expect(ended.contract).toMatchObject({
        status: ContractStatus.TERMINATED,
        terminationReason: data?.note,
      });
    },
  },
  price: {
    subject: async (company, { params }) =>
      (
        await ask(company, product.GET, undefined, {
          productId: params?.productId ?? "",
        })
      ).result.name,
    expected: ({ t }) => t("products.socket"),
    finish: async (company, { params }) => {
      const productId = params?.productId ?? "";
      const { result } = await ask(company, product.GET, undefined, {
        productId,
      });
      await ask(
        company,
        editProduct.PATCH,
        { fields: { name: result.name, basePrice: 7.9 } },
        { productId },
      );
      expect(
        (await ask(company, product.GET, undefined, { productId })).result
          .basePrice,
      ).toBe(7.9);
    },
  },
  nextCall: {
    subject: async (company, { params, data }) =>
      (
        await ask(company, request.GET, undefined, {
          opportunityId: String(data?.opportunityId ?? params?.opportunityId),
        })
      ).customer,
    expected: ({ t }) => t("names.maier"),
    finish: async (company, { data }) => {
      const opportunityId = String(data?.opportunityId);
      await ask(company, recordCall.POST, {
        opportunityId,
        completedActivityId: String(data?.completedActivityId),
        completedCallNote: String(data?.completedCallNote),
        summary: String(data?.summary),
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      });
      const { activities } = await ask(company, request.GET, undefined, {
        opportunityId,
      });
      expect(activities.map(({ doneAt }) => doneAt !== null)).toEqual([
        false,
        true,
      ]);
    },
  },
  newNumber: {
    subject: async (company, { params }) =>
      (
        await ask(company, partner.GET, undefined, {
          partnerId: params?.partnerId ?? "",
        })
      ).name,
    expected: ({ t }) => t("names.kabel"),
    finish: async (company, { params }) => {
      const partnerId = params?.partnerId ?? "";
      const before = await ask(company, partner.GET, undefined, { partnerId });
      const phone = newSupplierPhone(company.locale);
      expect(before.phone).not.toBe(phone);
      await ask(
        company,
        editPartner.PATCH,
        { name: before.name, city: before.city ?? undefined, phone },
        { partnerId },
      );
      expect(
        await ask(company, partner.GET, undefined, { partnerId }),
      ).toMatchObject({ phone, city: before.city });
    },
  },
  extra: {
    subject: async (company, { params }) =>
      (
        await ask(company, quote.GET, undefined, {
          estimateId: params?.estimateId ?? "",
        })
      ).customerName,
    expected: ({ t }) => t("names.berger"),
    finish: async (company, { params }) => {
      const estimateId = params?.estimateId ?? "";
      await ask(company, sendQuote.POST, {}, { estimateId });
      const { status } = await ask(company, quote.GET, undefined, {
        estimateId,
      });
      expect(status).toBe(EstimateStatus.SENT);
    },
  },
};

/** The one file inside a ZIP whose entries are stored as they are. */
function unzipped(contents: string, name: string): Uint8Array {
  const zip = Buffer.from(contents, "base64");
  const at = zip.indexOf(name) - 30;
  const from = at + 30 + name.length;
  return zip.subarray(from, from + zip.readUInt32LE(at + 18));
}

/** The chat draws its letters itself: they have no record to open. */
function playable(field: (typeof FIELDS)[number]): SampleJob[] {
  return COMPANY_JOBS[field].filter(
    (job) => job !== "reminder" && job !== "finding",
  );
}

/** What the note opens is about the one it names, and still to be done. */
async function waits(
  company: SampleCompany,
  job: SampleJob,
  before: readonly SampleJob[],
): Promise<{ own: Play; pushed: Pushed; when: string }> {
  const own = PLAYS[job];
  const pushed = opened(company, job);
  const when = `${company.field}: ${job} after ${before.join(", ") || "nothing"}`;
  if (!own || !pushed) {
    return expect.unreachable(`${when} opens nothing`);
  }
  expect(company.isDone(job), when).toBe(false);
  expect(await own.subject(company, pushed), when).toBe(own.expected(company));
  return { own, pushed, when };
}

/** Takes the note, looks who it is about, and does what it says. */
async function play(
  company: SampleCompany,
  job: SampleJob,
  before: readonly SampleJob[],
): Promise<void> {
  const { own, pushed, when } = await waits(company, job, before);
  await own.finish(company, pushed);
  expect(company.isDone(job), when).toBe(true);
  for (const other of playable(company.field)) {
    expect(company.isDone(other), `${when}: ${other}`).toBe(
      other === job || before.includes(other),
    );
  }
  // Opened again it still shows the same one.
  const again = opened(company, job);
  if (again) {
    expect(await own.subject(company, again), when).toBe(own.expected(company));
  }
}

test("a bill and the transfer that paid it settle each other", async () => {
  const waiting = async (company: SampleCompany): Promise<string[]> =>
    (
      await ask(company, bank.GET, { companyId: company.companyId, page: 1 })
    ).lines.map(({ id }) => id);

  const inBills = createSampleCompany("trade", "de-DE");
  expect(await waiting(inBills)).toContain(CABLE_LINE_ID);
  await play(inBills, "payBill", []);
  expect(await waiting(inBills)).not.toContain(CABLE_LINE_ID);

  const inBank = createSampleCompany("trade", "de-DE");
  const { supplierName, id: billId } = inBank.records.bills.bills.find(
    ({ billNumber }) =>
      billNumber === newestBill(inBank.ledger, "kabel")?.number,
  ) ?? { supplierName: "", id: "" };
  expect(supplierName).toBe(inBank.t("names.kabel"));
  await link(inBank, CABLE_LINE_ID, "bill");
  expect(await ask(inBank, bill.GET, undefined, { billId })).toMatchObject({
    status: BillStatus.PAID,
    openAmount: 0,
  });
  expect(inBank.isDone("payBill")).toBe(true);
  await ask(inBank, followup.POST, {
    companyId: inBank.companyId,
    lineId: CABLE_LINE_ID,
    action: "release",
    confirm: true,
  });
  expect(inBank.isDone("payBill")).toBe(false);
  expect(
    (await ask(inBank, bill.GET, undefined, { billId })).openAmount,
  ).toBeGreaterThan(0);
});

function orders<T>(all: readonly T[], length = all.length): T[][] {
  return length === 0
    ? [[]]
    : all.flatMap((first) =>
        orders(
          all.filter((other) => other !== first),
          length - 1,
        ).map((rest) => [first, ...rest]),
      );
}

/** A company where somebody did these jobs, in this order. */
async function playFirst(
  field: (typeof FIELDS)[number],
  start: readonly SampleJob[],
): Promise<{ company: SampleCompany; rest: SampleJob[] }> {
  const company = createSampleCompany(field, "de-DE");
  for (const [index, job] of start.entries()) {
    await play(company, job, start.slice(0, index));
  }
  return {
    company,
    rest: playable(field).filter((job) => !start.includes(job)),
  };
}

/** The work of a test, by the job that comes first. */
const FIRST_JOBS = FIELDS.flatMap((field) =>
  playable(field).map((job) => [field, job] as const),
);

test.each(FIRST_JOBS)(
  "%s: %s first, then any two others: every note opens the record it names",
  async (field, first) => {
    const others = playable(field).filter((job) => job !== first);
    for (const next of orders(others, 2)) {
      const start = [first, ...next];
      const { company, rest } = await playFirst(field, start);
      for (const job of rest) {
        await waits(company, job, start);
      }
    }
  },
  60_000,
);

test.each(FIRST_JOBS)(
  "%s: %s first, then another, then all the rest",
  async (field, first) => {
    for (const second of playable(field).filter((job) => job !== first)) {
      const before = [first, second];
      const { company, rest } = await playFirst(field, before);
      for (const job of rest) {
        await play(company, job, before);
        before.push(job);
      }
    }
  },
  60_000,
);

test.each(FIELDS)(
  "%s: money of another customer is not the money of the guest house",
  async (field) => {
    const company = createSampleCompany(field, "de-DE");
    await play(company, "quoteToInvoice", []);
    const { lines } = await ask(company, bank.GET, {
      companyId: company.companyId,
      page: 1,
    });
    const other = lines.find(
      ({ counterparty }) => counterparty === company.t("names.lindner"),
    );
    await link(company, other?.id ?? "");
    expect(company.isDone("payment")).toBe(false);
    await play(company, "payment", ["quoteToInvoice"]);

    // Taken back it waits again.
    await ask(company, followup.POST, {
      companyId: company.companyId,
      lineId: String(opened(company, "payment")?.data?.lineId),
      action: "release",
      confirm: true,
    });
    await play(company, "payment", ["quoteToInvoice"]);
  },
);
