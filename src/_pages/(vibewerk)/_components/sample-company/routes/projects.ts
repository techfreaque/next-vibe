import { clockTime, workedMinutes } from "@/hr/shared/working-time";
import {
  ProjectBillingMode,
  ProjectInvoiceMode,
  ProjectStatus,
  ProjectTaskStatus,
  TimesheetBillingState,
} from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import invoice from "@/projects/project/[projectId]/invoice/definition";
import projects from "@/projects/project/list/definition";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";
import logTime from "@/projects/timesheet/create/definition";
import timesheets, {
  type TimesheetListResponseOutput,
} from "@/projects/timesheet/list/definition";

import { PEOPLE, PROJECTS } from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import { samplePlace } from "../../samples/place";
import { cents, sumOf } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";
import { draftInvoice } from "./invoices";
import { addHours, dayOf, ENTERED, newId } from "./tasks";

type Task = TaskListResponseOutput["tasks"][number];
type Billing = (typeof ProjectBillingMode)[keyof typeof ProjectBillingMode];
type Entry = TimesheetListResponseOutput["entries"][number];

/** The work for one customer: its jobs, its hours and what they agreed on. */
interface Work {
  id: string;
  name: string;
  partnerId: string | null;
  tasks: Task[];
  hours: number;
  budget: number;
  end: string | null;
}

function workOf({ records }: SampleCompany): Work[] {
  const byId = new Map<string, Work>();
  for (const task of records.projects.tasks) {
    const known = byId.get(task.projectId);
    byId.set(task.projectId, {
      id: task.projectId,
      name: task.projectName,
      partnerId:
        records.contacts.partners.find(({ name }) => name === task.projectName)
          ?.id ?? null,
      tasks: [...(known?.tasks ?? []), task],
      hours: (known?.hours ?? 0) + task.loggedHours,
      budget: (known?.budget ?? 0) + (task.plannedHours ?? 0),
      end: task.deadline,
    });
  }
  return [...byId.values()];
}

function hoursOf({ records }: SampleCompany, projectId: string): Entry[] {
  return (records.timesheets?.entries ?? []).filter(
    (entry) => entry.projectId === projectId,
  );
}

/** The work at the car dealer is billed by the hour, the rest at a fixed price. */
function billingOf({ books }: SampleCompany, { id }: Work): Billing {
  return books.areas
    ? ProjectBillingMode.NON_BILLABLE
    : id === PROJECTS.lindner
      ? ProjectBillingMode.TIME_AND_MATERIALS
      : ProjectBillingMode.FIXED_PRICE;
}

/** Hours on no invoice yet, and what they cost without VAT. */
function toInvoice(entries: readonly Entry[]): {
  entries: Entry[];
  hours: number;
  amount: number;
} {
  const open = entries.filter(
    ({ billingState }) => billingState === TimesheetBillingState.TO_INVOICE,
  );
  return {
    entries: open,
    hours: sumOf(open.map(({ hours }) => hours)),
    amount: sumOf(
      open.map(({ hours, hourlyRate }) => hours * (hourlyRate ?? 0)),
    ),
  };
}

export const projectAnswers = [
  sampleAnswer(projects.GET, (company, { data }) => {
    const rows = workOf(company).filter(
      (row) =>
        found(data.search, row.name) &&
        (!data.status || data.status === ProjectStatus.ACTIVE) &&
        (!data.partnerId || row.partnerId === data.partnerId) &&
        (!data.managerEmployeeId || data.managerEmployeeId === PEOPLE.aydin) &&
        !data.onlyOverdue,
    );
    return {
      total: rows.length,
      currentPage: 1,
      pageSizeApplied: 50,
      pageCount: 1,
      selectedCompanyId: company.companyId,
      canWrite: false,
      toInvoiceTotals: [],
      customFields: [],
      projects: rows.map((row) => ({
        id: row.id,
        name: row.name,
        code: null,
        status: ProjectStatus.ACTIVE,
        partnerId: row.partnerId,
        partnerName: row.partnerId && row.name,
        managerName: company.t("names.aydin"),
        billingMode: billingOf(company, row),
        hoursLogged: row.hours,
        budgetHours: row.budget,
        toInvoiceAmount: toInvoice(hoursOf(company, row.id)).amount,
        currency: samplePlace(company.locale).currency,
        overdue: false,
        endDate: row.end,
        custom: {},
      })),
    };
  }),

  toLookAt(
    sampleAnswer(project.GET, (company, { urlPathParams }) => {
      const row = workOf(company).find(
        ({ id }) => id === urlPathParams.projectId,
      );
      if (!row) {
        return undefined;
      }
      const entries = hoursOf(company, row.id);
      const hours = sumOf(entries.map((entry) => entry.hours));
      const open = toInvoice(entries);
      const billingMode = billingOf(company, row);
      const billed = new Set(entries.map(({ invoiceId }) => invoiceId));
      return {
        id: row.id,
        companyId: company.companyId,
        name: row.name,
        code: null,
        status: ProjectStatus.ACTIVE,
        partnerId: row.partnerId,
        partnerName: row.partnerId && row.name,
        managerEmployeeId: PEOPLE.aydin,
        managerName: company.t("names.aydin"),
        billingMode,
        hourlyRate:
          billingMode === ProjectBillingMode.TIME_AND_MATERIALS
            ? company.books.goods.hour.price
            : null,
        fixedPrice: null,
        currency: samplePlace(company.locale).currency,
        budgetHours: row.budget,
        dimensionId: null,
        startDate: sampleCalendar().day(ENTERED),
        endDate: row.end,
        description: null,
        canWrite: false,
        canInvoice: open.hours > 0,
        tasksOpen: row.tasks.filter(
          ({ status }) => status !== ProjectTaskStatus.DONE,
        ).length,
        tasksTotal: row.tasks.length,
        hoursLogged: hours,
        billableHours: hours,
        toInvoiceHours: open.hours,
        toInvoiceAmount: open.amount,
        invoicedHours: 0,
        invoicedAmount: 0,
        invoices: company.records.invoices.invoices
          .filter(({ id }) => billed.has(id))
          .map((bill) => {
            const own = entries.filter(
              ({ invoiceId }) => invoiceId === bill.id,
            );
            const days = own.map(({ entryDate }) => entryDate).toSorted();
            return {
              invoiceId: bill.id,
              number: bill.invoiceNumber ?? "",
              status: bill.status,
              hours: sumOf(own.map((entry) => entry.hours)),
              periodStart: days[0] ?? null,
              periodEnd: days.at(-1) ?? null,
              createdAt: bill.createdAt.toISOString(),
            };
          }),
      };
    }),
    // Hours that are on no invoice yet wait for the visitor.
    (company, { projectId = "" }) =>
      toInvoice(hoursOf(company, projectId)).hours === 0,
  ),

  sampleAnswer(invoice.POST, (company, { data, urlPathParams }) => {
    const { records, shop } = company;
    const { projectId } = urlPathParams;
    const from = dayOf(data.fromDate);
    const to = dayOf(data.upToDate);
    const { entries, hours } = toInvoice(
      hoursOf(company, projectId).filter(
        ({ entryDate }) =>
          (!from || entryDate >= from) && (!to || entryDate <= to),
      ),
    );
    const [first] = entries;
    if (!first || !records.timesheets) {
      return undefined;
    }
    if (
      data.mode !== ProjectInvoiceMode.HOURS ||
      (data.taxRate ?? shop.rate) !== shop.rate
    ) {
      return ONLY_IN_PROGRAM;
    }
    const { id, sums } = draftInvoice(
      company,
      first.projectName,
      [
        {
          good: "hour",
          description: first.description,
          quantity: hours,
          unitPrice: first.hourlyRate ?? 0,
        },
      ],
      undefined,
    );
    const days = entries.map(({ entryDate }) => entryDate).toSorted();
    company.change({
      timesheets: {
        ...records.timesheets,
        entries: records.timesheets.entries.map((entry) =>
          entries.includes(entry)
            ? {
                ...entry,
                billingState: TimesheetBillingState.INVOICED,
                inDraft: true,
                invoiceId: id,
              }
            : entry,
        ),
      },
    });
    company.finish("hours");
    return {
      invoice: {
        invoiceId: id,
        number: "",
        mode: data.mode,
        hours,
        periodStart: days[0] ?? null,
        periodEnd: days.at(-1) ?? null,
        entryCount: entries.length,
        lineCount: sums.lines.length,
        taxRate: shop.rate,
        netAmount: sums.subtotal,
        taxAmount: sums.taxAmount,
        total: sums.total,
        currency: samplePlace(company.locale).currency,
      },
    };
  }),

  sampleAnswer(logTime.POST, (company, { data }) => {
    const { records } = company;
    const work = workOf(company).find(({ id }) => id === data.projectId);
    const employeeId = data.employeeId ?? PEOPLE.lang;
    const person = records.employees.employees.find(
      ({ id }) => id === employeeId,
    );
    const start = clockTime(data.startTime);
    const end = clockTime(data.endTime);
    const breakMinutes = data.breakMinutes ?? 0;
    const hours =
      start && end
        ? cents(
            workedMinutes({ startTime: start, endTime: end, breakMinutes }) /
              60,
          )
        : (data.hours ?? 0);
    if (!work || !person || !records.timesheets || hours <= 0) {
      return undefined;
    }
    const byHour =
      billingOf(company, work) === ProjectBillingMode.TIME_AND_MATERIALS;
    const billable = (data.billable ?? true) && byHour;
    const entry: Entry = {
      id: newId(),
      entryDate: dayOf(data.entryDate) ?? sampleCalendar().day(0),
      employeeId,
      employeeName: person.name,
      projectId: work.id,
      projectName: work.name,
      taskId: data.taskId ?? null,
      taskTitle: work.tasks.find(({ id }) => id === data.taskId)?.title ?? null,
      description: data.description,
      hours,
      startTime: start,
      endTime: end,
      breakMinutes,
      billable,
      hourlyRate: billable
        ? (data.hourlyRate ?? company.books.goods.hour.price)
        : null,
      billingState: billable
        ? TimesheetBillingState.TO_INVOICE
        : TimesheetBillingState.NON_BILLABLE,
      inDraft: false,
      invoiceId: null,
      invoiceNumber: null,
      canChange: false,
    };
    company.change({
      timesheets: {
        ...records.timesheets,
        entries: [entry, ...records.timesheets.entries].toSorted((a, b) =>
          b.entryDate.localeCompare(a.entryDate),
        ),
      },
    });
    addHours(company, data.taskId, hours);
    if (work.id === PROJECTS.berger && employeeId === PEOPLE.weber) {
      company.finish("logHours");
    }
    return { entry: { ...entry, workingTimeNotes: [] } };
  }),

  sampleAnswer(timesheets.GET, ({ records: { timesheets: sheet } }, call) => {
    const { data } = call;
    const from = dayOf(data.fromDate);
    const to = dayOf(data.upToDate);
    const entries = (sheet?.entries ?? []).filter(
      (row) =>
        found(
          data.search,
          row.employeeName,
          row.projectName,
          row.description,
        ) &&
        (!from || row.entryDate >= from) &&
        (!to || row.entryDate <= to) &&
        (!data.billingState || row.billingState === data.billingState) &&
        (!data.projectId || row.projectId === data.projectId) &&
        (!data.employeeId || row.employeeId === data.employeeId),
    );
    return (
      sheet && {
        ...sheet,
        canWrite: true,
        periodStart: from,
        periodEnd: to,
        total: entries.length,
        totalHours: entries.reduce((sum, { hours }) => sum + hours, 0),
        entries,
      }
    );
  }),
];
