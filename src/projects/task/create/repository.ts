/**
 * Task Create Repository
 * MEMBER and up add tasks to projects of their company.
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { projectTasks } from "../../db";
import { ProjectTaskStatus, TaskActivityKind } from "../../enum";
import {
  canWriteProjects,
  loadProject,
  projectsForbidden,
  projectsServerError,
} from "../../shared/access";
import { actorStamps, recordTaskActivity, taskActor } from "../shared/activity";
import {
  prepareTaskValues,
  taskSummary,
  taskSummaryColumns,
} from "../shared/write";
import type {
  TaskCreateRequestOutput,
  TaskCreateResponseOutput,
} from "./definition";

export class TaskCreateRepository {
  static async createTask(
    data: TaskCreateRequestOutput,
    userId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaskCreateResponseOutput>> {
    const actor = taskActor(userId, data.agent, platform);
    try {
      return await db.transaction(async (tx) => {
        const access = await loadProject(
          data.projectId,
          actor.userId,
          logger,
          locale,
          tx,
        );
        if (!access.success) {
          return access;
        }
        const { row: project, member } = access.data;
        if (!canWriteProjects(member.role)) {
          return projectsForbidden(locale);
        }
        const prepared = await prepareTaskValues(
          tx,
          project.companyId,
          project.id,
          null,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const status = prepared.data.status ?? ProjectTaskStatus.TODO;
        const [last] = await tx
          .select({
            value:
              sql<number>`coalesce(max(${projectTasks.sortOrder}), -1)`.mapWith(
                Number,
              ),
          })
          .from(projectTasks)
          .where(
            and(
              eq(projectTasks.projectId, project.id),
              eq(projectTasks.status, status),
            ),
          );
        const now = new Date();
        const [created] = await tx
          .insert(projectTasks)
          .values({
            ...prepared.data,
            companyId: project.companyId,
            projectId: project.id,
            title: data.title.trim(),
            status,
            sortOrder: (last?.value ?? -1) + 1,
            createdByUserId: actor.userId,
            createdByAgent: actor.agent,
            ...actorStamps(actor, now),
            createdAt: now,
            updatedAt: now,
          })
          .returning(taskSummaryColumns);
        if (!created) {
          return projectsServerError(locale);
        }
        await recordTaskActivity(tx, {
          companyId: project.companyId,
          taskId: created.id,
          kind: TaskActivityKind.CREATED,
          actor,
          toStatus: status,
          at: now,
        });
        logger.info("Task created", {
          taskId: created.id,
          projectId: project.id,
        });
        return success({ task: taskSummary(created) });
      });
    } catch (error) {
      logger.error("Failed to create task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
