/** Tool results of a turn that runs on another instance. */

import "server-only";

import { eq, sql } from "drizzle-orm";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, type ToolCall } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { isCompletedMediaToolResult } from "../../../../media/items";
import { publishMediaChangeByThread } from "../../../../media/list-invalidation";
import type definitions from "../../definition";
import {
  guardRemoteMessageWrite,
  mirrorEmitter,
  STUB_CREATED_AT,
  versionAfterRelayedWrite,
} from "./shared";

/**
 * Upsert relayed toolCall metadata onto a message row. Relayed events arrive
 * as independent posts with NO ordering guarantee: a tool-result can land
 * BEFORE the tool message's message-created insert. When the thread id is
 * known, write a stub TOOL row carrying the toolCall so the result is never
 * lost — message-created backfills the structural fields on conflict.
 */
async function upsertRemoteToolCallMetadata(
  messageId: string,
  threadId: WidgetData,
  toolCall: ToolCall,
  logger: EndpointLogger,
): Promise<void> {
  const toolCallMetadata = JSON.stringify({ toolCall });
  const mergedMetadata = sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || jsonb_strip_nulls(${toolCallMetadata}::jsonb)`;
  if (typeof threadId !== "string" || threadId.length === 0) {
    const [updated] = await db
      .update(chatMessages)
      .set({ metadata: mergedMetadata })
      .where(eq(chatMessages.id, messageId))
      .returning({ threadId: chatMessages.threadId })
      .catch((error: Error) => {
        logger.error("[MessagesRemote] Mirror database write failed", {
          operation: "tool-call-metadata-update",
          errorCode:
            databaseFailureDiagnostics(error).databaseCode ?? "UNKNOWN",
        });
        return [];
      });
    if (updated && isCompletedMediaToolResult(toolCall)) {
      await publishMediaChangeByThread(updated.threadId, logger);
    }
    return;
  }
  const [updated] = await db
    .insert(chatMessages)
    .values({
      id: messageId,
      threadId,
      role: ChatMessageRole.TOOL,
      isAI: true,
      content: "",
      metadata: { toolCall },
      // Stub time: EPOCH. A relayed tool-result carries no createdAt, so a now()
      // default (mirror-insert time) would make this row look NEWER than a sibling
      // that was created earlier on the origin but relayed sooner — inverting the
      // parent chain (assertParentTimeOrder). Epoch guarantees the real
      // message-created (which carries the authoritative origin createdAt) always
      // heals it forward on conflict, and an unbackfilled stub never looks newer
      // than any real-timed message.
      createdAt: STUB_CREATED_AT,
      updatedAt: STUB_CREATED_AT,
    })
    .onConflictDoUpdate({
      target: chatMessages.id,
      // Heal a mis-typed stub: an out-of-order child message-created may have
      // materialized this id as an empty ASSISTANT parent stub. A tool-result is
      // authoritative that this row is a TOOL message — flip the role (and mark
      // isAI) so the mirror shows the tool call, not a phantom empty assistant.
      set: {
        metadata: mergedMetadata,
        role: ChatMessageRole.TOOL,
        isAI: true,
        updatedAt: versionAfterRelayedWrite(threadId),
      },
      setWhere: eq(chatMessages.threadId, threadId),
    })
    .returning({ threadId: chatMessages.threadId })
    .catch((error: Error) => {
      logger.error("[MessagesRemote] Mirror database write failed", {
        operation: "tool-call-metadata-upsert",
        errorCode: databaseFailureDiagnostics(error).databaseCode ?? "UNKNOWN",
      });
      return [];
    });
  if (updated && isCompletedMediaToolResult(toolCall)) {
    await publishMediaChangeByThread(updated.threadId, logger);
  }
}

export async function applyRemoteToolResult({
  responseData,
  urlPathParams,
  user,
  logger,
  instanceId,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "tool-result"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const toolCall = msg?.metadata?.toolCall;
  if (!msg?.id || !toolCall) {
    return;
  }
  if (
    !(await guardRemoteMessageWrite({
      user,
      logger,
      event: "tool-result",
      threadIds: [urlPathParams.threadId],
      messageIds: [msg.id],
    }))
  ) {
    return;
  }
  const resultObj =
    toolCall.result !== null &&
    toolCall.result !== undefined &&
    typeof toolCall.result === "object" &&
    !Array.isArray(toolCall.result) &&
    !(toolCall.result instanceof Date)
      ? toolCall.result
      : null;
  const incomingPending =
    toolCall.status === "pending" || resultObj?.["status"] === "status.pending";
  if (incomingPending) {
    const [existing] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, msg.id))
      .limit(1);
    const existingStatus = existing?.metadata?.toolCall?.status;
    if (existingStatus === "completed" || existingStatus === "failed") {
      return;
    }
  }
  const taggedToolCall = instanceId
    ? { ...toolCall, remoteInstanceId: instanceId }
    : toolCall;
  await upsertRemoteToolCallMetadata(
    msg.id,
    urlPathParams.threadId,
    taggedToolCall,
    logger,
  );
  (await mirrorEmitter(urlPathParams.threadId, logger, user))("tool-result", {
    responseData,
  });
}

export async function applyRemoteToolResultUpdated({
  responseData,
  urlPathParams,
  user,
  logger,
  instanceId,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "tool-result-updated"
>): Promise<void> {
  const msg = responseData.messages?.[0];
  const toolCall = msg?.metadata?.toolCall;
  if (!msg?.id || !toolCall) {
    return;
  }
  if (
    !(await guardRemoteMessageWrite({
      user,
      logger,
      event: "tool-result-updated",
      threadIds: [urlPathParams.threadId],
      messageIds: [msg.id],
    }))
  ) {
    return;
  }
  const taggedToolCall = instanceId
    ? { ...toolCall, remoteInstanceId: instanceId }
    : toolCall;
  await upsertRemoteToolCallMetadata(
    msg.id,
    urlPathParams.threadId,
    taggedToolCall,
    logger,
  );
  (await mirrorEmitter(urlPathParams.threadId, logger, user))(
    "tool-result-updated",
    { responseData },
  );
}
