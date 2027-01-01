/**
 * A chat media call that a Stop or a newer message closed, while its provider
 * finished it anyway. Nothing else reads what such a call returns, so the
 * result is written onto its tool message here: shown, or never charged.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { withStoppedMark } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../../chat/db";
import { withMediaMarkdownLink } from "../../../chat/storage/storage-url";
import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { publishMediaChangeByThread } from "../../../chat/threads/media/list-invalidation";

/** False for a chat that stores no messages: nothing could show the result. */
export async function hasStoredToolMessage(
  toolMessageId: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(eq(chatMessages.id, toolMessageId))
    .limit(1);
  return row !== undefined;
}

export async function showCutOffResult<T extends WidgetData>(params: {
  toolMessageId: string;
  result: ResponseType<T>;
  /** A failed call that certainly cost nothing. */
  free: boolean;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<void> {
  const { toolMessageId, result, free, user, logger } = params;
  const stored = await db.transaction(async (tx) => {
    const [message] = await tx
      .select({
        metadata: chatMessages.metadata,
        threadId: chatMessages.threadId,
        rootFolderId: chatThreads.rootFolderId,
      })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
      .where(eq(chatMessages.id, toolMessageId))
      .limit(1)
      .for("update", { of: chatMessages });
    const call = message?.metadata?.toolCall;
    if (!call) {
      return null;
    }
    // The wrapper execute-tool puts around what its target returns.
    const output = (data: T): WidgetData =>
      call.toolName === EXECUTE_TOOL_ALIAS
        ? { result: withMediaMarkdownLink(data) }
        : withMediaMarkdownLink(data);
    const toolCall = withStoppedMark({
      ...call,
      ...(result.success
        ? {
            status: "completed",
            result: output(result.data),
            error: undefined,
          }
        : {
            status: "failed",
            result: undefined,
            error: result,
            ...(free && { creditsUsed: 0 }),
          }),
      isStopped: false,
      isPartial: false,
      isInputStreaming: false,
    });
    await tx
      .update(chatMessages)
      .set({
        metadata: { ...message.metadata, toolCall },
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, toolMessageId));
    return { ...message, toolCall };
  });
  if (!stored) {
    return;
  }
  createMessagesEmitter(logger, user, {
    threadId: stored.threadId,
    rootFolderId: stored.rootFolderId,
  })("tool-result", {
    responseData: {
      messages: [
        { id: toolMessageId, metadata: { toolCall: stored.toolCall } },
      ],
    },
  });
  await publishMediaChangeByThread(stored.threadId, logger);
}
