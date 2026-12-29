/** Text and reasoning of an answer that is written on another instance. */

import "server-only";

import { eq, sql } from "drizzle-orm";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import { db } from "next-vibe/database";

import { chatMessages } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { storeReceivedFiles } from "../../../../../storage/received-files";
import type definitions from "../../definition";
import {
  guardRemoteMessageWrite,
  logWriteFailure,
  mirrorEmitter,
  STUB_CREATED_AT,
  versionAfterRelayedWrite,
} from "./shared";

export async function applyRemoteContentDone({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "content-done"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const threadId = urlPathParams.threadId;
  logger.debug("[MessagesRemote] content-done received", {
    messageId: msg?.id,
    hasContent: !!msg?.content,
    promptTokens: msg?.metadata?.promptTokens ?? null,
    creditCost: msg?.metadata?.creditCost ?? null,
  });
  if (!msg?.id || !msg.content || typeof threadId !== "string") {
    return;
  }
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "content-done",
    threadIds: [threadId],
    messageIds: [msg.id],
  });
  if (!ownerId) {
    return;
  }
  const tokenMetadata = JSON.stringify({
    promptTokens: msg.metadata?.promptTokens ?? null,
    completionTokens: msg.metadata?.completionTokens ?? null,
    totalTokens: msg.metadata?.totalTokens ?? null,
    creditCost: msg.metadata?.creditCost ?? null,
    finishReason: msg.metadata?.finishReason ?? null,
  });
  // Upsert, not update: relayed events have no ordering guarantee, so the
  // final content can arrive BEFORE this message's message-created insert.
  // Write a stub row carrying the content; message-created backfills the
  // structural fields (parent chain, model) on conflict without clobbering it.
  await db
    .insert(chatMessages)
    .values({
      id: msg.id,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: msg.content,
      metadata: await storeReceivedFiles(msg.metadata, {
        path: "relay-content-done",
        threadId,
        messageId: msg.id,
        owner: { userId: ownerId },
        logger,
      }),
      createdAt: STUB_CREATED_AT,
      updatedAt: STUB_CREATED_AT,
    })
    .onConflictDoUpdate({
      target: chatMessages.id,
      set: {
        content: msg.content,
        metadata: sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || jsonb_strip_nulls(${tokenMetadata}::jsonb)`,
        updatedAt: versionAfterRelayedWrite(threadId),
      },
      setWhere: eq(chatMessages.threadId, threadId),
    })
    .catch((error: Error) => {
      logWriteFailure(logger, "content-done-upsert", error);
    });
  (await mirrorEmitter(urlPathParams.threadId, logger, user))("content-done", {
    responseData,
  });
}

/**
 * Cross-instance applier for `content-delta`: append the chunk to the mirror
 * row and re-emit locally so the peer's viewers stream in live. Correct
 * because the bridge delivers a thread's remote events strictly IN ORDER
 * (per-connection ordered relay in the remote-event bridge).
 */
export async function applyRemoteContentDelta({
  responseData,
  urlPathParams,
  payload,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "content-delta"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const threadId = urlPathParams.threadId;
  if (!msg?.id || !msg.content || typeof threadId !== "string") {
    return;
  }
  if (
    !(await guardRemoteMessageWrite({
      user,
      logger,
      event: "content-delta",
      threadIds: [threadId],
      messageIds: [msg.id],
    }))
  ) {
    return;
  }
  await db
    .insert(chatMessages)
    .values({
      id: msg.id,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: msg.content,
      metadata: {},
      createdAt: STUB_CREATED_AT,
      updatedAt: STUB_CREATED_AT,
    })
    .onConflictDoUpdate({
      target: chatMessages.id,
      set: {
        content: sql`${chatMessages.content} || excluded.content`,
        updatedAt: versionAfterRelayedWrite(threadId),
      },
      setWhere: eq(chatMessages.threadId, threadId),
    })
    .catch((error: Error) => {
      logWriteFailure(logger, "content-delta-upsert", error);
    });
  (await mirrorEmitter(threadId, logger, user))("content-delta", {
    responseData,
    payload: payload ?? {},
  });
}

/**
 * Cross-instance applier for `reasoning-delta`: append the chunk (reasoning
 * rides in the content field). Ordered bridge delivery keeps appends correct.
 */
export async function applyRemoteReasoningDelta({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "reasoning-delta"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const threadId = urlPathParams.threadId;
  if (!msg?.id || !msg.content || typeof threadId !== "string") {
    return;
  }
  if (
    !(await guardRemoteMessageWrite({
      user,
      logger,
      event: "reasoning-delta",
      threadIds: [threadId],
      messageIds: [msg.id],
    }))
  ) {
    return;
  }
  await db
    .insert(chatMessages)
    .values({
      id: msg.id,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      content: msg.content,
      metadata: {},
      createdAt: STUB_CREATED_AT,
      updatedAt: STUB_CREATED_AT,
    })
    .onConflictDoUpdate({
      target: chatMessages.id,
      set: {
        content: sql`${chatMessages.content} || excluded.content`,
        updatedAt: versionAfterRelayedWrite(threadId),
      },
      setWhere: eq(chatMessages.threadId, threadId),
    })
    .catch((error: Error) => {
      logWriteFailure(logger, "reasoning-delta-upsert", error);
    });
  (await mirrorEmitter(threadId, logger, user))("reasoning-delta", {
    responseData,
  });
}

/**
 * Cross-instance applier for `reasoning-done`: settle the reasoning block
 * (authoritative full text replaces the appended chunks) and re-emit.
 */
export async function applyRemoteReasoningDone({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "reasoning-done"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const threadId = urlPathParams.threadId;
  if (!msg?.id || typeof threadId !== "string") {
    return;
  }
  if (
    !(await guardRemoteMessageWrite({
      user,
      logger,
      event: "reasoning-done",
      threadIds: [threadId],
      messageIds: [msg.id],
    }))
  ) {
    return;
  }
  if (msg.content) {
    await db
      .insert(chatMessages)
      .values({
        id: msg.id,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        isAI: true,
        content: msg.content,
        metadata: {},
      })
      .onConflictDoUpdate({
        target: chatMessages.id,
        set: {
          content: msg.content,
          updatedAt: versionAfterRelayedWrite(threadId),
        },
        setWhere: eq(chatMessages.threadId, threadId),
      })
      .catch((error: Error) => {
        logWriteFailure(logger, "reasoning-done-upsert", error);
      });
  }
  (await mirrorEmitter(threadId, logger, user))("reasoning-done", {
    responseData,
  });
}
