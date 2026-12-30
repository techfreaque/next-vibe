import "server-only";

import type { ModelMessage } from "ai";

import { ThreadStreamingState } from "../../../chat/enum";
import {
  type DbWriterState,
  noteRunMessageWrite,
} from "../messages/db-writer/shared";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";
import { QueueRegistry } from "../run-state/stream";
import { advanceChainTip } from "./chain-tip";
import type { StreamLoopState } from "./state";

/** Narrow slice of StreamLoopState needed to dequeue and inject a queued message. */
export interface QueuedInjectState {
  p: {
    threadId: string;
    model: StreamLoopState["p"]["model"];
    skill: StreamLoopState["p"]["skill"];
    logger: StreamLoopState["p"]["logger"];
    ctx: Pick<
      StreamLoopState["p"]["ctx"],
      | "currentParentId"
      | "lastParentId"
      | "sequenceId"
      | "queueInjectedInStream"
    > & {
      dbWriter: Pick<DbWriterState, "runMessages"> & {
        wsEmit: (
          event: "message-created",
          data: {
            urlPathParams: { threadId: string };
            responseData: {
              streamingState: ThreadStreamingState;
              messages: ReturnType<typeof buildSseMessageRow>[];
            };
          },
        ) => void;
      };
    };
  };
}

/**
 * Returns:
 *  { messages } — injected; use as return value for prepareStep
 *  "skip-cortex" — DB failure; return activeMessages directly, skip cortex refresh
 *  null — no queued entry; proceed to cortex refresh
 */
export async function injectQueuedMessage(
  state: QueuedInjectState,
  activeMessages: ModelMessage[],
  stepNumber: number,
  memoryDisabled = false,
): Promise<{ messages: ModelMessage[] } | "skip-cortex" | null> {
  const { ctx, threadId, logger, model, skill } = state.p;
  if (!QueueRegistry.hasQueued(threadId)) {
    return null;
  }

  // The queued message's parentId was continuously advanced by
  // advanceQueuedMessages(), so it already points to the current
  // frontier: the tip, updated on every DB write.
  const dequeueParentId = ctx.currentParentId ?? ctx.lastParentId ?? null;

  const { db: dequeueDb } = await import("next-vibe/database");
  const { chatMessages: dequeueMessages } = await import("../../../chat/db");
  const {
    and: dequeueAnd,
    eq: dequeueEq,
    sql: dequeuesSql,
  } = await import("drizzle-orm");

  // An injected message inherits the active run's model and skill. A changed
  // selection must start its own run. Wait behind earlier queued sends too,
  // including ones queued by a different server process.
  const queuedSettings = dequeuesSql`${dequeueMessages.metadata}->'queuedSettings'`;
  const startsOwnRun = dequeuesSql`(
    coalesce(${queuedSettings}->>'model', ${model}) <> ${model}
    or coalesce(${queuedSettings}->>'skill', ${skill}) <> ${skill}
    or coalesce(${dequeueMessages.metadata}->>'memoryDisabled' = 'true', false) <> ${memoryDisabled}
    or ${dequeueMessages.metadata}->>'queueDelivery' = 'after-reply'
    or exists (
      select 1 from ${dequeueMessages} as earlier
      where earlier.thread_id = ${dequeueMessages.threadId}
        and earlier.metadata->>'isQueued' = 'true'
        and (earlier.created_at, earlier.id) < (${dequeueMessages.createdAt}, ${dequeueMessages.id})
    )
  )`;

  let queuedEntry = QueueRegistry.shift(threadId);
  let dequeuedContent: string | null = null;
  let dequeueNow = new Date();
  let dequeuedAuthor:
    | { authorId: string | null; authorName: string | null }
    | undefined;

  while (queuedEntry) {
    // Clear isQueued in DB BEFORE continuing so processNextQueuedMessage
    // in the finally block doesn't re-process the same message (race safety),
    // and verify the row still exists and is queued (a delete on this or a
    // peer HA node removes the DB row before prepareStep runs).
    dequeueNow = new Date();
    let updatedRows: Array<{
      content: string | null;
      authorId: string | null;
      authorName: string | null;
      queueDelivery: string | null;
    }>;
    try {
      updatedRows = await dequeueDb
        .update(dequeueMessages)
        .set({
          parentId: dequeuesSql`case when ${startsOwnRun} then ${dequeueMessages.parentId} else ${dequeueParentId}::uuid end`,
          metadata: dequeuesSql`${dequeueMessages.metadata} || case when ${startsOwnRun}
            then '{"queueDelivery":"after-reply"}'::jsonb
            else '{"isQueued":false,"queueDelivery":"added-to-reply"}'::jsonb end`,
          // Update createdAt to now so the UI sorts this message AFTER
          // the tool result, not before the assistant messages it was
          // created ahead of (queued message is created before stream 1
          // even produces its first assistant message).
          createdAt: dequeuesSql`case when ${startsOwnRun} then ${dequeueMessages.createdAt} else ${dequeueNow.toISOString()}::timestamp end`,
          updatedAt: dequeueNow,
        })
        .where(
          dequeueAnd(
            dequeueEq(dequeueMessages.id, queuedEntry.id),
            dequeuesSql`${dequeueMessages.metadata}->>'isQueued' = 'true'`,
          ),
        )
        .returning({
          content: dequeueMessages.content,
          authorId: dequeueMessages.authorId,
          authorName: dequeueMessages.authorName,
          queueDelivery: dequeuesSql<
            string | null
          >`${dequeueMessages.metadata}->>'queueDelivery'`,
        });
    } catch (err) {
      logger.warn("[prepareStep] Failed to clear isQueued in DB", {
        messageId: queuedEntry.id,
        error: err instanceof Error ? err.message : String(err),
      });
      // On DB failure: put the entry back so processNextQueuedMessage
      // can retry. DB still has isQueued=true, which is consistent.
      QueueRegistry.push(threadId, queuedEntry);
      return "skip-cortex";
    }

    const updatedRow = updatedRows[0];
    if (updatedRow?.queueDelivery === "after-reply") {
      // The persisted queue still owns these sends. Let the normal dequeue
      // process take them in order after the running reply settles.
      QueueRegistry.clear(threadId);
      return null;
    }
    if (updatedRow) {
      dequeuedAuthor = {
        authorId: updatedRow.authorId,
        authorName: updatedRow.authorName,
      };
      dequeuedContent = updatedRow.content ?? queuedEntry.content;
      break;
    }

    logger.debug(
      "[prepareStep] Skipping queued message deleted or already dequeued before injection",
      {
        messageId: queuedEntry.id,
        stepNumber,
        threadId,
      },
    );
    queuedEntry = QueueRegistry.shift(threadId);
  }

  if (!queuedEntry) {
    return null;
  }

  const injectedContent = dequeuedContent ?? queuedEntry.content;

  logger.info("[prepareStep] Injecting queued message into stream", {
    messageId: queuedEntry.id,
    stepNumber,
    threadId,
  });

  // Emit dequeue event so the frontend cache updates isQueued → false.
  const { ChatMessageRole } = await import("../../../chat/enum");
  ctx.dbWriter.wsEmit("message-created", {
    urlPathParams: { threadId },
    responseData: {
      streamingState: ThreadStreamingState.STREAMING,
      messages: [
        buildSseMessageRow({
          id: queuedEntry.id,
          threadId,
          role: ChatMessageRole.USER,
          ...dequeuedAuthor,
          content: injectedContent,
          parentId: dequeueParentId,
          // Explicit false clears isQueued: true from client cache
          // (deep merge never removes absent keys)
          metadata: {
            ...queuedEntry.metadata,
            isQueued: false,
            queueDelivery: "added-to-reply",
          },
          createdAt: dequeueNow,
          updatedAt: dequeueNow,
        }),
      ],
    },
  });

  // Advance ctx.currentParentId to the queued message so the
  // next assistant response is a child of it, not a sibling.
  // The consumer finished the previous step before this preparation
  // (consumed-steps.ts): nothing overwrites the tip before the next step.
  noteRunMessageWrite(ctx.dbWriter, queuedEntry.id, {
    kind: "queued-user",
    parentId: dequeueParentId,
    landed: true,
  });
  advanceChainTip(ctx, queuedEntry.id);
  // Reset sequenceId so ai2 gets a new sequence, separate from
  // ai1+tool. Without this, ai1/tool/ai2 share one sequenceId and
  // the UI groups them into a single block rendered before queuedUser.
  ctx.sequenceId = crypto.randomUUID();
  // Mark that a queued message was injected mid-stream so the
  // finally-block processNextQueuedMessage skips this thread.
  ctx.queueInjectedInStream = true;

  // Append user message so the AI SDK continues with it as next turn.
  return {
    messages: [
      ...activeMessages,
      { role: "user" as const, content: injectedContent },
    ],
  };
}
