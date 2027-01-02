import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { EndpointLogger } from "next-vibe/logger/types";
import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import { calculateNextExecutionTime } from "next-vibe/tasks/cron-formatter";
import {
  CronTaskEnabledFilter,
  CronTaskHiddenFilter,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";

import { mkCronTaskRow } from "@/_pages/_components/samples/demo-cron-task";
import { ContractKind } from "@/contracts/enum";
import type { ContractsResponse } from "@/contracts/list/definition";
import type { TimeOffRequestListResponseOutput } from "@/hr/time-off/request/list/definition";
import type { NotificationsListGetResponseOutput } from "@/notifications/list/definition";
import type { BillListResponseOutput } from "@/payment/bill/list/definition";
import { BillStatus } from "@/payment/enum";
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";

import type { SiteT } from "../i18n";
import type { IndustriesT } from "../industries/i18n";
import type { Field } from "./fields";
import {
  CARE_CONTRACT_ID,
  CHECK_CONTRACT_ID,
  LAMP_BILL_NUMBER,
  noon,
  VAN_CONTRACT_ID,
} from "./samples/app-samples";
import { sampleCalendar } from "./samples/calendar";
import type { SamplesT } from "./samples/i18n";

type ScheduleResponse = (typeof cronTasks.GET)["types"]["ResponseOutput"];

const SAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000201";
const SAMPLE_USER_ID = "00000000-0000-4000-8000-000000000203";
const SAMPLE_TASK_ID = "00000000-0000-4000-8000-000000000211";
const projectId = "00000000-0000-4000-8000-000000000202";

/** Every day at seven, as the scheduler stores it. */
const EVERY_MORNING = "0 7 * * *";
const TIME_ZONE = "Europe/Berlin";
/** Two weeks after the lamp itself is due. */
const LAMP_BILL_DUE_IN = 24;
const DAY_MS = 24 * 60 * 60 * 1000;

type Job = TaskListResponseOutput["tasks"][number];

const PEOPLE_IDS = {
  first: "00000000-0000-4000-8000-000000000221",
  second: "00000000-0000-4000-8000-000000000222",
} as const;

/** The fields whose page shows a task list, each with its own people. */
export type TaskField = Extract<Field, "townHall" | "security">;

const PEOPLE = {
  townHall: { first: "names.koller", second: "names.ertl" },
  security: { first: "names.wolf", second: "names.kaya" },
} as const satisfies Record<TaskField, Record<keyof typeof PEOPLE_IDS, string>>;

/** Who the findings are given to. */
export const SECURITY_ASSIGNEE = PEOPLE.security.second;

/** What an office signs: no customers, and a copier where the trade has a van. */
export function officeContracts(
  industriesT: IndustriesT,
  list: ContractsResponse,
): ContractsResponse {
  const contracts = list.contracts
    .filter(({ id }) => id !== CARE_CONTRACT_ID)
    .map((contract) => {
      const own =
        contract.id === VAN_CONTRACT_ID
          ? "copier"
          : contract.id === CHECK_CONTRACT_ID
            ? "database"
            : undefined;
      return {
        ...contract,
        kind: ContractKind.VENDOR,
        ...(own && {
          title: industriesT(`items.office.contracts.${own}.title`),
          partnerName: industriesT(`items.office.contracts.${own}.partner`),
        }),
      };
    });
  return {
    ...list,
    contracts,
    active: contracts.length,
    kindCounts: { customer: 0, vendor: contracts.length },
  };
}

/** The messages about these contracts, the one of the phone on top. */
export function officeNews(
  industriesT: IndustriesT,
  locale: CountryLanguage,
  contracts: ContractsResponse["contracts"],
  list: NotificationsListGetResponseOutput,
): NotificationsListGetResponseOutput {
  const [van, phone, check] = list.notifications;
  const title = (
    own: "copier" | "database",
    contractId: string,
    day: "noticeDeadline" | "endDate",
  ): string =>
    industriesT(`items.office.contracts.${own}.news`, {
      date: inWords(
        locale,
        new Date(contracts.find(({ id }) => id === contractId)?.[day] ?? ""),
      ),
    });
  return {
    ...list,
    notifications:
      van && phone && check
        ? [
            { ...phone, createdAt: van.createdAt },
            {
              ...van,
              title: title("copier", VAN_CONTRACT_ID, "noticeDeadline"),
              createdAt: phone.createdAt,
            },
            {
              ...check,
              title: title("database", CHECK_CONTRACT_ID, "endDate"),
            },
          ]
        : list.notifications,
  };
}

export function inWords(locale: CountryLanguage, day: Date): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(day);
}

/** The same bills, sent to the town hall: the one for the lamp waits for its approval. */
export function townHallBills(
  samplesT: SamplesT,
  list: BillListResponseOutput,
): BillListResponseOutput {
  const companyName = samplesT("names.townHall");
  return {
    ...list,
    selectedCompanyName: companyName,
    bills: list.bills.map((bill) =>
      bill.billNumber === LAMP_BILL_NUMBER
        ? {
            ...bill,
            companyName,
            status: BillStatus.RECEIVED,
            dueDate: noon(sampleCalendar().day(LAMP_BILL_DUE_IN)),
          }
        : { ...bill, companyName },
    ),
  };
}

/** The same list of absences with the people of the town hall, all on holiday. */
export function townHallAbsences(
  samplesT: SamplesT,
  absences: TimeOffRequestListResponseOutput,
): TimeOffRequestListResponseOutput {
  const names = Object.values(PEOPLE.townHall).map((name) => samplesT(name));
  const holiday = absences.requests[0]?.typeName;
  return {
    ...absences,
    requests: absences.requests
      .filter(({ typeName }) => typeName === holiday)
      .slice(0, names.length)
      .map((request, index) => ({
        ...request,
        employeeName: names[index] ?? request.employeeName,
      })),
    total: names.length,
  };
}

function job(
  id: string,
  text: { title: string; project: string },
  person: readonly [id: string, name: string],
  dueIn: number,
  hours: readonly [logged: number, planned: number],
  status: Job["status"],
  priority: Job["priority"],
): Job {
  const [assigneeEmployeeId, assigneeName] = person;
  const calendar = sampleCalendar();
  const due = calendar.day(dueIn);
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
    lastActivityAt: `${calendar.day(-1)}T08:10:00.000Z`,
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

/** The open jobs of a field. */
export function openJobs(
  industriesT: IndustriesT,
  samplesT: SamplesT,
  field: TaskField,
): TaskListResponseOutput {
  const text = (
    item: "first" | "second" | "third",
  ): { title: string; project: string } => ({
    title: industriesT(`items.${field}.tasks.${item}.title`),
    project: industriesT(`items.${field}.tasks.${item}.project`),
  });
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  const person = (
    which: keyof typeof PEOPLE_IDS,
  ): readonly [string, string] => [
    PEOPLE_IDS[which],
    samplesT(PEOPLE[field][which]),
  ];
  return jobList([
    job(
      SAMPLE_TASK_ID,
      text("first"),
      person("first"),
      2,
      [1, 3],
      IN_PROGRESS,
      HIGH,
    ),
    job(
      "00000000-0000-4000-8000-000000000212",
      text("second"),
      person("second"),
      4,
      [0, 2],
      TODO,
      NORMAL,
    ),
    job(
      "00000000-0000-4000-8000-000000000213",
      text("third"),
      person("first"),
      9,
      [0, 1],
      TODO,
      NORMAL,
    ),
  ]);
}

export const scheduleRequest = {
  enabled: CronTaskEnabledFilter.ALL,
  hidden: CronTaskHiddenFilter.VISIBLE,
  sort: "name_asc",
  limit: "20",
} as const;

export function morningSchedule(
  t: SiteT,
  logger: EndpointLogger,
): ScheduleResponse {
  const now = new Date();
  const sevenAfter = (from: Date): Date =>
    calculateNextExecutionTime(EVERY_MORNING, TIME_ZONE, logger, from) ?? from;
  const last = sevenAfter(new Date(now.getTime() - DAY_MS));
  const next = sevenAfter(now);
  return {
    tasks: [
      {
        ...mkCronTaskRow({
          id: "open-jobs",
          routeId: PROJECTS_TASKS_ALIAS,
          displayName: t("sample.schedule"),
          schedule: EVERY_MORNING,
          category: TaskCategory.SYSTEM,
          lastExecutedAt: last.toISOString(),
          nextExecutionAt: next.toISOString(),
          lastExecutionStatus: CronTaskStatus.COMPLETED,
          lastExecutionError: null,
          executionCount: 8,
          consecutiveFailures: 0,
          errorCount: 0,
        }),
        timezone: TIME_ZONE,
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
