/** What every relayed message event needs: the owner check, the version and the local echo. */

import "server-only";

import { eq, inArray, type SQL, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../../../../db";
import type { MessagesWsEmit } from "../../emitter";

/**
 * Sentinel createdAt for a mirror STUB row (a message materialized by a relayed
 * content-delta / content-done / tool-result before its authoritative
 * message-created arrived). Epoch guarantees the stub always LOSES the createdAt
 * race: the real message-created carries the origin createdAt and heals it
 * forward on conflict, and an unbackfilled stub never looks newer than a
 * real-timed sibling — so a parent relayed later than its child can't invert the
 * chain (assertParentTimeOrder).
 */
export const STUB_CREATED_AT = new Date(0);

/**
 * Ownership guard shared by EVERY relayed message applier. The peer fully
 * controls the envelope ids (threadId, message ids, parent ids), so before any
 * write we prove that everything it names belongs to the authenticated user:
 *  - each named thread either does not exist yet (the applier's stub insert
 *    then creates it for `user.id`) or is owned by `user.id`;
 *  - each named message id either does not exist yet or already lives in one
 *    of those threads (or, when no thread id is known, in a thread owned by
 *    `user.id`) — an upsert on a foreign message id would overwrite it.
 * Returns the owning userId when the write may proceed, null (after a warn)
 * when it must be dropped. Own non-mirror threads are allowed: loop-on-remote
 * relays stream events back into the caller's own (origin) thread.
 */
export async function guardRemoteMessageWrite(params: {
  user: JwtPayloadType;
  logger: EndpointLogger;
  event: string;
  threadIds: ReadonlyArray<WidgetData>;
  messageIds: ReadonlyArray<string | null | undefined>;
}): Promise<string | null> {
  const { user, logger, event } = params;
  const userId = user.isPublic ? null : user.id;
  if (!userId) {
    logger.warn("[MessagesRemote] relayed event without user — dropped", {
      event,
    });
    return null;
  }
  const threadIds = [
    ...new Set(
      params.threadIds.filter(
        (t): t is string => typeof t === "string" && t.length > 0,
      ),
    ),
  ];
  const messageIds = [
    ...new Set(
      params.messageIds.filter(
        (m): m is string => typeof m === "string" && m.length > 0,
      ),
    ),
  ];
  try {
    if (threadIds.length > 0) {
      const threadRows = await db
        .select({ id: chatThreads.id, userId: chatThreads.userId })
        .from(chatThreads)
        .where(inArray(chatThreads.id, threadIds));
      const foreignThread = threadRows.find((r) => r.userId !== userId);
      if (foreignThread) {
        logger.warn(
          "[MessagesRemote] relayed event targets a thread not owned by the user — dropped",
          { event, userId, threadId: foreignThread.id },
        );
        return null;
      }
    }
    if (messageIds.length === 0) {
      return userId;
    }
    const messageRows = await db
      .select({ id: chatMessages.id, threadId: chatMessages.threadId })
      .from(chatMessages)
      .where(inArray(chatMessages.id, messageIds));
    if (messageRows.length === 0) {
      return userId;
    }
    if (threadIds.length > 0) {
      const foreignMessage = messageRows.find(
        (r) => !threadIds.includes(r.threadId),
      );
      if (foreignMessage) {
        logger.warn(
          "[MessagesRemote] relayed event names a message from another thread — dropped",
          { event, userId, messageId: foreignMessage.id },
        );
        return null;
      }
      return userId;
    }
    // No thread id on the wire: every existing message must sit in a thread
    // owned by the user.
    const ownerRows = await db
      .select({ id: chatThreads.id, userId: chatThreads.userId })
      .from(chatThreads)
      .where(
        inArray(
          chatThreads.id,
          messageRows.map((r) => r.threadId),
        ),
      );
    const foreignOwner = ownerRows.find((r) => r.userId !== userId);
    if (foreignOwner) {
      logger.warn(
        "[MessagesRemote] relayed event names a message not owned by the user — dropped",
        { event, userId, threadId: foreignOwner.id },
      );
      return null;
    }
    return userId;
  } catch (err) {
    logger.warn("[MessagesRemote] ownership check failed — dropped", {
      event,
      userId,
      error: parseError(err).message,
    });
    return null;
  }
}

/**
 * The version of a stored message after a relayed event wrote to it. In our own
 * thread that runs its loop here we are the writer, so the message is newer than
 * every copy already handed out; without that a peer's half-written copy comes
 * back as current. In a copy of someone else's thread the owner's time stays.
 */
export function versionAfterRelayedWrite(
  threadId: string,
  ownersTime: Date | null = null,
): SQL {
  const now = new Date().toISOString();
  return sql`CASE
    WHEN EXISTS (
      SELECT 1 FROM ${chatThreads}
      WHERE ${chatThreads.id} = ${threadId}
        AND ${chatThreads.originInstanceId} IS NULL
        AND ${chatThreads.loopInstanceId} IS NULL
    )
    THEN GREATEST(${chatMessages.updatedAt} + interval '1 millisecond', ${now}::timestamp)
    ELSE ${ownersTime ? sql`${ownersTime.toISOString()}::timestamp` : chatMessages.updatedAt}
  END`;
}

export function logWriteFailure(
  logger: EndpointLogger,
  operation: string,
  error: Error,
): void {
  logger.error(
    "[MessagesRemote] Mirror database write failed",
    writeFailureEvidence(operation, error),
  );
}

export function writeFailureEvidence(
  operation: string,
  error: Error,
): { operation: string; errorCode: string } {
  const errorCode =
    error instanceof Error
      ? databaseFailureDiagnostics(error).databaseCode
      : undefined;
  return { operation, errorCode: errorCode ?? "UNKNOWN" };
}

/**
 * While a run of this instance holds the thread, that run alone changes its
 * state and says when it is finished. An event of a peer tells how the peer's
 * part ended, or how an answer ended that was replaced here meanwhile.
 */
export async function heldByOwnRun(threadId: string): Promise<boolean> {
  const [thread] = await db
    .select({ runId: chatThreads.streamingRunId })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  return Boolean(thread?.runId);
}

/**
 * Local re-emit channel for a relayed event. The messages channel is keyed
 * by threadId + rootFolderId, so the re-emit must bind the mirror thread's
 * ACTUAL root — a `requestData: {}` binding builds a different channel
 * string and subscribed viewers (who key on rootFolderId) never match the
 * envelope. fanOut:false — a re-emit must never relay back (echo loop).
 */
export async function mirrorEmitter(
  threadId: string,
  logger: EndpointLogger,
  user: JwtPayloadType,
): Promise<MessagesWsEmit> {
  const [thread] = await db
    .select({ rootFolderId: chatThreads.rootFolderId })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  const { createMessagesEmitter } = await import("../../emitter");
  return createMessagesEmitter(
    logger,
    user,
    {
      threadId,
      rootFolderId: thread?.rootFolderId ?? DefaultFolderId.REMOTE,
    },
    { fanOut: false },
  );
}
