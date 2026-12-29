import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";
import {
  endpoints,
  REVIVAL_ALIAS,
  type RevivalRequestOutput,
} from "next-vibe/execute-tool/revival/definition";
import { CronTasksRepository } from "next-vibe/tasks/cron/repository";
import {
  CronTaskPriority,
  TaskCategory,
  TaskOutputMode,
} from "next-vibe/tasks/enum";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import { releaseOwnedRun } from "../run-state/run-heartbeat";

export function drainHandoffTaskId(runId: string): string {
  return `${REVIVAL_ALIAS}-drain-${runId}`;
}

/** Park completed tool history and its continuation in one transaction. A
 * peer may claim it through the ordinary shared cron queue. Keep the old run
 * ID as the only permit to claim this checkpoint until Stop or another turn
 * replaces it. */
export async function parkDrainHandoff(params: {
  threadId: string;
  userId: string;
  modelId: NonNullable<RevivalRequestOutput["modelId"]>;
  skillId: string;
  favoriteId?: string;
  leafMessageId: string;
  drainHandoff: NonNullable<RevivalRequestOutput["drainHandoff"]>;
}): Promise<Date | null> {
  const { threadId, userId, leafMessageId, drainHandoff, ...config } = params;
  const resumeTaskId = drainHandoffTaskId(drainHandoff.runId);
  const updatedAt = new Date();
  const parked = await db.transaction(async (tx) => {
    const [leaf] = await tx
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, leafMessageId),
          eq(chatMessages.threadId, threadId),
        ),
      )
      .limit(1);
    if (!leaf) {
      return false;
    }
    const [claimed] = await tx
      .update(chatThreads)
      .set({ streamingState: ThreadStreamingState.WAITING, updatedAt })
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.userId, userId),
          eq(chatThreads.streamingRunId, drainHandoff.runId),
          eq(chatThreads.streamingState, ThreadStreamingState.STREAMING),
          isNull(chatThreads.originInstanceId),
          isNull(chatThreads.loopInstanceId),
        ),
      )
      .returning({ id: chatThreads.id });
    if (!claimed) {
      return false;
    }
    await CronTasksRepository.insertTyped(
      endpoints.POST,
      {
        id: resumeTaskId,
        shortId: resumeTaskId,
        routeId: REVIVAL_ALIAS,
        displayName: "Resume stream after deploy drain",
        category: TaskCategory.SYSTEM,
        schedule: "* * * * *",
        nextExecutionAt: updatedAt,
        priority: CronTaskPriority.HIGH,
        runOnce: true,
        outputMode: TaskOutputMode.STORE_ONLY,
        hidden: true,
        userId,
        taskInput: {
          threadId,
          leafMessageId,
          drainHandoff,
          resumeTaskId,
          ...config,
        },
      },
      tx,
    );
    return true;
  });
  if (!parked) {
    return null;
  }
  releaseOwnedRun(drainHandoff.runId);
  return updatedAt;
}
