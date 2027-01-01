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
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";

import type { SiteT } from "../i18n";
import type { IndustriesT } from "../industries/i18n";
import type { Field } from "./fields";
import { sampleCalendar } from "./samples/calendar";

type ScheduleResponse = (typeof cronTasks.GET)["types"]["ResponseOutput"];

const SAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000201";
const SAMPLE_USER_ID = "00000000-0000-4000-8000-000000000203";
const SAMPLE_TASK_ID = "00000000-0000-4000-8000-000000000211";
const projectId = "00000000-0000-4000-8000-000000000202";

/** Every day at seven, as the scheduler stores it. */
const EVERY_MORNING = "0 7 * * *";
const TIME_ZONE = "Europe/Berlin";
const DAY_MS = 24 * 60 * 60 * 1000;

type Job = TaskListResponseOutput["tasks"][number];

const PEOPLE = {
  lang: ["00000000-0000-4000-8000-000000000221", "Petra Lang"],
  weber: ["00000000-0000-4000-8000-000000000222", "Jonas Weber"],
} as const;

function job(
  id: string,
  text: { title: string; project: string },
  person: keyof typeof PEOPLE,
  dueIn: number,
  hours: readonly [logged: number, planned: number],
  status: Job["status"],
  priority: Job["priority"],
): Job {
  const [assigneeEmployeeId, assigneeName] = PEOPLE[person];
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
  field: Field,
): TaskListResponseOutput {
  const text = (
    item: "first" | "second" | "third",
  ): { title: string; project: string } => ({
    title: industriesT(`items.${field}.tasks.${item}.title`),
    project: industriesT(`items.${field}.tasks.${item}.project`),
  });
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  return jobList([
    job(SAMPLE_TASK_ID, text("first"), "lang", 2, [1, 3], IN_PROGRESS, HIGH),
    job(
      "00000000-0000-4000-8000-000000000212",
      text("second"),
      "weber",
      4,
      [0, 2],
      TODO,
      NORMAL,
    ),
    job(
      "00000000-0000-4000-8000-000000000213",
      text("third"),
      "lang",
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
