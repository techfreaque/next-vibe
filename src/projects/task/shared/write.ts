/**
 * Task write rules shared by create, update and move: parent in the same
 * project without cycles, assignee of the same company, and completedAt that
 * follows the DONE status.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { type ProjectTask, type ProjectTaskLink, projectTasks } from "../../db";
import {
  priorityToNumber,
  ProjectTaskStatus,
  type ProjectTaskStatusDB,
  type TaskPriorityDB,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  cleanOptional,
  companyEmployee,
  optionalNumber,
  projectsInvalid,
  type ProjectsReader,
} from "../../shared/access";
import { isoDay } from "../../shared/definition-shared";
import { cleanTags, parseTaskLinks } from "./links";

export interface TaskInput {
  title?: string;
  description?: string;
  parentId?: string | null;
  assigneeEmployeeId?: string | null;
  assigneeLabel?: string | null;
  priority?: (typeof TaskPriorityDB)[number];
  deadline?: Date | null;
  plannedHours?: number | null;
  status?: (typeof ProjectTaskStatusDB)[number];
  tags?: string[];
  links?: string[];
}

export interface TaskValues {
  title?: string;
  description?: string | null;
  parentId?: string | null;
  assigneeEmployeeId?: string | null;
  assigneeLabel?: string | null;
  priority?: number;
  deadline?: string | null;
  plannedHours?: string | null;
  status?: (typeof ProjectTaskStatusDB)[number];
  completedAt?: Date | null;
  tags?: string[];
  links?: ProjectTaskLink[];
}

const TRACKED_FIELDS = [
  "title",
  "description",
  "parentId",
  "assigneeEmployeeId",
  "assigneeLabel",
  "priority",
  "deadline",
  "plannedHours",
  "tags",
  "links",
] as const satisfies readonly (keyof TaskValues & keyof ProjectTask)[];

/** Fields of `values` that differ from the stored task (for the activity log). */
export function changedTaskFields(
  current: ProjectTask,
  values: TaskValues,
): string[] {
  return TRACKED_FIELDS.filter(
    (key) =>
      values[key] !== undefined &&
      JSON.stringify(current[key] ?? null) !==
        JSON.stringify(values[key] ?? null),
  );
}

/** completedAt for a status change: set on DONE, cleared when leaving it. */
export function completedAtFor(
  next: (typeof ProjectTaskStatusDB)[number] | undefined,
  previous: (typeof ProjectTaskStatusDB)[number] | null,
  previousCompletedAt: Date | null,
): Date | null | undefined {
  if (next === undefined || next === previous) {
    return undefined;
  }
  if (next === ProjectTaskStatus.DONE) {
    return previousCompletedAt ?? new Date();
  }
  return null;
}

export async function prepareTaskValues(
  reader: ProjectsReader,
  companyId: string,
  projectId: string,
  current: {
    id: string;
    status: (typeof ProjectTaskStatusDB)[number];
    completedAt: Date | null;
  } | null,
  input: TaskInput,
  locale: CountryLanguage,
): Promise<ResponseType<TaskValues>> {
  const { t } = scopedTranslation.scopedT(locale);
  const values: TaskValues = {
    title: input.title === undefined ? undefined : input.title.trim(),
    description: cleanOptional(input.description),
    parentId: input.parentId,
    assigneeEmployeeId: input.assigneeEmployeeId,
    assigneeLabel: cleanOptional(input.assigneeLabel),
    tags: input.tags === undefined ? undefined : cleanTags(input.tags),
    links: input.links === undefined ? undefined : parseTaskLinks(input.links),
    priority:
      input.priority === undefined
        ? undefined
        : priorityToNumber(input.priority),
    deadline:
      input.deadline === undefined
        ? undefined
        : input.deadline === null
          ? null
          : isoDay(input.deadline),
    plannedHours: optionalNumber(input.plannedHours),
    status: input.status,
    completedAt: completedAtFor(
      input.status,
      current?.status ?? null,
      current?.completedAt ?? null,
    ),
  };
  if (values.title === "") {
    return projectsInvalid(t("errors.titleRequired"));
  }
  if (!current && values.status === ProjectTaskStatus.DONE) {
    values.completedAt = new Date();
  }
  if (values.parentId) {
    if (values.parentId === current?.id) {
      return projectsInvalid(t("errors.taskCycle"));
    }
    let cursor: string | null = values.parentId;
    const seen = new Set<string>();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      const [row] = await reader
        .select({ id: projectTasks.id, parentId: projectTasks.parentId })
        .from(projectTasks)
        .where(
          and(
            eq(projectTasks.id, cursor),
            eq(projectTasks.projectId, projectId),
          ),
        )
        .limit(1);
      if (!row) {
        return projectsInvalid(t("errors.unknownParentTask"));
      }
      if (current && row.parentId === current.id) {
        return projectsInvalid(t("errors.taskCycle"));
      }
      cursor = row.parentId;
    }
  }
  if (values.assigneeEmployeeId) {
    const assignee = await companyEmployee(
      reader,
      companyId,
      values.assigneeEmployeeId,
    );
    if (!assignee) {
      return projectsInvalid(t("errors.unknownEmployee"));
    }
  }
  return success(values);
}

export const taskSummaryColumns = {
  id: projectTasks.id,
  projectId: projectTasks.projectId,
  title: projectTasks.title,
  status: projectTasks.status,
  completedAt: projectTasks.completedAt,
};

export function taskSummary(row: {
  id: string;
  projectId: string;
  title: string;
  status: (typeof ProjectTaskStatusDB)[number];
  completedAt: Date | null;
}): {
  id: string;
  projectId: string;
  title: string;
  status: (typeof ProjectTaskStatusDB)[number];
  completedAt: string | null;
} {
  return { ...row, completedAt: row.completedAt?.toISOString() ?? null };
}
