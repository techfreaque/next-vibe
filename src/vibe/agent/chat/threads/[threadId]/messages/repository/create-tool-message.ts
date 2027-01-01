/** A tool call and its result. */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatModelId } from "../../../../../ai-stream/models";
import { chatMessages, chatThreads, type ToolCall } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { isCompletedMediaToolResult } from "../../../media/items";
import { publishMediaChangeByThread } from "../../../media/list-invalidation";
import { scopedTranslation } from "../i18n";
import {
  insertUnderHeldParent,
  PARENT_GONE,
  type ParentWriteEvidence,
  writeUnderParent,
} from "./missing-parent";
import { sanitizeToolCallForJsonb } from "./tool-call-jsonb";

export async function createToolMessage(params: {
  messageId: string;
  threadId: string;
  toolCall: ToolCall;
  parentId: string | null;
  userId: string | undefined;
  sequenceId: string | null;
  model: ChatModelId;
  skill: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** What the run knows about parentId (see ParentWriteEvidence). */
  parentEvidence?: ParentWriteEvidence;
  /**
   * Authoritative creation time. When emitting the message-created SSE, the
   * caller stamps ONE timestamp and passes it here AND into the wire row, so
   * the DB createdAt matches the relayed wire createdAt exactly — a mirror
   * healing from the wire then reproduces the origin's sibling ORDER (a fresh
   * now() here vs a fresh now() in the wire can diverge for parallel tools and
   * invert the mirror chain).
   */
  createdAt?: Date;
}): Promise<ResponseType<void>> {
  const safeToolCall = sanitizeToolCallForJsonb(params.toolCall);
  const metadata: Record<
    string,
    | string
    | number
    | boolean
    | null
    | Record<string, string | number | boolean | null>
    | ToolCall
  > = {
    toolCall: safeToolCall,
  };

  // Verify thread exists before attempting the insert - same race
  // createUserMessage guards against: a tool result can land after the
  // thread was deleted, which would otherwise surface as an opaque
  // FK-violation error instead of a clear, expected "thread gone" outcome.
  const [threadExists] = await repeatDatabaseCall(
    "message thread",
    () =>
      db
        .select({ id: chatThreads.id })
        .from(chatThreads)
        .where(eq(chatThreads.id, params.threadId))
        .limit(1),
    params.logger,
    { messageId: params.messageId },
  );
  if (!threadExists) {
    // The run's writer records it: it knows whether the chat was deleted.
    const { t } = scopedTranslation.scopedT(params.locale);
    return fail({
      message: t("post.errors.createFailed.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  const insertToolRow = async (
    parentId: string | null,
  ): Promise<Error | null | typeof PARENT_GONE> => {
    try {
      const held = await insertUnderHeldParent(
        params.threadId,
        parentId,
        params.logger,
        async (tx) => {
          await tx
            .insert(chatMessages)
            .values({
              id: params.messageId,
              threadId: params.threadId,
              role: ChatMessageRole.TOOL,
              content: null, // Tool messages don't have text content, only metadata with toolCall info
              parentId,
              authorId: params.userId ?? null,
              sequenceId: params.sequenceId,
              isAI: true,
              model: params.model,
              skill: params.skill,
              metadata,
              ...(params.createdAt
                ? { createdAt: params.createdAt, updatedAt: params.createdAt }
                : {}),
            })
            .onConflictDoNothing({ target: chatMessages.id });
        },
      );
      return held === PARENT_GONE ? PARENT_GONE : null;
    } catch (error) {
      return parseError(error);
    }
  };

  const insertError = await writeUnderParent(
    {
      writer: "createToolMessage",
      threadId: params.threadId,
      messageId: params.messageId,
      parentId: params.parentId,
      parentEvidence: params.parentEvidence,
      logger: params.logger,
      evidence: { toolName: params.toolCall.toolName },
    },
    insertToolRow,
  );

  if (!insertError) {
    if (isCompletedMediaToolResult(params.toolCall)) {
      await publishMediaChangeByThread(params.threadId, params.logger);
    }
    params.logger.debug("Created TOOL message", {
      messageId: params.messageId,
      threadId: params.threadId,
      toolName: params.toolCall.toolName,
      sequenceId: params.sequenceId,
      userId: params.userId ?? "public",
    });
    return success(undefined);
  }
  const error =
    insertError === PARENT_GONE
      ? new Error("Parent deleted during the write")
      : insertError;
  params.logger.error("Failed to create TOOL message - FULL ERROR", {
    error: error.message,
    errorStack: error.stack,
    errorObject: JSON.stringify(error, Object.getOwnPropertyNames(error)),
    errorCause: error.cause
      ? JSON.stringify(error.cause, Object.getOwnPropertyNames(error.cause))
      : undefined,
    messageId: params.messageId,
    threadId: params.threadId,
    toolName: params.toolCall.toolName,
    parentId: params.parentId,
    sequenceId: params.sequenceId,
  });
  const { t } = scopedTranslation.scopedT(params.locale);
  return fail({
    message: t("post.errors.createFailed.title"),
    errorType: ErrorResponseTypes.DATABASE_ERROR,
  });
}
