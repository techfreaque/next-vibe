/** The text a model writes. */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { postgresSafeText } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatModelId } from "../../../../../ai-stream/models";
import { chatMessages, chatThreads } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { scopedTranslation } from "../i18n";
import {
  insertUnderHeldParent,
  PARENT_GONE,
  type ParentWriteEvidence,
  pgErrorDetailsSchema,
  writeUnderParent,
} from "./missing-parent";

export async function createTextMessage(params: {
  messageId: string;
  threadId: string;
  content: string;
  parentId: string | null;
  userId: string | undefined;
  model: ChatModelId;
  skill: string;
  sequenceId: string | null;
  logger: EndpointLogger;
  locale: CountryLanguage;
  /** Authoritative creation time shared with the message-created wire. */
  createdAt?: Date;
  writePhase: "first-content" | "placeholder";
  priorLandedWrites: number;
  memoryDisabled?: boolean;
  /** What the run knows about parentId (see ParentWriteEvidence). */
  parentEvidence?: ParentWriteEvidence;
}): Promise<ResponseType<void>> {
  // Verify thread exists before attempting the insert - same race
  // createUserMessage guards against: queued/streamed messages can arrive
  // after a thread is deleted, which would otherwise surface as an opaque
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

  const insertTextRow = async (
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
              role: ChatMessageRole.ASSISTANT,
              content: postgresSafeText(params.content.trim()) || null, // Save null if content is empty/whitespace
              parentId,
              authorId: params.userId ?? null,
              sequenceId: params.sequenceId,
              isAI: true,
              model: params.model,
              skill: params.skill,
              metadata: params.memoryDisabled
                ? { memoryDisabled: true }
                : undefined,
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
      writer: "createTextMessage",
      threadId: params.threadId,
      messageId: params.messageId,
      parentId: params.parentId,
      parentEvidence: params.parentEvidence,
      logger: params.logger,
      writeEvidence: {
        writePhase: params.writePhase,
        priorLandedWrites: params.priorLandedWrites,
        sequencePresent: params.sequenceId !== null,
      },
    },
    insertTextRow,
  );

  if (!insertError) {
    params.logger.debug("Created text message", {
      messageId: params.messageId,
      threadId: params.threadId,
      sequenceId: params.sequenceId,
      userId: params.userId ?? "public",
    });

    return success();
  }
  const parsed =
    insertError === PARENT_GONE
      ? new Error("Parent deleted during the write")
      : insertError;
  // Postgres driver errors carry code/constraint/detail on the raw
  // cause - surface them explicitly instead of only the flattened
  // message, so a NOT NULL vs FK vs unique violation is unambiguous.
  const pgCause = pgErrorDetailsSchema.safeParse(parsed.cause).data;
  params.logger.error("Failed to insert chat message", {
    error: parsed.message,
    errorStack: parsed.stack,
    pgCode: pgCause?.code,
    pgDetail: pgCause?.detail,
    pgConstraint: pgCause?.constraint_name ?? pgCause?.constraint,
    messageId: params.messageId,
    threadId: params.threadId,
    parentId: params.parentId,
    skill: params.skill,
    model: params.model,
  });
  const { t } = scopedTranslation.scopedT(params.locale);
  return fail({
    message: t("post.errors.createFailed.title"),
    errorType: ErrorResponseTypes.DATABASE_ERROR,
  });
}

export async function updateMessageContent(params: {
  messageId: string;
  content: string;
  logger: EndpointLogger;
}): Promise<void> {
  await db
    .update(chatMessages)
    .set({ content: params.content.trim() || null }) // Save null if content is empty/whitespace
    .where(eq(chatMessages.id, params.messageId));

  params.logger.debug("Updated message content", {
    messageId: params.messageId,
    contentLength: params.content.length,
  });
}
