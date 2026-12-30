import "server-only";

import { and, eq, isNotNull, min, sql } from "drizzle-orm";

import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import { RemoteConnectionRepository } from "../../../remote-connection/repository";
import { cronTaskExecutions } from "../../../tasks/cron/db";
import { findMissedScheduledSlots } from "../../../tasks/cron/missed-slots";
import { TASK_WATCHDOG_CONFIG } from "../../../tasks/watchdog/config";
import { DAILY_TASK_MISSED } from "../../fingerprint-evidence";
import type { EndpointLogger } from "../../types";
import { scopedTranslation } from "../logs/i18n";
import { errorLogAlertState } from "./db";
import { sendOperationalAlert } from "./repository";

const CHECK_ID = "scheduled-slot-completion";
const DAY_MS = 24 * 60 * 60 * 1000;

const checkpoint = eq(errorLogAlertState.id, CHECK_ID);

/** Check closed UTC days on the server timer, even if task dispatch is down. */
export async function checkDailyTaskCompletion(
  logger: EndpointLogger,
  now = new Date(),
): Promise<void> {
  try {
    // Give late UTC slots an hour to finish or fail over.
    const closedAt = new Date(
      Math.floor((now.getTime() - 3_600_000) / DAY_MS) * DAY_MS,
    );
    const [checked] = await db
      .select({ at: errorLogAlertState.lastAttemptAt })
      .from(errorLogAlertState)
      .where(checkpoint);
    if (checked && checked.at >= closedAt) {
      return;
    }
    const instanceId =
      await RemoteConnectionRepository.resolveSystemInstanceId();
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
      let start = previous?.at;
      if (!start) {
        const [firstReceipt] = await tx
          .select({ at: min(cronTaskExecutions.createdAt) })
          .from(cronTaskExecutions)
          .where(
            and(
              isNotNull(cronTaskExecutions.scheduledAt),
              eq(cronTaskExecutions.isDryRun, false),
              eq(cronTaskExecutions.isManual, false),
            ),
          );
        if (!firstReceipt?.at) {
          return [];
        }
        // The first dated receipt proves that the new recorder is live.
        start = new Date(
          (Math.floor(firstReceipt.at.getTime() / DAY_MS) + 1) * DAY_MS,
        );
      }
      // The oldest UTC day in the retention window may be partially purged.
      const since = new Date(
        Math.max(
          start.getTime(),
          closedAt.getTime() -
            (TASK_WATCHDOG_CONFIG.retentionDays - 1) * DAY_MS,
        ),
      );
      const missing =
        since < closedAt
          ? await findMissedScheduledSlots(tx, instanceId, since, closedAt)
          : [];
      const nextCheckpoint = new Date(
        Math.max(start.getTime(), closedAt.getTime()),
      );
      // Hand errors to the logger before advancing the persistent checkpoint.
      for (const miss of missing) {
        logger.error(`${DAILY_TASK_MISSED} (${miss.taskId})`, miss);
      }
      await tx
        .insert(errorLogAlertState)
        .values({ id: CHECK_ID, lastAttemptAt: nextCheckpoint })
        .onConflictDoUpdate({
          target: errorLogAlertState.id,
          set: { lastAttemptAt: nextCheckpoint },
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
        undefined,
        "ops",
      );
    }
  } catch (error) {
    logger.error(
      "Daily scheduled task completion check failed",
      parseError(error),
    );
  }
}
