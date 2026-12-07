/**
 * Task Update Repository
 * MEMBER and up change tasks with the same rules as create.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { projectTasks } from "../../../db";
import {
  canWriteProjects,
  loadTask,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import {
  prepareTaskValues,
  taskSummary,
  taskSummaryColumns,
} from "../../write";
import type {
  TaskUpdateRequestOutput,
  TaskUpdateResponseOutput,
} from "./definition";

export class TaskUpdateRepository {
  static async updateTask(
    taskId: string,
    data: TaskUpdateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaskUpdateResponseOutput>> {
    try {
      return await db.transaction(async (tx) => {
        const access = await loadTask(taskId, userId, logger, locale, tx);
        if (!access.success) {
          return access;
        }
        const { row: task, member } = access.data;
        if (!canWriteProjects(member.role)) {
          return projectsForbidden(locale);
        }
        const prepared = await prepareTaskValues(
          tx,
          task.companyId,
          task.projectId,
          task,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const [updated] = await tx
          .update(projectTasks)
          .set({ ...prepared.data, updatedAt: new Date() })
          .where(eq(projectTasks.id, task.id))
          .returning(taskSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        logger.info("Task updated", { taskId });
        return success({ task: taskSummary(updated) });
      });
    } catch (error) {
      logger.error("Failed to update task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
