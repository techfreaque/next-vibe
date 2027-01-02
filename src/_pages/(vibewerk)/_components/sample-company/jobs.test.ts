import { expect, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import handover from "@/chart-of-accounts/datev/export/definition";
import { readExtf } from "@/chart-of-accounts/datev/extf";
import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import bank from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import timeOff from "@/hr/time-off/request/list/definition";
import replenishment from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import { EstimateStatus } from "@/payment/enum";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import sendQuote from "@/payment/estimate/[estimateId]/send/definition";
import send from "@/payment/invoice/[invoiceId]/send/definition";
import { ProjectInvoiceMode, ProjectTaskStatus } from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import projectInvoice from "@/projects/project/[projectId]/invoice/definition";
import task from "@/projects/task/[taskId]/get/definition";
import moveTask from "@/projects/task/[taskId]/move/definition";
import logTime from "@/projects/timesheet/create/definition";
import purchaseOrder from "@/purchasing/order/[poId]/get/definition";
import { SalesInvoiceMode } from "@/sales/enum";
import salesOrder from "@/sales/order/[orderId]/get/definition";
import orderInvoice from "@/sales/order/[orderId]/invoice/definition";

import { FIELDS } from "../fields";
import { ask } from "./ask.test-helper";
import { createSampleCompany, type SampleCompany } from "./company";
import { COMPANY_JOBS, type SampleJob } from "./jobs";
import { JOB_STARTS } from "./starts";

interface Pushed {
  endpoint: CreateApiEndpointAny;
  params?: Record<string, string>;
  data?: Record<string, string | string[] | number>;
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
          params: options?.urlPathParams,
          data: options?.data,
        };
      },
    },
    company,
  );
  return pushed;
}

/** Links the money on a line to the invoice the program proposes first. */
async function link(company: SampleCompany, lineId: string): Promise<void> {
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
        targetType: "invoice",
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
    expected: ({ t }) => `${t("products.cable")} (${t("units.metre")})`,
    finish: async (company, { data }) => {
      await ask(company, order.POST, {
        companyId: company.companyId,
        stockLevelIds: [data?.stockLevelIds ?? []].flat(),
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

/** The chat draws the reminder itself: it has no record to open. */
function playable(field: (typeof FIELDS)[number]): SampleJob[] {
  return COMPANY_JOBS[field].filter((job) => job !== "reminder");
}

/** Takes the note, looks who it is about, and does what it says. */
async function play(
  company: SampleCompany,
  job: SampleJob,
  before: readonly SampleJob[],
): Promise<void> {
  const own = PLAYS[job];
  const pushed = opened(company, job);
  const when = `${company.field}: ${job} after ${before.join(", ") || "nothing"}`;
  if (!own || !pushed) {
    return expect.unreachable(`${when} opens nothing`);
  }
  expect(company.isDone(job), when).toBe(false);
  expect(await own.subject(company, pushed), when).toBe(own.expected(company));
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

test.each(FIELDS)(
  "%s: every note opens the record it names, in every order",
  async (field) => {
    const jobs = playable(field);
    // All orders of the four everybody has. More of them: any three in a row,
    // and after them the rest.
    for (const start of orders(jobs, Math.min(4, jobs.length))) {
      const company = createSampleCompany(field, "de-DE");
      const before: SampleJob[] = [];
      for (const job of [
        ...start,
        ...jobs.filter((other) => !start.includes(other)),
      ]) {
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
