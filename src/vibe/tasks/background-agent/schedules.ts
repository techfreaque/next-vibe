import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { ownedBackgroundThread } from "next-vibe/agent/ai-stream/run/scheduling/ownership";
import { chatThreads } from "next-vibe/agent/chat/db";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cronTaskExecutions, type CronTaskRow, cronTasks } from "../cron/db";
import {
  calculateNextExecutionTime,
  dailyCronExpression,
} from "../cron-formatter";
import { CronTaskStatus } from "../enum";
import { BACKGROUND_AGENT_PROMPT_ROUTE } from "./constants";
import { backgroundAgentDeliveries, backgroundAgentMains } from "./db";
import { backgroundAgentPromptInput } from "./input";

export function isBackgroundScheduleDue(
  row: CronTaskRow,
  now: Date,
  logger: EndpointLogger,
): boolean {
  const next = calculateNextExecutionTime(
    row.schedule,
    row.timezone ?? "UTC",
    logger,
    row.lastExecutedAt ?? row.createdAt,
  );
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
    if (!row || !isBackgroundScheduleDue(row, now, logger)) {
      return "skipped";
    }

    const parsed = backgroundAgentPromptInput.safeParse(row.taskInput);
    if (!row.userId || !parsed.success || row.runOnce) {
      return "invalid";
    }
    const { threadId, prompt } = parsed.data;
    const [main] = await tx
      .select({ threadId: backgroundAgentMains.threadId })
      .from(backgroundAgentMains)
      .innerJoin(chatThreads, eq(chatThreads.id, backgroundAgentMains.threadId))
      .where(
        and(
          eq(backgroundAgentMains.instanceId, instanceId),
          eq(backgroundAgentMains.ownerId, row.userId),
          eq(backgroundAgentMains.threadId, threadId),
          ownedBackgroundThread(threadId, row.userId),
        ),
      );
    if (!main) {
      return "invalid";
    }
    if (shouldSkipClaim?.()) {
      return "skipped";
    }

    const [delivery] = await tx
      .insert(backgroundAgentDeliveries)
      .values({
        instanceId,
        ownerId: row.userId,
        threadId,
        scheduleId,
        content: prompt,
      })
      .onConflictDoNothing()
      .returning({ id: backgroundAgentDeliveries.id });

    const recordHistory =
      delivery || dailyCronExpression(row.schedule) !== null;
    await tx
      .update(cronTasks)
      .set({
        lastExecutedAt: now,
        updatedAt: now,
        lastExecutionStatus: CronTaskStatus.COMPLETED,
        lastExecutionDuration: 0,
        consecutiveFailures: 0,
        ...(recordHistory ? { lastHistoryLoggedAt: now } : {}),
        ...(delivery
          ? {
              executionCount: sql`${cronTasks.executionCount} + 1`,
              successCount: sql`${cronTasks.successCount} + 1`,
            }
          : {}),
      })
      .where(eq(cronTasks.id, row.id));
    if (recordHistory) {
      await tx.insert(cronTaskExecutions).values({
        executionId: delivery?.id ?? crypto.randomUUID(),
        taskId: row.id,
        taskName: row.routeId,
        status: CronTaskStatus.COMPLETED,
        priority: row.priority,
        config: { threadId },
        result: delivery ? { deliveryId: delivery.id } : { coalesced: true },
        startedAt: now,
        completedAt: now,
        durationMs: 0,
        executedByInstance: instanceId,
        triggeredBy: "pulse",
      });
    }
    return delivery ? "enqueued" : "coalesced";
  });
}
