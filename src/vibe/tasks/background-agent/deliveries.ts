import "server-only";

import { and, asc, desc, eq, isNull, or, type SQL, sql } from "drizzle-orm";
import { buildSseMessageRow } from "next-vibe/agent/ai-stream/repository/messages/db-writer/sse-row";
import {
  registerOwnedRun,
  releaseOwnedRun,
} from "next-vibe/agent/ai-stream/repository/run-state/run-heartbeat";
import { emitStreamingState } from "next-vibe/agent/ai-stream/repository/run-state/streaming-state";
import { ownedBackgroundThread } from "next-vibe/agent/ai-stream/run/scheduling/ownership";
import { reviveBackgroundAgent } from "next-vibe/agent/ai-stream/run/scheduling/revive";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import {
  ChatMessageRole,
  ThreadStreamingState,
} from "next-vibe/agent/chat/enum";
import { createMessagesEmitter } from "next-vibe/agent/chat/threads/[threadId]/messages/emitter";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { cronTasks } from "../cron/db";
import { resolveTaskOwnerUser } from "../cron/resolve-task-user";
import {
  BACKGROUND_AGENT_PROMPT_ROUTE,
  BACKGROUND_AGENT_RUN_PREFIX,
} from "./constants";
import { backgroundAgentDeliveries, backgroundAgentMains } from "./db";

const pending = isNull(backgroundAgentDeliveries.consumedAt);

interface ClaimedDelivery {
  delivery: typeof backgroundAgentDeliveries.$inferSelect;
  folderId: string | null;
  main: typeof backgroundAgentMains.$inferSelect;
  attemptId: string;
  runId: string;
  message: { parentId: string | null } | undefined;
}

type DeliveryClaim = ClaimedDelivery | { recovered: true } | null;

function activeSchedule(
  delivery: typeof backgroundAgentDeliveries.$inferSelect,
): SQL | undefined {
  return and(
    eq(cronTasks.id, delivery.scheduleId ?? ""),
    eq(cronTasks.enabled, true),
    eq(cronTasks.routeId, BACKGROUND_AGENT_PROMPT_ROUTE),
    eq(cronTasks.userId, delivery.ownerId),
    eq(cronTasks.targetInstance, delivery.instanceId),
    sql`${cronTasks.taskInput}->>'threadId' = ${delivery.threadId}`,
  );
}

/** Transactionally take one idle thread and materialize an occurrence under a
 * stable ID. A crash before commit changes neither the thread nor the queue. */
async function claimNextDelivery(
  instanceId: string,
  shouldSkipClaim?: () => boolean,
): Promise<DeliveryClaim> {
  return await db.transaction<DeliveryClaim>(async (tx) => {
    const [candidate] = await tx
      .select({
        delivery: backgroundAgentDeliveries,
        folderId: chatThreads.folderId,
        main: backgroundAgentMains,
      })
      .from(backgroundAgentDeliveries)
      .innerJoin(
        backgroundAgentMains,
        and(
          eq(
            backgroundAgentMains.instanceId,
            backgroundAgentDeliveries.instanceId,
          ),
          eq(backgroundAgentMains.ownerId, backgroundAgentDeliveries.ownerId),
          eq(backgroundAgentMains.threadId, backgroundAgentDeliveries.threadId),
        ),
      )
      .innerJoin(
        chatThreads,
        ownedBackgroundThread(
          backgroundAgentDeliveries.threadId,
          backgroundAgentDeliveries.ownerId,
        ),
      )
      .leftJoin(
        cronTasks,
        eq(cronTasks.id, backgroundAgentDeliveries.scheduleId),
      )
      .where(
        and(
          eq(backgroundAgentDeliveries.instanceId, instanceId),
          pending,
          eq(chatThreads.streamingState, ThreadStreamingState.IDLE),
          or(
            isNull(backgroundAgentDeliveries.scheduleId),
            and(
              eq(cronTasks.enabled, true),
              eq(cronTasks.routeId, BACKGROUND_AGENT_PROMPT_ROUTE),
              eq(cronTasks.userId, backgroundAgentDeliveries.ownerId),
              eq(cronTasks.targetInstance, instanceId),
              sql`${cronTasks.taskInput}->>'threadId' = ${backgroundAgentDeliveries.threadId}::text`,
            ),
          ),
        ),
      )
      .orderBy(
        sql`${backgroundAgentDeliveries.lastAttemptedAt} ASC NULLS FIRST`,
        asc(backgroundAgentDeliveries.createdAt),
        asc(backgroundAgentDeliveries.id),
      )
      .limit(1)
      .for("update", {
        of: [backgroundAgentDeliveries, chatThreads],
        skipLocked: true,
      });
    if (!candidate) {
      return null;
    }

    const { delivery } = candidate;
    if (delivery.scheduleId) {
      const [schedule] = await tx
        .select({ id: cronTasks.id })
        .from(cronTasks)
        .where(activeSchedule(delivery))
        .for("no key update");
      if (!schedule) {
        return null;
      }
    }

    if (delivery.attemptId) {
      // The loop can finish and release the thread before the caller persists
      // consumption. A finalized reply in that attempt's sequence closes the
      // crash window without repeating the provider call.
      const [reply] = await tx
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, delivery.threadId),
            eq(chatMessages.sequenceId, delivery.attemptId),
            eq(chatMessages.role, ChatMessageRole.ASSISTANT),
            sql`${chatMessages.metadata}->>'finishReason' = 'stop'`,
            sql`${chatMessages.metadata}->>'isStreaming' IS DISTINCT FROM 'true'`,
          ),
        )
        .limit(1);
      if (reply) {
        await tx
          .update(backgroundAgentDeliveries)
          .set({ consumedAt: new Date() })
          .where(eq(backgroundAgentDeliveries.id, delivery.id));
        return { recovered: true };
      }
    }

    if (shouldSkipClaim?.()) {
      return null;
    }
    const attemptId = crypto.randomUUID();
    const runId = `${BACKGROUND_AGENT_RUN_PREFIX}${attemptId}`;
    const now = new Date();
    const [thread] = await tx
      .update(chatThreads)
      .set({
        streamingState: ThreadStreamingState.STREAMING,
        streamingRunId: runId,
        streamingHeartbeatAt: now,
        streamingHeartbeatRunId: runId,
        updatedAt: now,
      })
      .where(
        and(
          ownedBackgroundThread(delivery.threadId, delivery.ownerId),
          eq(chatThreads.streamingState, ThreadStreamingState.IDLE),
        ),
      )
      .returning({ id: chatThreads.id });
    if (!thread) {
      return null;
    }

    const [parent] = await tx
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, delivery.threadId),
          sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(1);
    const [message] = await tx
      .insert(chatMessages)
      .values({
        id: delivery.id,
        threadId: delivery.threadId,
        authorId: delivery.ownerId,
        parentId: parent?.id ?? null,
        role: ChatMessageRole.USER,
        content: delivery.content,
        isAI: false,
        metadata: {},
      })
      .onConflictDoNothing({ target: chatMessages.id })
      .returning({ parentId: chatMessages.parentId });

    await tx
      .update(backgroundAgentDeliveries)
      .set({ attemptId, lastAttemptedAt: now })
      .where(eq(backgroundAgentDeliveries.id, delivery.id));
    return { ...candidate, attemptId, runId, message };
  });
}

export async function runNextBackgroundDelivery(
  instanceId: string,
  systemLocale: CountryLanguage,
  logger: EndpointLogger,
  revive = reviveBackgroundAgent,
  shouldSkipClaim?: () => boolean,
): Promise<boolean> {
  const claim = await claimNextDelivery(instanceId, shouldSkipClaim);
  if (!claim || "recovered" in claim) {
    return Boolean(claim);
  }
  const { delivery, main, runId, attemptId, folderId, message } = claim;
  const { threadId, ownerId } = delivery;
  registerOwnedRun(runId, threadId, logger);
  const rootFolderId = DefaultFolderId.BACKGROUND;
  let owner: Awaited<ReturnType<typeof resolveTaskOwnerUser>> = null;
  try {
    owner = await resolveTaskOwnerUser(
      { type: "user", userId: ownerId },
      systemLocale,
      logger,
    );
    if (!owner || owner.user.id !== ownerId) {
      return false;
    }
    await emitStreamingState({
      threadId,
      state: ThreadStreamingState.STREAMING,
      rootFolderId,
      subFolderId: folderId,
      user: owner.user,
      logger,
    });
    if (message) {
      createMessagesEmitter(logger, owner.user, { threadId, rootFolderId })(
        "message-created",
        {
          responseData: {
            streamingState: ThreadStreamingState.STREAMING,
            messages: [
              buildSseMessageRow({
                id: delivery.id,
                threadId,
                role: ChatMessageRole.USER,
                authorId: ownerId,
                parentId: message.parentId,
                content: delivery.content,
              }),
            ],
          },
        },
      );
    }

    const result = await revive({
      threadId,
      folderId,
      messageId: delivery.id,
      sequenceId: attemptId,
      scheduleId: delivery.scheduleId,
      model: main.model,
      skill: main.skill,
      instructions: main.instructions,
      user: owner.user,
      locale: owner.locale,
      logger,
    });
    if (
      !result.success ||
      !result.data.assistantMessageWritten ||
      result.data.providerFailureFinishReason ||
      result.data.providerErrorText
    ) {
      return false;
    }
    // Match persisted terminal output to this attempt. A canceled partial turn
    // and a stale attempt both leave the occurrence pending.
    const [reply] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, result.data.lastAiMessageId),
          eq(chatMessages.threadId, threadId),
          eq(chatMessages.sequenceId, attemptId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
          sql`${chatMessages.metadata}->>'finishReason' IN ('stop', 'length')`,
        ),
      );
    if (!reply) {
      return false;
    }
    await db
      .update(backgroundAgentDeliveries)
      .set({ consumedAt: new Date() })
      .where(
        and(
          eq(backgroundAgentDeliveries.id, delivery.id),
          eq(backgroundAgentDeliveries.attemptId, attemptId),
          pending,
        ),
      );
    return true;
  } finally {
    releaseOwnedRun(runId);
    // A turn that failed during setup may never have adopted the reservation.
    // Release only our token. The live stream's own run uses its own cleanup.
    const [released] = await db
      .update(chatThreads)
      .set({
        streamingState: ThreadStreamingState.IDLE,
        streamingRunId: null,
        streamingHeartbeatAt: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(chatThreads.id, threadId),
          eq(chatThreads.streamingRunId, runId),
        ),
      )
      .returning({ id: chatThreads.id });
    if (released && owner) {
      await emitStreamingState({
        threadId,
        state: ThreadStreamingState.IDLE,
        rootFolderId,
        subFolderId: folderId,
        user: owner.user,
        logger,
      });
      // The scheduler may have failed before setup adopted its token. A text
      // send accepted behind the reservation still belongs to the normal queue.
      const [queued] = await db
        .select({ id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.threadId, threadId),
            sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
          ),
        )
        .limit(1);
      if (queued) {
        const { processNextQueuedMessage } =
          await import("next-vibe/agent/ai-stream/repository/intake/queue");
        const { scopedTranslation } =
          await import("next-vibe/agent/ai-stream/stream/i18n");
        await processNextQueuedMessage(
          threadId,
          logger,
          owner.user,
          owner.locale,
          scopedTranslation.scopedT(owner.locale).t,
          rootFolderId,
          0,
        );
      }
    }
  }
}
