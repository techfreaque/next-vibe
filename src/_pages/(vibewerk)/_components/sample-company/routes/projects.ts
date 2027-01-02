import {
  ProjectBillingMode,
  ProjectStatus,
  ProjectTaskStatus,
  TaskActivityKind,
} from "@/projects/enum";
import project from "@/projects/project/[projectId]/get/definition";
import projects from "@/projects/project/list/definition";
import get from "@/projects/task/[taskId]/get/definition";
import tasks, {
  type TaskListResponseOutput,
} from "@/projects/task/list/definition";
import timesheets, {
  type TimesheetListResponseOutput,
} from "@/projects/timesheet/list/definition";

import { PEOPLE } from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import { samplePlace } from "../../samples/place";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";

type Task = TaskListResponseOutput["tasks"][number];
type Entry = TimesheetListResponseOutput["entries"][number];

/** Days ago that a job was entered. */
const ENTERED = -9;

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

export const projectAnswers = [
  sampleAnswer(tasks.GET, ({ records }, { data }) => {
    const rows = records.projects.tasks.filter(
      (row) =>
        found(data.search, row.title, row.projectName, row.assigneeName) &&
        (!data.status || row.status === data.status) &&
        (!data.projectId || row.projectId === data.projectId) &&
        (!data.assigneeEmployeeId ||
          row.assigneeEmployeeId === data.assigneeEmployeeId),
    );
    return { ...records.projects, total: rows.length, tasks: rows };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const task = company.records.projects.tasks.find(
        ({ id }) => id === urlPathParams.taskId,
      );
      if (!task) {
        return undefined;
      }
      const createdAt = `${sampleCalendar().day(ENTERED)}T08:30:00.000Z`;
      const createdByName = company.records.crm.opportunities[0]?.ownerName;
      return {
        id: task.id,
        companyId: company.companyId,
        title: task.title,
        description: null,
        projectId: task.projectId,
        projectName: task.projectName,
        parentId: null,
        parentTitle: null,
        status: task.status,
        priority: task.priority,
        assigneeEmployeeId: task.assigneeEmployeeId,
        assigneeName: task.assigneeName,
        assigneeLabel: null,
        tags: task.tags,
        links: [],
        dueDate: task.dueDate,
        overdue: false,
        deadline: task.deadline,
        plannedHours: task.plannedHours,
        createdByName: createdByName ?? null,
        createdAt,
        updatedAt: createdAt,
        newFromPeople: false,
        loggedHours: task.loggedHours,
        completedAt: null,
        canWrite: false,
        activities: [
          {
            id: `${task.id.slice(0, -5)}9${task.id.slice(-4)}`,
            kind: TaskActivityKind.CREATED,
            body: null,
            fromStatus: null,
            toStatus: null,
            changedFields: [],
            authorName: createdByName ?? null,
            authorAgent: null,
            createdAt,
          },
        ],
        subtasks: [],
      };
    }),
  ),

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
        billingMode: ProjectBillingMode.FIXED_PRICE,
        hoursLogged: row.hours,
        budgetHours: row.budget,
        toInvoiceAmount: 0,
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
      const hours = hoursOf(company, row.id).reduce(
        (sum, entry) => sum + entry.hours,
        0,
      );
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
        billingMode: ProjectBillingMode.FIXED_PRICE,
        hourlyRate: null,
        fixedPrice: null,
        currency: samplePlace(company.locale).currency,
        budgetHours: row.budget,
        dimensionId: null,
        startDate: sampleCalendar().day(ENTERED),
        endDate: row.end,
        description: null,
        canWrite: false,
        canInvoice: false,
        tasksOpen: row.tasks.filter(
          ({ status }) => status !== ProjectTaskStatus.DONE,
        ).length,
        tasksTotal: row.tasks.length,
        hoursLogged: hours,
        billableHours: hours,
        toInvoiceHours: hours,
        toInvoiceAmount: 0,
        invoicedHours: 0,
        invoicedAmount: 0,
        invoices: [],
      };
    }),
  ),

  sampleAnswer(timesheets.GET, ({ records: { timesheets: sheet } }, call) => {
    const { data } = call;
    const entries = (sheet?.entries ?? []).filter(
      (row) =>
        found(
          data.search,
          row.employeeName,
          row.projectName,
          row.description,
        ) &&
        (!data.billingState || row.billingState === data.billingState) &&
        (!data.projectId || row.projectId === data.projectId) &&
        (!data.employeeId || row.employeeId === data.employeeId),
    );
    return (
      sheet && {
        ...sheet,
        total: entries.length,
        totalHours: entries.reduce((sum, { hours }) => sum + hours, 0),
        entries,
      }
    );
  }),
];
