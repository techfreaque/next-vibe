/**
 * Task Comment Repository
 * MEMBER and up comment; a status in the same request moves the task and
 * logs the move before the comment.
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
  TaskCommentRequestOutput,
  TaskCommentResponseOutput,
} from "./definition";

export class TaskCommentRepository {
  static async commentTask(
    taskId: string,
    data: TaskCommentRequestOutput,
    userId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
    feedbackCall?: TicketAnswerCall,
  ): Promise<ResponseType<TaskCommentResponseOutput>> {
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
        const now = nextTaskRevision(task.updatedAt);
        const moving = data.status !== undefined && data.status !== task.status;
        const commentAt = moving ? new Date(now.getTime() + 1) : now;
        const completedAt = moving
          ? completedAtFor(data.status, task.status, task.completedAt)
          : undefined;
        const [updated] = await tx
          .update(projectTasks)
          .set({
            ...(moving ? { status: data.status } : {}),
            ...(completedAt === undefined ? {} : { completedAt }),
            ...actorStamps(actor, commentAt),
            updatedAt: commentAt,
          })
          .where(eq(projectTasks.id, task.id))
          .returning(taskSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        if (moving) {
          await recordTaskActivity(tx, {
            companyId: task.companyId,
            taskId: task.id,
            kind: TaskActivityKind.STATUS,
            actor,
            fromStatus: task.status,
            toStatus: updated.status,
            at: now,
          });
        }
        const activityId = await recordTaskActivity(tx, {
          companyId: task.companyId,
          taskId: task.id,
          kind: TaskActivityKind.COMMENT,
          actor,
          body: data.body,
          at: commentAt,
        });
        if (!activityId) {
          return projectsServerError(locale);
        }
        logger.info("Task commented", { taskId, moved: moving });
        return success({ activityId, task: taskSummary(updated) });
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
      logger.error("Failed to comment on task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
