/** A message whose parent is gone: where it goes instead, and why the parent is missing. */

import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../../../db";

export const pgErrorDetailsSchema = z.object({
  code: z.string().optional().catch(undefined),
  detail: z.string().optional().catch(undefined),
  constraint: z.string().optional().catch(undefined),
  constraint_name: z.string().optional().catch(undefined),
});

/**
 * What the AI run knows about the parent it asked for (db-writer
 * parentWriteEvidence). Turns a "parent not found" row into an explanation:
 * which writer produced the id, whether that write landed, the step and the
 * provider attempt of the write that missed it, and the run's own chain above
 * that parent (used to re-attach on the same branch).
 */
export interface ParentWriteEvidence {
  /** "turn-parent" = the message the run started from; null = an id this
   *  run never wrote (a stale or foreign id). */
  parentWrittenThisRun:
    | "turn-parent"
    | "assistant"
    | "placeholder"
    | "tool"
    | "compaction"
    | "queued-user"
    | "deferred-tool"
    | null;
  /** true = this run confirmed the parent write; false = the write failed;
   *  null = this run did not observe a write for that ID. */
  parentLandedThisRun: boolean | null;
  /** The run's own chain above the parent, nearest first. */
  runAncestorIds: string[];
  /** 0-based step of the run that made the write. */
  stepIndex: number;
  /** 1-based provider attempt of that step (a retry replaces an attempt). */
  providerAttempt: number;
}

/**
 * Parent for a row whose requested parent is gone. A parent this run wrote
 * and that vanished was deleted mid-run (only a delete removes a landed row;
 * the delete re-parents existing children onto the deleted row's parent).
 * The new row follows the same rule: the nearest still-existing ancestor of
 * this run's chain. Only without one does it fall back to the thread's last
 * committed message, which may sit on another branch.
 */
async function resolveMissingParent(
  threadId: string,
  lastCommittedId: string | null,
  evidence: ParentWriteEvidence | undefined,
): Promise<{
  parentId: string | null;
  fallback: "run-ancestor" | "last-committed";
}> {
  const ancestors = evidence?.runAncestorIds ?? [];
  if (ancestors.length > 0) {
    const rows = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, threadId),
          inArray(chatMessages.id, ancestors),
        ),
      );
    const existing = new Set(rows.map((row) => row.id));
    const nearest = ancestors.find((id) => existing.has(id));
    if (nearest) {
      return { parentId: nearest, fallback: "run-ancestor" };
    }
  }
  return { parentId: lastCommittedId, fallback: "last-committed" };
}

/** The parent row was deleted before a write that names it could land. */
export const PARENT_GONE = "parent-gone";

/**
 * Insert a message row while holding its parent. The key-share lock keeps a
 * concurrent message delete waiting until this insert commits, so the parent
 * FK cannot fail mid-write; a parent already gone returns PARENT_GONE without
 * any SQL error (prod 12-18 09:35/09:36: a user delete landed between the
 * writer's parent check and its insert, the run lost its user/tool row, and
 * prod-postgres logged the FK violation as JAcvBL8vtE_1-xS6).
 */
export async function insertUnderHeldParent<T>(
  threadId: string,
  parentId: string | null,
  logger: EndpointLogger,
  /** Idempotent by message id: a lost connection runs it again. */
  insert: (tx: DbTransaction) => Promise<T>,
): Promise<{ value: T } | typeof PARENT_GONE> {
  return repeatDatabaseCall(
    "message insert",
    () =>
      db.transaction(async (tx) => {
        if (parentId) {
          const [parent] = await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, parentId),
                eq(chatMessages.threadId, threadId),
              ),
            )
            .limit(1)
            .for("key share");
          if (!parent) {
            return PARENT_GONE;
          }
        }
        return { value: await insert(tx) };
      }),
    logger,
  );
}

/** A parent this run wrote, saw land, and now cannot find was deleted. */
function parentDeletedMidRun(
  evidence: ParentWriteEvidence | undefined,
  parentLookup: string,
): boolean {
  return (
    parentLookup === "missing" &&
    evidence !== undefined &&
    evidence.parentLandedThisRun === true
  );
}

/**
 * Evidence for a "parent not found" fallback - the warning alone (requested vs
 * resolved id) never said WHY the parent was missing. Rare path only.
 *  - parentInOtherThread: the id exists but belongs to another thread (a
 *    routing bug - linking across threads would corrupt both chains).
 *  - threadMessageCount 0: nothing of this thread was ever committed (the
 *    user message / placeholder write itself failed or was skipped).
 *  - lastCommitted*: what the message is re-parented onto.
 */
export async function describeParentMiss(
  threadId: string,
  requestedParentId: string,
): Promise<{
  parentLookup:
    | "committed-after-first-read"
    | "belongs-to-other-thread"
    | "missing";
  parentInOtherThread: string | null;
  threadMessageCount: number;
  threadRootFolderId: string | null;
  threadStreamingState: string | null;
  threadCreatedAt: string | null;
  streamFailureEvidence: {
    threadUpdatedAt: string | null;
    threadRunActive: boolean;
  };
  lastCommittedId: string | null;
  lastCommittedRole: string | null;
  lastCommittedAt: string | null;
}> {
  const [[elsewhere], [countRow], [thread], [lastCommitted]] =
    await Promise.all([
      db
        .select({ threadId: chatMessages.threadId })
        .from(chatMessages)
        .where(eq(chatMessages.id, requestedParentId))
        .limit(1),
      db
        .select({ n: sql<number>`count(*)::int` })
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadId)),
      db
        .select({
          rootFolderId: chatThreads.rootFolderId,
          streamingState: chatThreads.streamingState,
          createdAt: chatThreads.createdAt,
          updatedAt: chatThreads.updatedAt,
          streamingRunId: chatThreads.streamingRunId,
        })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .limit(1),
      db
        .select({
          id: chatMessages.id,
          role: chatMessages.role,
          createdAt: chatMessages.createdAt,
        })
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadId))
        .orderBy(desc(chatMessages.createdAt))
        .limit(1),
    ]);
  return {
    parentLookup: !elsewhere
      ? "missing"
      : elsewhere.threadId === threadId
        ? "committed-after-first-read"
        : "belongs-to-other-thread",
    parentInOtherThread:
      elsewhere?.threadId === threadId ? null : (elsewhere?.threadId ?? null),
    threadMessageCount: countRow?.n ?? 0,
    threadRootFolderId: thread?.rootFolderId ?? null,
    threadStreamingState: thread?.streamingState ?? null,
    threadCreatedAt: thread?.createdAt.toISOString() ?? null,
    streamFailureEvidence: {
      threadUpdatedAt: thread?.updatedAt.toISOString() ?? null,
      threadRunActive: Boolean(thread?.streamingRunId),
    },
    lastCommittedId: lastCommitted?.id ?? null,
    lastCommittedRole: lastCommitted?.role ?? null,
    lastCommittedAt: lastCommitted?.createdAt.toISOString() ?? null,
  };
}

/** Where a row whose parent is gone goes, and why the parent is gone. */
async function replaceMissingParent(
  params: ParentedWrite,
  requestedParentId: string,
): Promise<string | null> {
  const miss = await describeParentMiss(params.threadId, requestedParentId);
  const committed = miss.parentLookup === "committed-after-first-read";
  const fallback = committed
    ? { parentId: requestedParentId, fallback: "requested" as const }
    : await resolveMissingParent(
        params.threadId,
        miss.lastCommittedId,
        params.parentEvidence,
      );
  const missMeta = {
    ...miss,
    ...params.evidence,
    streamFailureEvidence: {
      ...miss.streamFailureEvidence,
      ...params.writeEvidence,
    },
    parentEvidence: params.parentEvidence ? { ...params.parentEvidence } : null,
    fallback: fallback.fallback,
    requestedParentId,
    resolvedParentId: fallback.parentId,
    messageId: params.messageId,
    threadId: params.threadId,
  };
  if (parentDeletedMidRun(params.parentEvidence, miss.parentLookup)) {
    params.logger.info(OperationalOutcome.CHAT_RUN_PARENT_DELETED, missMeta);
  } else {
    params.logger.warn(
      committed
        ? `${params.writer}: parent committed during the write`
        : `${params.writer}: parent not found, using last committed message`,
      missMeta,
    );
  }
  return fallback.parentId;
}

interface ParentedWrite {
  writer: "createTextMessage" | "createToolMessage" | "createErrorMessage";
  threadId: string;
  messageId: string;
  parentId: string | null;
  /** What the run knows about parentId. */
  parentEvidence: ParentWriteEvidence | undefined;
  logger: EndpointLogger;
  evidence?: Record<string, LoggerMetadata>;
  writeEvidence?: Record<string, LoggerMetadata>;
}

/**
 * Lands a row a run writes. `write` holds its parent and reports PARENT_GONE;
 * the row then goes to the nearest surviving place, and to the root of the
 * thread rather than getting lost.
 */
export async function writeUnderParent<T>(
  params: ParentedWrite,
  write: (parentId: string | null) => Promise<T | typeof PARENT_GONE>,
): Promise<T | typeof PARENT_GONE> {
  let parentId = params.parentId;
  let result = await write(parentId);
  for (let miss = 0; result === PARENT_GONE && parentId && miss < 2; miss++) {
    parentId = await replaceMissingParent(params, parentId);
    result = await write(parentId);
  }
  return result === PARENT_GONE ? write(null) : result;
}
