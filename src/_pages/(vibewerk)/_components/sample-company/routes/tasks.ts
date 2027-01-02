import ownFields from "@/companies/custom-fields/values/definition";
import {
  ProjectsScope,
  ProjectTaskOpenStatuses,
  ProjectTaskStatus,
  TaskActivityKind,
  TaskInbox,
  TaskPriority,
} from "@/projects/enum";
import comment from "@/projects/task/[taskId]/comment/definition";
import get, {
  type TaskGetResponseOutput,
} from "@/projects/task/[taskId]/get/definition";
import move from "@/projects/task/[taskId]/move/definition";
import update from "@/projects/task/[taskId]/update/definition";
import create from "@/projects/task/create/definition";
import list, {
  type TaskListResponseOutput,
} from "@/projects/task/list/definition";
import { cleanTags, parseTaskLinks } from "@/projects/task/shared/links";

import {
  KEY_TASK_ID,
  PEOPLE,
  SIGN_OFF_TASK_ID,
} from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import type { SampleCompany } from "../company";
import type { SampleJob } from "../jobs";
import { found, pageOf, sampleAnswer } from "./answer";

type Task = TaskListResponseOutput["tasks"][number];
type Activity = TaskGetResponseOutput["activities"][number];

/** The tasks a note is about: ticked off, the note is done. */
const TASK_JOBS = new Map<string, SampleJob>([
  [SIGN_OFF_TASK_ID, "signOff"],
  [KEY_TASK_ID, "key"],
]);

/** Days ago that a job was entered. */
export const ENTERED = -9;

/** What only the page of a task shows, and the list does not carry. */
interface TaskPaper {
  description: string | null;
  assigneeLabel: string | null;
  links: TaskGetResponseOutput["links"];
  createdAt: string;
  /** Oldest first. */
  activities: Activity[];
}

const papers = new WeakMap<SampleCompany, Map<string, TaskPaper>>();

/** The one in the office who looks at the screen. */
export function visitorName({ t }: SampleCompany): string {
  return t("names.lang");
}

export function dayOf(date: Date | string | null | undefined): string | null {
  return date ? new Date(date).toISOString().slice(0, 10) : null;
}

/** A new record never gets the number of another one. */
let added = 0;
export function newId(): string {
  added += 1;
  return `00000000-0000-4000-8100-${String(added).padStart(12, "0")}`;
}

function entry(
  company: SampleCompany,
  own: Partial<Activity> & Pick<Activity, "kind" | "createdAt">,
): Activity {
  return {
    id: newId(),
    body: null,
    fromStatus: null,
    toStatus: null,
    changedFields: [],
    authorName: visitorName(company),
    authorAgent: null,
    ...own,
  };
}

function paperOf(company: SampleCompany, task: Task): TaskPaper {
  const all = papers.get(company) ?? new Map<string, TaskPaper>();
  papers.set(company, all);
  const known = all.get(task.id);
  if (known) {
    return known;
  }
  const createdAt = `${sampleCalendar().day(ENTERED)}T08:30:00.000Z`;
  const paper: TaskPaper = {
    description: null,
    assigneeLabel: null,
    links: [],
    createdAt,
    activities: [
      entry(company, { kind: TaskActivityKind.CREATED, createdAt }),
      // Somebody on the site has written what is new.
      ...(task.newFromPeople
        ? [
            entry(company, {
              kind: TaskActivityKind.COMMENT,
              createdAt: task.lastActivityAt,
              body: company.t("progress"),
              authorName: task.assigneeName,
            }),
          ]
        : []),
    ],
  };
  all.set(task.id, paper);
  return paper;
}

function taskOf(
  { records }: SampleCompany,
  taskId: string | null | undefined,
): Task | undefined {
  return records.projects.tasks.find(({ id }) => id === taskId);
}

function isOpen({ status }: Pick<Task, "status">): boolean {
  return ProjectTaskOpenStatuses.some((open) => open === status);
}

/** Writes a task back, with what follows from its new values. */
function write(company: SampleCompany, next: Task): Task {
  const { projects } = company.records;
  const now = new Date().toISOString();
  const row: Task = {
    ...next,
    tagLine: next.tags.map((tag) => `#${tag}`).join(" "),
    dueDate: next.deadline,
    overdue: isOpen(next) && (next.deadline ?? "9") < (dayOf(new Date()) ?? ""),
    completedAt:
      next.status === ProjectTaskStatus.DONE ? (next.completedAt ?? now) : null,
    lastActivityAt: now,
  };
  const known = projects.tasks.some(({ id }) => id === row.id);
  const tasks = known
    ? projects.tasks.map((task) => (task.id === row.id ? row : task))
    : [row, ...projects.tasks];
  company.change({ projects: { ...projects, total: tasks.length, tasks } });
  return row;
}

/** Changes the status the way the program does: it stands in the history. */
function setStatus(
  company: SampleCompany,
  task: Task,
  status: Task["status"] | undefined,
): Task {
  if (!status || status === task.status) {
    return task;
  }
  paperOf(company, task).activities.push(
    entry(company, {
      kind: TaskActivityKind.STATUS,
      createdAt: new Date().toISOString(),
      fromStatus: task.status,
      toStatus: status,
    }),
  );
  const moved = write(company, { ...task, status });
  const job = TASK_JOBS.get(moved.id);
  if (job && status === ProjectTaskStatus.DONE) {
    company.finish(job);
  }
  return moved;
}

/** Hours somebody entered for a task count there too. */
export function addHours(
  company: SampleCompany,
  taskId: string | null | undefined,
  hours: number,
): void {
  const task = taskOf(company, taskId);
  if (task) {
    write(company, { ...task, loggedHours: task.loggedHours + hours });
  }
}

/** What an edit says, next to what stands there. */
function edited(
  { records }: SampleCompany,
  task: Task,
  data: Omit<typeof update.PATCH.types.RequestOutput, "status">,
): Task {
  const assigneeEmployeeId =
    data.assigneeEmployeeId === undefined
      ? task.assigneeEmployeeId
      : data.assigneeEmployeeId;
  return {
    ...task,
    title: data.title || task.title,
    priority: data.priority ?? task.priority,
    parentId: data.parentId === undefined ? task.parentId : data.parentId,
    assigneeEmployeeId,
    assigneeName:
      records.employees.employees.find(({ id }) => id === assigneeEmployeeId)
        ?.name ?? null,
    deadline:
      data.deadline === undefined ? task.deadline : dayOf(data.deadline),
    plannedHours:
      data.plannedHours === undefined ? task.plannedHours : data.plannedHours,
    tags: data.tags ? cleanTags(data.tags) : task.tags,
  };
}

/** Changes that only the page of the task shows. */
function editPaper(
  paper: TaskPaper,
  data: Omit<typeof update.PATCH.types.RequestOutput, "status">,
): string[] {
  const before = JSON.stringify(paper.links);
  const changed: string[] = [];
  if (
    data.description !== undefined &&
    (data.description || null) !== paper.description
  ) {
    paper.description = data.description || null;
    changed.push("description");
  }
  if (
    data.assigneeLabel !== undefined &&
    (data.assigneeLabel || null) !== paper.assigneeLabel
  ) {
    paper.assigneeLabel = data.assigneeLabel || null;
    changed.push("assigneeLabel");
  }
  if (data.links) {
    paper.links = parseTaskLinks(data.links);
    if (JSON.stringify(paper.links) !== before) {
      changed.push("links");
    }
  }
  return changed;
}

/** The fields of a task an edit can change, as the history names them. */
const EDITABLE = [
  "title",
  "priority",
  "parentId",
  "assigneeEmployeeId",
  "deadline",
  "plannedHours",
  "tags",
] as const;

export const taskAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const { projects } = records;
    const inbox = (task: Task): boolean => {
      switch (data.inbox) {
        case TaskInbox.OPEN:
          return isOpen(task);
        case TaskInbox.OVERDUE:
          return task.overdue === true;
        case TaskInbox.NEW_FROM_PEOPLE:
          return task.newFromPeople;
        default:
          return true;
      }
    };
    const tag = data.tag?.replace(/^#/u, "").toLowerCase();
    // Everything but the status: the board counts every column.
    const rows = projects.tasks.filter(
      (task) =>
        inbox(task) &&
        found(
          data.search,
          task.title,
          task.projectName,
          task.assigneeName,
          task.tagLine,
        ) &&
        (data.scope !== ProjectsScope.MINE ||
          task.assigneeEmployeeId === PEOPLE.lang) &&
        (!data.projectId || task.projectId === data.projectId) &&
        (!data.assigneeEmployeeId ||
          task.assigneeEmployeeId === data.assigneeEmployeeId) &&
        (!tag || task.tags.some((own) => own.toLowerCase() === tag)) &&
        (!data.activitySince ||
          new Date(task.lastActivityAt) > new Date(data.activitySince)),
    );
    const statusCounts: Record<string, number> = {};
    for (const { status } of rows) {
      statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    }
    const shown = rows.filter(
      ({ status }) => !data.status || status === data.status,
    );
    const { rows: tasks, at } = pageOf(shown, data);
    return {
      ...at,
      selectedCompanyId: projects.selectedCompanyId,
      canWrite: true,
      total: shown.length,
      statusCounts,
      tasks,
    };
  }),

  // The sample company added no fields of its own.
  sampleAnswer(ownFields.GET, ({ companyId }, { data }) => ({
    record: { ...data, companyId },
    canEdit: false,
    canManage: false,
    fields: [],
    values: {},
  })),

  sampleAnswer(get.GET, (company, { urlPathParams }) => {
    const task = taskOf(company, urlPathParams.taskId);
    if (!task) {
      return undefined;
    }
    const paper = paperOf(company, task);
    return {
      id: task.id,
      companyId: company.companyId,
      title: task.title,
      description: paper.description,
      projectId: task.projectId,
      projectName: task.projectName,
      parentId: task.parentId,
      parentTitle: taskOf(company, task.parentId)?.title ?? null,
      status: task.status,
      priority: task.priority,
      assigneeEmployeeId: task.assigneeEmployeeId,
      assigneeName: task.assigneeName,
      assigneeLabel: paper.assigneeLabel,
      tags: task.tags,
      links: paper.links,
      dueDate: task.dueDate,
      overdue: task.overdue,
      deadline: task.deadline,
      plannedHours: task.plannedHours,
      createdByName: visitorName(company),
      createdAt: paper.createdAt,
      updatedAt: task.lastActivityAt,
      newFromPeople: task.newFromPeople,
      loggedHours: task.loggedHours,
      completedAt: task.completedAt,
      canWrite: true,
      activities: paper.activities.toReversed(),
      subtasks: company.records.projects.tasks.filter(
        ({ parentId }) => parentId === task.id,
      ),
    };
  }),

  sampleAnswer(move.POST, (company, { data, urlPathParams }) => {
    const task = taskOf(company, urlPathParams.taskId);
    return task && { task: setStatus(company, task, data.status) };
  }),

  sampleAnswer(comment.POST, (company, { data, urlPathParams }) => {
    const task = taskOf(company, urlPathParams.taskId);
    if (!task) {
      return undefined;
    }
    const written = entry(company, {
      kind: TaskActivityKind.COMMENT,
      createdAt: new Date().toISOString(),
      body: data.body,
    });
    paperOf(company, task).activities.push(written);
    return {
      activityId: written.id,
      task: setStatus(
        company,
        write(company, { ...task, newFromPeople: true }),
        data.status,
      ),
    };
  }),

  sampleAnswer(update.PATCH, (company, { data, urlPathParams }) => {
    const task = taskOf(company, urlPathParams.taskId);
    if (!task) {
      return undefined;
    }
    const paper = paperOf(company, task);
    const next = edited(company, task, data);
    const changedFields = [
      ...EDITABLE.filter(
        (key) => JSON.stringify(next[key]) !== JSON.stringify(task[key]),
      ),
      ...editPaper(paper, data),
    ];
    if (changedFields.length > 0) {
      paper.activities.push(
        entry(company, {
          kind: TaskActivityKind.UPDATED,
          createdAt: new Date().toISOString(),
          changedFields,
        }),
      );
    }
    return { task: setStatus(company, write(company, next), data.status) };
  }),

  sampleAnswer(create.POST, (company, { data }) => {
    const { records } = company;
    const project = records.projects.tasks.find(
      ({ projectId }) => projectId === data.projectId,
    );
    if (!project) {
      return undefined;
    }
    const now = new Date().toISOString();
    const empty: Task = {
      id: newId(),
      title: data.title,
      projectId: project.projectId,
      projectName: project.projectName,
      parentId: null,
      status: data.status ?? ProjectTaskStatus.TODO,
      priority: TaskPriority.NORMAL,
      assigneeEmployeeId: null,
      assigneeName: null,
      tags: [],
      tagLine: "",
      newFromPeople: false,
      lastActivityAt: now,
      deadline: null,
      dueDate: null,
      plannedHours: null,
      loggedHours: 0,
      completedAt: null,
    };
    const task = write(company, edited(company, empty, data));
    const paper = paperOf(company, task);
    paper.createdAt = now;
    paper.activities = [
      entry(company, { kind: TaskActivityKind.CREATED, createdAt: now }),
    ];
    editPaper(paper, data);
    return { task };
  }),
];
