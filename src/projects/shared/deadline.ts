import "server-only";

import { inArray, sql } from "drizzle-orm";

import { projects, projectTasks } from "../db";
import { ProjectStatus, ProjectTaskOpenStatuses } from "../enum";

export const projectOverdue = sql<boolean>`coalesce(${inArray(projects.status, [ProjectStatus.ACTIVE, ProjectStatus.ON_HOLD])} and ${projects.endDate} < current_date, false)`;

/** Where a task has no date of its own, the project sets the deadline. */
export const taskDueDate = sql<
  string | null
>`coalesce(${projectTasks.deadline}, ${projects.endDate})`;
export const taskOverdue = sql<boolean>`coalesce(${inArray(projectTasks.status, [...ProjectTaskOpenStatuses])} and (${projectTasks.deadline} < current_date or (${projectTasks.deadline} is null and ${projectOverdue})), false)`;
