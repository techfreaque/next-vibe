import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import {
  CronTaskEnabledFilter,
  CronTaskHiddenFilter,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";

import { mkCronTaskRow } from "@/_pages/(unbottled)/story/_components/demo-cron-task";
import { ContractKind, ContractStatus, ExpiryState } from "@/contracts/enum";
import type { ContractsResponse } from "@/contracts/list/definition";
import { EstimateStatus } from "@/payment/enum";
import type estimateList from "@/payment/estimate/list/definition";
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import type { TaskMoveResponseOutput } from "@/projects/task/[taskId]/move/definition";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";

import type { scopedTranslation } from "../i18n";
import { prices } from "../offer";

type SiteT = ReturnType<(typeof scopedTranslation)["scopedT"]>["t"];
type ScheduleResponse = (typeof cronTasks.GET)["types"]["ResponseOutput"];

type QuotesResponse = (typeof estimateList.GET)["types"]["ResponseOutput"];

export const SAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000201";
const SAMPLE_USER_ID = "00000000-0000-4000-8000-000000000203";
export const SAMPLE_TASK_ID = "00000000-0000-4000-8000-000000000211";
const projectId = "00000000-0000-4000-8000-000000000202";

/** Every day at seven, as the scheduler stores it. */
const EVERY_MORNING = "0 7 * * *";

/** Who the page speaks to, in the order of the tabs. */
export const FIELDS = ["office", "trade", "firm", "security"] as const;
export type Field = (typeof FIELDS)[number];

type Job = TaskListResponseOutput["tasks"][number];

const PEOPLE = {
  lang: ["00000000-0000-4000-8000-000000000221", "Petra Lang"],
  weber: ["00000000-0000-4000-8000-000000000222", "Jonas Weber"],
  aydin: ["00000000-0000-4000-8000-000000000223", "Selin Aydin"],
  kern: ["00000000-0000-4000-8000-000000000224", "Tobias Kern"],
} as const;

function job(
  id: string,
  text: { title: string; project: string },
  person: keyof typeof PEOPLE,
  due: string,
  hours: readonly [logged: number, planned: number],
  status: Job["status"],
  priority: Job["priority"],
): Job {
  const [assigneeEmployeeId, assigneeName] = PEOPLE[person];
  return {
    id,
    title: text.title,
    projectId,
    projectName: text.project,
    parentId: null,
    tags: [],
    tagLine: "",
    newFromPeople: false,
    completedAt: null,
    overdue: false,
    status,
    priority,
    assigneeEmployeeId,
    assigneeName,
    lastActivityAt: "2027-01-11T08:10:00.000Z",
    deadline: due,
    dueDate: due,
    loggedHours: hours[0],
    plannedHours: hours[1],
  };
}

function jobList(tasks: Job[]): TaskListResponseOutput {
  return {
    currentPage: 1,
    pageSizeApplied: 20,
    pageCount: 1,
    total: tasks.length,
    selectedCompanyId: SAMPLE_COMPANY_ID,
    canWrite: false,
    statusCounts: {},
    tasks,
  };
}

/** The town hall: what the works yard has to do. */
export function openJobs(t: SiteT): TaskListResponseOutput {
  const text = (
    item: "first" | "second" | "third",
  ): { title: string; project: string } => ({
    title: t(`cases.groups.office.tasks.${item}.title`),
    project: t(`cases.groups.office.tasks.${item}.project`),
  });
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  return jobList([
    job(
      SAMPLE_TASK_ID,
      text("first"),
      "lang",
      "2027-01-13",
      [1, 3],
      IN_PROGRESS,
      HIGH,
    ),
    job(
      "00000000-0000-4000-8000-000000000212",
      text("second"),
      "weber",
      "2027-01-15",
      [0, 2],
      TODO,
      NORMAL,
    ),
    job(
      "00000000-0000-4000-8000-000000000213",
      text("third"),
      "lang",
      "2027-01-20",
      [0, 1],
      TODO,
      NORMAL,
    ),
  ]);
}

/** The security team: findings of a test as tasks. */
export function findings(t: SiteT): TaskListResponseOutput {
  const text = (
    item: "first" | "second" | "third" | "fourth",
  ): { title: string; project: string } => ({
    title: t(`cases.groups.security.tasks.${item}.title`),
    project: t(`cases.groups.security.tasks.${item}.project`),
  });
  const { IN_PROGRESS, REVIEW, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL, URGENT } = TaskPriority;
  return jobList([
    job(
      "00000000-0000-4000-8000-000000000231",
      text("first"),
      "kern",
      "2027-01-12",
      [2, 2],
      REVIEW,
      URGENT,
    ),
    job(
      "00000000-0000-4000-8000-000000000232",
      text("second"),
      "aydin",
      "2027-01-14",
      [1, 4],
      IN_PROGRESS,
      HIGH,
    ),
    job(
      "00000000-0000-4000-8000-000000000233",
      text("third"),
      "kern",
      "2027-01-22",
      [0, 6],
      TODO,
      HIGH,
    ),
    job(
      "00000000-0000-4000-8000-000000000234",
      text("fourth"),
      "aydin",
      "2027-01-29",
      [0, 1],
      TODO,
      NORMAL,
    ),
  ]);
}

/** The trades business: quotes that went out. */
export function quotes(): QuotesResponse {
  const quote = (
    number: string,
    customer: string,
    status: QuotesResponse["estimates"][number]["status"],
    total: number,
    created: string,
    validUntil: string,
  ): QuotesResponse["estimates"][number] => ({
    id: `00000000-0000-4000-8000-000000000${number.slice(-3)}`,
    companyId: SAMPLE_COMPANY_ID,
    companyName: null,
    estimateNumber: number,
    customerId: `00000000-0000-4000-8000-000000001${number.slice(-3)}`,
    customerName: customer,
    currency: prices.currency,
    status,
    total,
    validUntil: new Date(validUntil),
    lineCount: 4,
    createdAt: new Date(created),
    updatedAt: new Date(created),
  });
  const estimates = [
    quote(
      "AN-2027-014",
      "Pension Huber",
      EstimateStatus.SENT,
      18650,
      "2027-01-08",
      "2027-02-05",
    ),
    quote(
      "AN-2027-012",
      "Monika Berger",
      EstimateStatus.SENT,
      2480,
      "2027-01-07",
      "2027-01-29",
    ),
    quote(
      "AN-2027-009",
      "Autohaus Lindner",
      EstimateStatus.ACCEPTED,
      7320,
      "2027-01-04",
      "2027-01-25",
    ),
  ];
  return {
    total: estimates.length,
    hasFilters: false,
    currentPage: 1,
    pageSizeApplied: 20,
    pageCount: 1,
    selectedCompanyId: SAMPLE_COMPANY_ID,
    selectedCompanyName: null,
    estimates,
  };
}

/** The law firm: its own contracts with their notice dates. */
export function contracts(t: SiteT): ContractsResponse {
  const contract = (
    item: "first" | "second" | "third",
    number: string,
    partnerName: string,
    noticeDeadline: string,
    endDate: string,
    expiry: ContractsResponse["contracts"][number]["expiry"],
    daysToNotice: number,
    monthlyAmount: string,
  ): ContractsResponse["contracts"][number] => ({
    id: `00000000-0000-4000-8000-0000000003${number}`,
    contractNumber: `V-2025-0${number}`,
    title: t(`cases.groups.firm.contracts.${item}`),
    kind: ContractKind.VENDOR,
    status: ContractStatus.ACTIVE,
    partnerId: `00000000-0000-4000-8000-0000000004${number}`,
    partnerName,
    projectId: null,
    projectName: null,
    startDate: "2025-04-01",
    endDate,
    noticeDeadline,
    expiry,
    daysToNotice,
    autoRenew: true,
    currency: prices.currency,
    totalValue: null,
    monthlyAmount,
    version: 1,
  });
  return {
    selectedCompanyId: SAMPLE_COMPANY_ID,
    canManage: false,
    active: 3,
    actNow: 1,
    kindCounts: { customer: 0, vendor: 3 },
    contracts: [
      contract(
        "first",
        "11",
        "Bürotechnik Lang",
        "2027-01-31",
        "2027-04-30",
        ExpiryState.ACT_NOW,
        19,
        "184.00",
      ),
      contract(
        "second",
        "07",
        "Fachverlag Nord",
        "2027-03-31",
        "2027-06-30",
        ExpiryState.RUNNING,
        78,
        "96.50",
      ),
      contract(
        "third",
        "15",
        "Gebäudeservice Adler",
        "2027-09-30",
        "2027-12-31",
        ExpiryState.RUNNING,
        261,
        "420.00",
      ),
    ],
  };
}

/** What the server answers once the person said yes. */
export function closedJob(t: SiteT): TaskMoveResponseOutput {
  return {
    task: {
      id: SAMPLE_TASK_ID,
      projectId,
      title: t("cases.groups.office.tasks.first.title"),
      status: ProjectTaskStatus.DONE,
      completedAt: "2027-01-12T09:20:00.000Z",
    },
  };
}

export const scheduleRequest = {
  enabled: CronTaskEnabledFilter.ALL,
  hidden: CronTaskHiddenFilter.VISIBLE,
  sort: "name_asc",
  limit: "20",
} as const;

export function morningSchedule(t: SiteT): ScheduleResponse {
  return {
    tasks: [
      {
        ...mkCronTaskRow({
          id: "open-jobs",
          routeId: PROJECTS_TASKS_ALIAS,
          displayName: t("sample.schedule"),
          schedule: EVERY_MORNING,
          category: TaskCategory.SYSTEM,
          lastExecutedAt: "2027-01-12T06:00:00Z",
          nextExecutionAt: "2027-01-13T06:00:00Z",
          lastExecutionStatus: CronTaskStatus.COMPLETED,
          lastExecutionError: null,
          executionCount: 8,
          consecutiveFailures: 0,
          errorCount: 0,
        }),
        timezone: "Europe/Berlin",
        owner: { type: "user", userId: SAMPLE_USER_ID },
      },
    ],
    totalTasks: 1,
    countsByStatus: {
      all: 1,
      running: 0,
      completed: 1,
      failed: 0,
      pending: 0,
      disabled: 0,
    },
    countsByHidden: { visible: 1, hidden: 0, all: 1 },
  };
}
