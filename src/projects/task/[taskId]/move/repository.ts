/**
 * Task Move Repository
 * Without a position the task goes to the end of the target column.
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

import {
  settleFeedbackForTask,
  type TicketAnswerCall,
} from "@/contact/tickets/feedback-credits";

import { projectTasks } from "../../../db";
import { ProjectTaskStatus, TaskActivityKind } from "../../../enum";
import {
  canWriteProjects,
  loadTask,
  projectsForbidden,
  projectsServerError,
} from "../../../shared/access";
import {
  actorStamps,
  nextTaskRevision,
  recordTaskActivity,
  taskActor,
} from "../../shared/activity";
import {
  completedAtFor,
  taskSummary,
  taskSummaryColumns,
} from "../../shared/write";
import type {
  TaskMoveRequestOutput,
  TaskMoveResponseOutput,
} from "./definition";

export class TaskMoveRepository {
  static async moveTask(
    taskId: string,
    data: TaskMoveRequestOutput,
    userId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
    feedbackCall?: TicketAnswerCall,
  ): Promise<ResponseType<TaskMoveResponseOutput>> {
    const actor = taskActor(userId, data.agent, platform);
    try {
      const result = await db.transaction(async (tx) => {
        const access = await loadTask(
          taskId,
          actor.userId,
          logger,
          locale,
          tx,
          "update",
        );
        if (!access.success) {
          return access;
        }
        const { row: task, member } = access.data;
        if (!canWriteProjects(member.role)) {
          return projectsForbidden(locale);
        }
        let sortOrder = data.sortOrder;
        if (sortOrder === undefined) {
          if (data.status === task.status) {
            sortOrder = task.sortOrder;
          } else {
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
                  eq(projectTasks.projectId, task.projectId),
                  eq(projectTasks.status, data.status),
                ),
              );
            sortOrder = (last?.value ?? -1) + 1;
          }
        }
        const completedAt = completedAtFor(
          data.status,
          task.status,
          task.completedAt,
        );
        const now = nextTaskRevision(task.updatedAt);
        const [updated] = await tx
          .update(projectTasks)
          .set({
            status: data.status,
            sortOrder,
            ...(completedAt === undefined ? {} : { completedAt }),
            ...actorStamps(actor, now),
            updatedAt: now,
          })
          .where(eq(projectTasks.id, task.id))
          .returning(taskSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        if (data.status !== task.status) {
          await recordTaskActivity(tx, {
            companyId: task.companyId,
            taskId: task.id,
            kind: TaskActivityKind.STATUS,
            actor,
            fromStatus: task.status,
            toStatus: data.status,
            at: now,
          });
        }
        logger.info("Task moved", { taskId, status: data.status });
        return success({ task: taskSummary(updated) });
      });
      if (
        feedbackCall &&
        result.success &&
        data.status === ProjectTaskStatus.DONE
      ) {
        await settleFeedbackForTask(taskId, feedbackCall, logger);
      }
      return result;
    } catch (error) {
      logger.error("Failed to move task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
