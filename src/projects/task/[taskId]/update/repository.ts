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
import type { Platform } from "next-vibe/platforms/platforms";

import {
  settleFeedbackForTask,
  type TicketAnswerCall,
} from "@/contact/tickets/feedback-credits";

import { projectTasks } from "../../../db";
import { ProjectTaskStatus, TaskActivityKind } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  canWriteProjects,
  loadTask,
  projectsConflict,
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
  changedTaskFields,
  prepareTaskValues,
  taskSummary,
  taskSummaryColumns,
} from "../../shared/write";
import type {
  TaskUpdateRequestOutput,
  TaskUpdateResponseOutput,
} from "./definition";

export class TaskUpdateRepository {
  static async updateTask(
    taskId: string,
    data: TaskUpdateRequestOutput,
    userId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
    feedbackCall?: TicketAnswerCall,
  ): Promise<ResponseType<TaskUpdateResponseOutput>> {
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
        if (
          data.expectedUpdatedAt !== undefined &&
          data.expectedUpdatedAt !== task.updatedAt.toISOString()
        ) {
          const { t } = scopedTranslation.scopedT(locale);
          return projectsConflict(t("errors.conflict.description"));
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
        const now = nextTaskRevision(task.updatedAt);
        const [updated] = await tx
          .update(projectTasks)
          .set({ ...prepared.data, ...actorStamps(actor, now), updatedAt: now })
          .where(eq(projectTasks.id, task.id))
          .returning(taskSummaryColumns);
        if (!updated) {
          return projectsServerError(locale);
        }
        const changed = changedTaskFields(task, prepared.data);
        if (updated.status !== task.status) {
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
        if (changed.length > 0) {
          await recordTaskActivity(tx, {
            companyId: task.companyId,
            taskId: task.id,
            kind: TaskActivityKind.UPDATED,
            actor,
            changedFields: changed,
            at: now,
          });
        }
        logger.info("Task updated", { taskId });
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
      logger.error("Failed to update task", parseError(error));
      return projectsServerError(locale);
    }
  }
}
