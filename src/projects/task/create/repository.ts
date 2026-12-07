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

import { projectTasks } from "../../db";
import { ProjectTaskStatus } from "../../enum";
import {
  canWriteProjects,
  loadProject,
  projectsForbidden,
  projectsServerError,
} from "../../shared/access";
import { prepareTaskValues, taskSummary, taskSummaryColumns } from "../write";
import type {
  TaskCreateRequestOutput,
  TaskCreateResponseOutput,
} from "./definition";

export class TaskCreateRepository {
  static async createTask(
    data: TaskCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaskCreateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadProject(
          data.projectId,
          userId,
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
        const [created] = await tx
          .insert(projectTasks)
          .values({
            ...prepared.data,
            companyId: project.companyId,
            projectId: project.id,
            title: data.title.trim(),
            status,
            sortOrder: (last?.value ?? -1) + 1,
            createdByUserId: userId,
          })
          .returning(taskSummaryColumns);
        if (!created) {
          return projectsServerError(locale);
        }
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
