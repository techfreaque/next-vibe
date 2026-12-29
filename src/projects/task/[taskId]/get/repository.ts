/**
 * Task Record Repository
 * Every member of the task's company reads it.
 */

import "server-only";

import { asc, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import {
  projects,
  projectTaskActivities,
  projectTasks,
  timesheetEntries,
} from "../../../db";
import { priorityFromNumber } from "../../../enum";
import {
  canWriteProjects,
  loadTask,
  numberOrNull,
  projectsServerError,
} from "../../../shared/access";
import { hoursOf } from "../../../shared/billing";
import { taskDueDate, taskOverdue } from "../../../shared/deadline";
import type { TaskGetResponseOutput } from "./definition";

export class TaskGetRepository {
  static async getTask(
    taskId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaskGetResponseOutput>> {
    try {
      const access = await loadTask(taskId, userId, logger, locale);
      if (!access.success) {
        return access;
      }
      const { row: task, member } = access.data;
      const [project] = await db
        .select({
          name: projects.name,
          dueDate: taskDueDate,
          overdue: taskOverdue,
        })
        .from(projects)
        .innerJoin(projectTasks, eq(projectTasks.projectId, projects.id))
        .where(eq(projectTasks.id, task.id))
        .limit(1);
      const [parent] = task.parentId
        ? await db
            .select({ title: projectTasks.title })
            .from(projectTasks)
            .where(eq(projectTasks.id, task.parentId))
            .limit(1)
        : [];
      const [assignee] = task.assigneeEmployeeId
        ? await db
            .select({ name: hrEmployees.name })
            .from(hrEmployees)
            .where(eq(hrEmployees.id, task.assigneeEmployeeId))
            .limit(1)
        : [];
      const [logged] = await db
        .select({
          hours: sql<string>`coalesce(sum(${timesheetEntries.hours}), 0)`,
        })
        .from(timesheetEntries)
        .where(eq(timesheetEntries.taskId, task.id));
      const subtasks = await db
        .select({
          id: projectTasks.id,
          title: projectTasks.title,
          status: projectTasks.status,
        })
        .from(projectTasks)
        .where(eq(projectTasks.parentId, task.id))
        .orderBy(asc(projectTasks.sortOrder), asc(projectTasks.createdAt));
      const activities = await db
        .select({
          id: projectTaskActivities.id,
          kind: projectTaskActivities.kind,
          body: projectTaskActivities.body,
          fromStatus: projectTaskActivities.fromStatus,
          toStatus: projectTaskActivities.toStatus,
          changedFields: projectTaskActivities.changedFields,
          authorName: users.publicName,
          authorAgent: projectTaskActivities.authorAgent,
          createdAt: projectTaskActivities.createdAt,
        })
        .from(projectTaskActivities)
        .leftJoin(users, eq(users.id, projectTaskActivities.authorUserId))
        .where(eq(projectTaskActivities.taskId, task.id))
        .orderBy(desc(projectTaskActivities.createdAt))
        .limit(200);
      const [creator] = task.createdByUserId
        ? await db
            .select({ name: users.publicName })
            .from(users)
            .where(eq(users.id, task.createdByUserId))
            .limit(1)
        : [];

      return success({
        id: task.id,
        companyId: task.companyId,
        title: task.title,
        description: task.description,
        projectId: task.projectId,
        projectName: project?.name ?? "",
        parentId: task.parentId,
        parentTitle: parent?.title ?? null,
        status: task.status,
        priority: priorityFromNumber(task.priority),
        assigneeEmployeeId: task.assigneeEmployeeId,
        assigneeName: assignee?.name ?? task.assigneeLabel,
        assigneeLabel: task.assigneeLabel,
        tags: task.tags,
        links: task.links,
        deadline: task.deadline,
        dueDate: project?.dueDate ?? task.deadline,
        overdue: project?.overdue ?? false,
        plannedHours: numberOrNull(task.plannedHours),
        createdByName: task.createdByAgent ?? creator?.name ?? null,
        createdAt: task.createdAt.toISOString(),
        updatedAt: task.updatedAt.toISOString(),
        newFromPeople:
          task.lastPersonActivityAt !== null &&
          (task.lastAgentActivityAt === null ||
            task.lastPersonActivityAt > task.lastAgentActivityAt),
        loggedHours: hoursOf(Number(logged?.hours ?? 0)),
        completedAt: task.completedAt?.toISOString() ?? null,
        canWrite: canWriteProjects(member.role),
        activities: activities.map((activity) => ({
          ...activity,
          createdAt: activity.createdAt.toISOString(),
        })),
        subtasks,
      });
    } catch (error) {
      logger.error("Failed to read task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
