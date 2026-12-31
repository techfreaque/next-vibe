import type cronTasks from "next-vibe/tasks/cron/tasks/definition";
import {
  CronTaskEnabledFilter,
  CronTaskHiddenFilter,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";

import { mkCronTaskRow } from "@/_pages/(unbottled)/story/_components/demo-cron-task";
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import type { TaskMoveResponseOutput } from "@/projects/task/[taskId]/move/definition";
import { PROJECTS_TASKS_ALIAS } from "@/projects/task/list/constants";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";

import type { scopedTranslation } from "../i18n";

type SiteT = ReturnType<(typeof scopedTranslation)["scopedT"]>["t"];
type ScheduleResponse = (typeof cronTasks.GET)["types"]["ResponseOutput"];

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

/** The open jobs of a field. */
export function openJobs(t: SiteT, field: Field): TaskListResponseOutput {
  const text = (
    item: "first" | "second" | "third",
  ): { title: string; project: string } => ({
    title: t(`cases.groups.${field}.tasks.${item}.title`),
    project: t(`cases.groups.${field}.tasks.${item}.project`),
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

/** What the server answers once the person said yes. */
export function closedJob(t: SiteT, field: Field): TaskMoveResponseOutput {
  return {
    task: {
      id: SAMPLE_TASK_ID,
      projectId,
      title: t(`cases.groups.${field}.tasks.first.title`),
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
