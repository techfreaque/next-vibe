/** The error card of a turn. */

import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { postgresSafeText } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  chatMessages,
  chatThreads,
  type MessageMetadata,
} from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import { creditRefusalAuthor, isCreditRefusalMessage } from "../credit-refusal";

export async function createErrorMessage(params: {
  messageId: string;
  threadId: string;
  content: string;
  parentId: string | null;
  user: JwtPayloadType;
  errorType: string;
  errorDetails?: Record<string, string | number | boolean | null>;
  streamError?: MessageMetadata["streamError"];
  turnStepLimit?: number;
  turnCreditLimit?: MessageMetadata["turnCreditLimit"];
  sequenceId?: string | null;
  logger: EndpointLogger;
  ownerRunId?: string;
}): Promise<boolean> {
  const metadata: MessageMetadata & {
    errorType: string;
    errorDetails?: Record<string, string | number | boolean | null>;
  } = {
    errorType: params.errorType,
  };

  if (params.errorDetails) {
    metadata.errorDetails = params.errorDetails;
  }
  if (params.streamError) {
    metadata.streamError = params.streamError;
  }
  if (params.turnStepLimit !== undefined) {
    metadata.turnStepLimit = params.turnStepLimit;
  }
  if (params.turnCreditLimit !== undefined) {
    metadata.turnCreditLimit = params.turnCreditLimit;
  }

  const safeContent = postgresSafeText(params.content);

  const created = await repeatDatabaseCall(
    "error message",
    () =>
      db.transaction(async (tx) => {
        // Lock the thread so concurrent deletion either wins before the insert
        // or waits for it to commit instead of hitting a thread_id FK error.
        const [threadExists] = await tx
          .select({ id: chatThreads.id, runId: chatThreads.streamingRunId })
          .from(chatThreads)
          .where(eq(chatThreads.id, params.threadId))
          .for(params.ownerRunId === undefined ? "key share" : "no key update");
        if (!threadExists) {
          params.logger.warn(
            "createErrorMessage: thread does not exist, dropping ERROR message",
            {
              threadId: params.threadId,
              messageId: params.messageId,
              parentId: params.parentId,
              errorType: params.errorType,
            },
          );
          return false;
        }

        if (
          params.ownerRunId !== undefined &&
          threadExists.runId !== params.ownerRunId
        ) {
          return false;
        }

        // Verify parent exists: an error bubble emitted during stream failure or
        // cancellation can point at an assistant placeholder that never flushed.
        // Fall back to the thread's last committed message so the chain stays
        // connected without violating chat_messages_parent_id_chat_messages_id_fk.
        // The key-share lock holds a found parent until this insert commits, so
        // a concurrent message delete cannot void it in between (the parent FK
        // race the tool and user writes retry on).
        let resolvedParentId = params.parentId;
        if (resolvedParentId) {
          const [parent] = await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, resolvedParentId),
                eq(chatMessages.threadId, params.threadId),
              ),
            )
            .limit(1)
            .for("key share");
          if (!parent) {
            const [lastCommitted] = await tx
              .select({ id: chatMessages.id })
              .from(chatMessages)
              .where(eq(chatMessages.threadId, params.threadId))
              .orderBy(desc(chatMessages.createdAt))
              .limit(1);
            params.logger.warn(
              "createErrorMessage: parent not found, using last committed message",
              {
                requestedParentId: resolvedParentId,
                resolvedParentId: lastCommitted?.id ?? null,
                messageId: params.messageId,
                threadId: params.threadId,
                errorType: params.errorType,
              },
            );
            resolvedParentId = lastCommitted?.id ?? null;
          }
        }

        await tx
          .insert(chatMessages)
          .values({
            id: params.messageId,
            threadId: params.threadId,
            role: ChatMessageRole.ERROR,
            content: safeContent,
            parentId: resolvedParentId,
            authorId: isCreditRefusalMessage({
              role: ChatMessageRole.ERROR,
              metadata,
              errorType: params.errorType,
              errorCode: null,
              content: safeContent,
            })
              ? creditRefusalAuthor(params.user)
              : (params.user.id ?? null),
            isAI: false,
            sequenceId: params.sequenceId ?? null,
            // The column is what reloads read (message.errorType); metadata alone
            // turned a reloaded "stopped" indicator into a generic error bubble.
            errorType: params.errorType,
            metadata,
          })
          .onConflictDoNothing({ target: chatMessages.id });
        return true;
      }),
    params.logger,
    { messageId: params.messageId },
  );

  if (!created) {
    return false;
  }

  params.logger.info("Created ERROR message", {
    messageId: params.messageId,
    threadId: params.threadId,
    errorType: params.errorType,
    userId: params.user.id ?? "public",
  });
  return true;
}
