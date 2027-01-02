import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { ownedBackgroundThread } from "next-vibe/agent/ai-stream/run/scheduling/ownership";
import { chatThreads } from "next-vibe/agent/chat/db";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  ErrorResponseTypes,
  failInline,
} from "../../core/route/response.schema";
import { type CronTaskRow, cronTasks } from "../cron/db";
import {
  scheduledExecutionId,
  writeScheduledExecution,
} from "../cron/scheduled-history";
import { calculateNextExecutionTime } from "../cron-formatter";
import { CronTaskStatus } from "../enum";
import { scheduleOf, scheduleZone } from "../schedule/stored";
import { BACKGROUND_AGENT_PROMPT_ROUTE } from "./constants";
import { backgroundAgentDeliveries, backgroundAgentMains } from "./db";
import { backgroundAgentPromptInput } from "./input";

function nextBackgroundSlot(
  row: CronTaskRow,
  logger: EndpointLogger,
): Date | null {
  return calculateNextExecutionTime(
    scheduleOf(row),
    scheduleZone(row),
    logger,
    row.lastExecutedAt ?? row.createdAt,
  );
}

export function isBackgroundScheduleDue(
  row: CronTaskRow,
  now: Date,
  logger: EndpointLogger,
): boolean {
  const next = nextBackgroundSlot(row, logger);
  return next !== null && next <= now;
}

/** Recheck cadence and ownership under the schedule row lock. Advance the
 * watermark in the same commit as the outbox insert, including coalesced ticks. */
export async function enqueueBackgroundSchedule(
  scheduleId: string,
  instanceId: string,
  now: Date,
  logger: EndpointLogger,
  shouldSkipClaim?: () => boolean,
): Promise<"enqueued" | "coalesced" | "skipped" | "invalid"> {
  return await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(cronTasks)
      .where(
        and(
          eq(cronTasks.id, scheduleId),
          eq(cronTasks.routeId, BACKGROUND_AGENT_PROMPT_ROUTE),
          eq(cronTasks.targetInstance, instanceId),
          eq(cronTasks.enabled, true),
        ),
      )
      .for("no key update");
    const slot = row ? nextBackgroundSlot(row, logger) : null;
    if (!row || !slot || slot > now || shouldSkipClaim?.()) {
      return "skipped";
    }

    const parsed = backgroundAgentPromptInput.safeParse(row.taskInput);
    const input =
      row.userId && parsed.success && !row.runOnce
        ? { ...parsed.data, ownerId: row.userId }
        : null;
    const [main] = input
      ? await tx
          .select({ threadId: backgroundAgentMains.threadId })
          .from(backgroundAgentMains)
          .innerJoin(
            chatThreads,
            eq(chatThreads.id, backgroundAgentMains.threadId),
          )
          .where(
            and(
              eq(backgroundAgentMains.instanceId, instanceId),
              eq(backgroundAgentMains.ownerId, input.ownerId),
              eq(backgroundAgentMains.threadId, input.threadId),
              ownedBackgroundThread(input.threadId, input.ownerId),
            ),
          )
      : [];
    if (shouldSkipClaim?.()) {
      return "skipped";
    }
    const valid = input !== null && main !== undefined;
    const [delivery] = valid
      ? await tx
          .insert(backgroundAgentDeliveries)
          .values({
            instanceId,
            ownerId: input.ownerId,
            threadId: input.threadId,
            scheduleId,
            content: input.prompt,
          })
          .onConflictDoNothing()
          .returning({ id: backgroundAgentDeliveries.id })
      : [];
    const status = !valid
      ? CronTaskStatus.FAILED
      : delivery
        ? CronTaskStatus.COMPLETED
        : CronTaskStatus.SKIPPED;

    await tx
      .update(cronTasks)
      .set({
        lastExecutedAt: now,
        updatedAt: now,
        lastExecutionStatus: status,
        lastExecutionDuration: 0,
        lastHistoryLoggedAt: now,
        ...(status === CronTaskStatus.SKIPPED
          ? { lastSkippedAt: now, lastSkipReason: "coalesced" }
          : {
              lastRanAt: now,
              executionCount: sql`${cronTasks.executionCount} + 1`,
              ...(valid
                ? {
                    successCount: sql`${cronTasks.successCount} + 1`,
                    consecutiveFailures: 0,
                  }
                : {
                    errorCount: sql`${cronTasks.errorCount} + 1`,
                    consecutiveFailures: sql`${cronTasks.consecutiveFailures} + 1`,
                  }),
            }),
      })
      .where(eq(cronTasks.id, row.id));
    await writeScheduledExecution(tx, {
      executionId: scheduledExecutionId(row, slot, scheduleZone(row)),
      taskId: row.id,
      taskName: row.routeId,
      status,
      priority: row.priority,
      config: input ? { threadId: input.threadId } : {},
      result: valid
        ? delivery
          ? { deliveryId: delivery.id }
          : { coalesced: true }
        : null,
      error: valid
        ? null
        : failInline({
            message:
              "Background schedule has no valid input or owned conversation",
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
      scheduledAt: slot,
      startedAt: now,
      completedAt: now,
      durationMs: 0,
      executedByInstance: instanceId,
      triggeredBy: "pulse",
    });
    return !valid ? "invalid" : delivery ? "enqueued" : "coalesced";
  });
}
