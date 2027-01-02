/**
 * Cron Queue Repository
 * Returns enabled tasks sorted by nextExecutionAt ascending (queue order).
 * Defaults: enabled only, all visibility (including hidden).
 */

import "server-only";

import { and, eq, ilike, inArray, isNull, or } from "drizzle-orm";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import type { JwtPayloadType } from "../../../identity/auth/types";
import { UserPermissionRole } from "../../../identity/roles/enum";
import type { EndpointLogger } from "../../../logger/types";
import { getCronQueueExecutionTime } from "../../cron-formatter";
import {
  CronTaskHiddenFilter,
  CronTaskPriority,
  TaskCategory,
  TaskCategoryDB,
  TaskOutputMode,
} from "../../enum";
import { scheduleOf, scheduleZone } from "../../schedule/stored";
import { cronTasks, dbUserIdToOwner } from "../db";
import { CronTasksRepository } from "../repository";
import { translateTaskFields } from "../task-names";
import type {
  CronQueueListRequestOutput,
  CronQueueListResponseOutput,
  CronQueueTask,
} from "./definition";
import { queueFilterKey } from "./filter-key";
import type { CronQueueT } from "./i18n";

export class CronQueueRepository {
  /**
   * Format a DB row with its queue execution time.
   */
  private static formatQueueTask(
    task: typeof cronTasks.$inferSelect,
    nextExecutionAt: Date | null,
  ): CronQueueTask {
    return {
      id: task.id,
      shortId: task.shortId,
      routeId: task.routeId,
      displayName: task.displayName,
      description: task.description ?? null,
      version: task.version,
      category: (TaskCategoryDB as readonly string[]).includes(task.category)
        ? task.category
        : TaskCategory.SYSTEM,
      schedule: scheduleOf(task),
      timezone: scheduleZone(task),
      enabled: task.enabled,
      hidden: task.hidden,
      priority: task.priority ?? CronTaskPriority.MEDIUM,
      timeout: task.timeout ?? null,
      retries: task.retries ?? null,
      retryDelay: task.retryDelay ?? null,
      taskInput: task.taskInput,
      runOnce: task.runOnce,
      outputMode: task.outputMode ?? TaskOutputMode.STORE_ONLY,
      notificationTargets: task.notificationTargets,
      targetInstance: task.targetInstance ?? null,
      tags: task.tags,
      lastExecutedAt: task.lastExecutedAt?.toISOString() ?? null,
      lastExecutionStatus: task.lastExecutionStatus ?? null,
      lastExecutionError: null, // populated by caller from execution history
      lastExecutionDuration: task.lastExecutionDuration ?? null,
      nextExecutionAt: nextExecutionAt?.toISOString() ?? null,
      executionCount: task.executionCount,
      successCount: task.successCount,
      errorCount: task.errorCount,
      averageExecutionTime: task.averageExecutionTime ?? null,
      consecutiveFailures: task.consecutiveFailures,
      owner: dbUserIdToOwner(task.userId),
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  static async getQueue(
    data: CronQueueListRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    t: CronQueueT,
    logger: EndpointLogger,
  ): Promise<ResponseType<CronQueueListResponseOutput>> {
    try {
      logger.info("Fetching task queue");

      const isAdmin =
        !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);

      const conditions = [];

      // Queue is always enabled tasks only
      conditions.push(eq(cronTasks.enabled, true));

      // User ownership: admin sees all, others see only their own
      if (!isAdmin) {
        const userId = !user.isPublic ? user.id : null;
        if (userId) {
          conditions.push(eq(cronTasks.userId, userId));
        } else {
          conditions.push(isNull(cronTasks.id));
        }
      }

      // Visibility filter - default is ALL (include hidden tasks in queue)
      if (data.hidden === CronTaskHiddenFilter.HIDDEN) {
        conditions.push(eq(cronTasks.hidden, true));
      } else if (data.hidden === CronTaskHiddenFilter.VISIBLE) {
        conditions.push(eq(cronTasks.hidden, false));
      }
      // CronTaskHiddenFilter.ALL or undefined → no filter (show everything)

      if (data.priority && data.priority.length > 0) {
        conditions.push(inArray(cronTasks.priority, data.priority));
      }

      if (data.category && data.category.length > 0) {
        conditions.push(inArray(cronTasks.category, data.category));
      }

      const limit = Math.max(1, Number.parseInt(data.limit ?? "", 10) || 200);
      const offset = Math.max(0, Number.parseInt(data.offset ?? "", 10) || 0);

      const whereClause =
        conditions.length > 0 ? and(...conditions) : undefined;

      // Server-side search filter
      const searchTerm = data.search?.trim();
      const searchPattern = searchTerm?.replace(/[\\%_]/g, "\\$&");
      const searchCondition = searchPattern
        ? or(
            ilike(cronTasks.displayName, `%${searchPattern}%`),
            ilike(cronTasks.routeId, `%${searchPattern}%`),
            ilike(cronTasks.description, `%${searchPattern}%`),
            ilike(cronTasks.category, `%${searchPattern}%`),
          )
        : undefined;

      const fullWhereClause =
        whereClause && searchCondition
          ? and(whereClause, searchCondition)
          : (searchCondition ?? whereClause);

      // Pulse does not maintain the stored nextExecutionAt field. Read only the
      // fields it uses for timing, then load complete rows for the selected page.
      const schedules = await db
        .select({
          id: cronTasks.id,
          schedule: cronTasks.schedule,
          repeatRule: cronTasks.repeatRule,
          scheduleValidFrom: cronTasks.scheduleValidFrom,
          lastExecutedAt: cronTasks.lastExecutedAt,
          runOnce: cronTasks.runOnce,
          createdAt: cronTasks.createdAt,
        })
        .from(cronTasks)
        .where(fullWhereClause);

      const now = new Date();
      const page = schedules
        .map((task) => ({
          id: task.id,
          nextExecutionAt: getCronQueueExecutionTime(task, now, logger),
        }))
        .toSorted((a, b) => {
          const first =
            a.nextExecutionAt?.getTime() ?? Number.POSITIVE_INFINITY;
          const second =
            b.nextExecutionAt?.getTime() ?? Number.POSITIVE_INFINITY;
          return first === second ? a.id.localeCompare(b.id) : first - second;
        })
        .slice(offset, offset + limit);

      const totalTasks = schedules.length;
      const filterKey = queueFilterKey(data);
      if (page.length === 0) {
        return success({ tasks: [], totalTasks, filterKey });
      }

      const ids = page.map((task) => task.id);
      const [rows, summaries] = await Promise.all([
        db
          .select()
          .from(cronTasks)
          .where(and(fullWhereClause, inArray(cronTasks.id, ids))),
        CronTasksRepository.fetchLastExecutionSummaries(ids),
      ]);
      const byId = new Map(rows.map((row) => [row.id, row]));
      const tasks = await Promise.all(
        page.flatMap(({ id, nextExecutionAt }) => {
          const row = byId.get(id);
          if (!row) {
            return [];
          }
          const task = CronQueueRepository.formatQueueTask(
            row,
            nextExecutionAt,
          );
          task.lastExecutionError = summaries.get(id) ?? null;
          return [translateTaskFields(task, row.userId, locale)];
        }),
      );

      logger.vibe("🚀 Task queue retrieved", { count: tasks.length });
      return success({ tasks, totalTasks, filterKey });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Failed to fetch task queue", parsedError);
      return fail({
        message: t("errors.fetchQueue"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
