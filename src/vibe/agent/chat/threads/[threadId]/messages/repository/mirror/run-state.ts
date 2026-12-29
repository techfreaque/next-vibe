/** Tokens, state and end of a turn that runs on another instance. */

import "server-only";

import { and, eq, isNull, ne, sql } from "drizzle-orm";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../../enum";
import { storeReceivedFiles } from "../../../../../storage/received-files";
import type definitions from "../../definition";
import {
  guardRemoteMessageWrite,
  heldByOwnRun,
  logWriteFailure,
  mirrorEmitter,
  versionAfterRelayedWrite,
  writeFailureEvidence,
} from "./shared";

export async function applyRemoteTokensUpdated({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "tokens-updated"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const threadId = urlPathParams.threadId;
  logger.debug("[MessagesRemote] tokens-updated received", {
    messageId: msg?.id,
    promptTokens: msg?.metadata?.promptTokens ?? null,
    creditCost: msg?.metadata?.creditCost ?? null,
  });
  if (!msg?.id) {
    return;
  }
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "tokens-updated",
    threadIds: [threadId],
    messageIds: [msg.id],
  });
  if (!ownerId) {
    return;
  }
  const tokenMetadata = {
    promptTokens: msg.metadata?.promptTokens ?? null,
    completionTokens: msg.metadata?.completionTokens ?? null,
    totalTokens: msg.metadata?.totalTokens ?? null,
    creditCost: msg.metadata?.creditCost ?? null,
    finishReason: msg.metadata?.finishReason ?? null,
  };
  const mergedTokenMetadata = sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || jsonb_strip_nulls(${JSON.stringify(tokenMetadata)}::jsonb)`;
  if (typeof threadId === "string" && threadId.length > 0) {
    // Upsert, not update: relayed events are unordered — token usage can
    // land before the message's own insert. Stub the row (assistant; the
    // later message-created backfills structure) so the usage is never lost.
    await db
      .insert(chatMessages)
      .values({
        id: msg.id,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        isAI: true,
        content: "",
        metadata: await storeReceivedFiles(msg.metadata, {
          path: "relay-tokens-updated",
          threadId,
          messageId: msg.id,
          owner: { userId: ownerId },
          logger,
        }),
      })
      .onConflictDoUpdate({
        target: chatMessages.id,
        set: {
          metadata: mergedTokenMetadata,
          updatedAt: versionAfterRelayedWrite(threadId),
        },
        setWhere: eq(chatMessages.threadId, threadId),
      })
      .catch((error: Error) => {
        logWriteFailure(logger, "upsert-message-token-metadata", error);
      });
  } else {
    await db
      .update(chatMessages)
      .set({ metadata: mergedTokenMetadata })
      .where(eq(chatMessages.id, msg.id))
      .catch((error: Error) => {
        logWriteFailure(logger, "update-message-token-metadata", error);
      });
  }
  (await mirrorEmitter(urlPathParams.threadId, logger, user))(
    "tokens-updated",
    { responseData },
  );
}

export async function applyRemoteStreamFinished({
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "stream-finished"
>): Promise<void> {
  const threadId = urlPathParams.threadId;
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "stream-finished",
    threadIds: [threadId],
    messageIds: [],
  });
  if (!ownerId || (await heldByOwnRun(threadId))) {
    return;
  }
  await db
    .update(chatThreads)
    .set({ streamingState: ThreadStreamingState.IDLE, updatedAt: new Date() })
    .where(
      and(
        eq(chatThreads.id, threadId),
        eq(chatThreads.userId, ownerId),
        isNull(chatThreads.streamingRunId),
      ),
    )
    .catch((err: Error) => {
      logger.warn(
        "[messages/repository] stream-finished: failed to mark thread idle",
        writeFailureEvidence("mark-stream-finished", err),
      );
    });
  (await mirrorEmitter(urlPathParams.threadId, logger, user))(
    "stream-finished",
    {
      responseData: { streamingState: ThreadStreamingState.IDLE },
    },
  );
}

export async function applyRemoteStreamingStateChanged({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "streaming-state-changed"
>): Promise<void> {
  const threadId = urlPathParams.threadId;
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "streaming-state-changed",
    threadIds: [threadId],
    messageIds: [],
  });
  if (!ownerId || (await heldByOwnRun(threadId))) {
    return;
  }

  // Idle is ABSORBING for remote state writes (see applyRemoteMessageCreated):
  // relayed events are unordered, so a late "streaming"/"waiting" must never
  // re-stick a mirror that the local reconcile / stream-finished already
  // settled to idle. Writing idle itself is always allowed.
  await db
    .update(chatThreads)
    .set({
      streamingState: responseData.streamingState,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(chatThreads.id, threadId),
        eq(chatThreads.userId, ownerId),
        isNull(chatThreads.streamingRunId),
        responseData.streamingState === ThreadStreamingState.IDLE
          ? undefined
          : ne(chatThreads.streamingState, ThreadStreamingState.IDLE),
      ),
    )
    .catch((error: Error) => {
      logWriteFailure(logger, "update-streaming-state", error);
    });
  (await mirrorEmitter(urlPathParams.threadId, logger, user))(
    "streaming-state-changed",
    { responseData },
  );
}
