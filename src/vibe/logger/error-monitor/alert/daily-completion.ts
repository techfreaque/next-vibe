import "server-only";

import { and, eq, gte, inArray, lt, or, sql } from "drizzle-orm";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { BACKGROUND_AGENT_PROMPT_ROUTE } from "../../../tasks/background-agent/constants";
import { cronTaskExecutions, cronTasks } from "../../../tasks/cron/db";
import { dailyCronExpression } from "../../../tasks/cron-formatter";
import { CronTaskStatus } from "../../../tasks/enum";
import { DAILY_TASK_MISSED } from "../../fingerprint-evidence";
import type { EndpointLogger } from "../../types";
import { scopedTranslation } from "../logs/i18n";
import { errorLogAlertState } from "./db";
import { sendOperationalAlert } from "./repository";

const CHECK_ID = "daily-task-completion";
const DAY_MS = 24 * 60 * 60 * 1000;

const checkpoint = eq(errorLogAlertState.id, CHECK_ID);

/** Check closed UTC days on the server timer, even if task dispatch is down. */
export async function checkDailyTaskCompletion(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    const closedAt = new Date(Math.floor(now.getTime() / DAY_MS) * DAY_MS);
    const [checked] = await db
      .select({ at: errorLogAlertState.lastAttemptAt })
      .from(errorLogAlertState)
      .where(checkpoint);
    if (checked && checked.at >= closedAt) {
      return;
    }
    const misses = await db.transaction(async (tx) => {
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtextextended(${CHECK_ID}, 0))`,
      );
      const [previous] = await tx
        .select({ at: errorLogAlertState.lastAttemptAt })
        .from(errorLogAlertState)
        .where(checkpoint);
      if (previous && previous.at >= closedAt) {
        return [];
      }
      const since = previous?.at ?? new Date(closedAt.getTime() - DAY_MS);
      const tasks = await tx
        .select({
          id: cronTasks.id,
          routeId: cronTasks.routeId,
          schedule: cronTasks.schedule,
          timezone: cronTasks.timezone,
          createdAt: cronTasks.createdAt,
        })
        .from(cronTasks)
        .where(
          and(
            eq(cronTasks.enabled, true),
            eq(cronTasks.runOnce, false),
            lt(cronTasks.createdAt, closedAt),
          ),
        );
      const daily = tasks.flatMap((task) => {
        // Pulse uses the stored timezone only for background prompt schedules.
        const timezone =
          task.routeId === BACKGROUND_AGENT_PROMPT_ROUTE
            ? (task.timezone ?? "UTC")
            : "UTC";
        const expression = dailyCronExpression(task.schedule, timezone);
        return expression ? [{ ...task, expression }] : [];
      });
      const missing: {
        taskId: string;
        routeId: string;
        scheduledAt: string;
      }[] = [];
      if (daily.length > 0) {
        const { taskId, status, isDryRun, startedAt, completedAt, result } =
          cronTaskExecutions;
        const receipts = await tx
          .selectDistinct({
            taskId,
            day: sql<string>`to_char(${startedAt}, 'YYYY-MM-DD')`,
          })
          .from(cronTaskExecutions)
          .where(
            and(
              inArray(
                taskId,
                daily.map(({ id }) => id),
              ),
              // Pulse records a credit or budget decision as SKIPPED after
              // dispatch. A handler that returns a stale result is different.
              or(
                eq(status, CronTaskStatus.SKIPPED),
                and(
                  eq(status, CronTaskStatus.COMPLETED),
                  sql`${result}->'skipped' IS DISTINCT FROM 'true'::jsonb`,
                ),
              ),
              eq(isDryRun, false),
              gte(startedAt, since),
              lt(completedAt, closedAt),
              sql`date_trunc('day', ${startedAt}) = date_trunc('day', ${completedAt})`,
            ),
          );
        const covered = new Set(
          receipts.map((receipt) => `${receipt.taskId}:${receipt.day}`),
        );
        for (const { id, routeId, createdAt, expression } of daily) {
          for (
            let day = since.getTime();
            day < closedAt.getTime();
            day += DAY_MS
          ) {
            expression.reset(new Date(Math.max(day - 1, createdAt.getTime())));
            const fire = expression.next().toDate();
            const scheduledAt = fire.toISOString();
            if (
              fire.getTime() < day + DAY_MS &&
              !covered.has(`${id}:${scheduledAt.slice(0, 10)}`)
            ) {
              missing.push({ taskId: id, routeId, scheduledAt });
            }
          }
        }
      }
      // Hand errors to the logger before advancing the persistent checkpoint.
      for (const miss of missing) {
        logger.error(`${DAILY_TASK_MISSED} (${miss.taskId})`, miss);
      }
      await tx
        .insert(errorLogAlertState)
        .values({ id: CHECK_ID, lastAttemptAt: closedAt })
        .onConflictDoUpdate({
          target: errorLogAlertState.id,
          set: { lastAttemptAt: closedAt },
        });
      return missing;
    });
    if (misses.length > 0) {
      const locale = getInternalMailLocale();
      const { t } = scopedTranslation.scopedT(locale);
      await sendOperationalAlert(
        null,
        now,
        t("monitorOpsMail.dailyTasksMissed", { count: misses.length }),
        misses
          .map(({ taskId, scheduledAt }) => `${scheduledAt}  ${taskId}`)
          .join("\n"),
        logger,
        locale,
      );
    }
  } catch (error) {
    logger.error(
      "Daily scheduled task completion check failed",
      parseError(error),
    );
  }
}
