import "server-only";

/**
 * The request a file change belongs to: the message of the user it is done
 * for. Everything the assistant and its agents change for one message shares
 * it, also when the work goes on after an approval.
 */
import { and, asc, desc, eq, sql } from "drizzle-orm";
import {
  cortexChangeScope,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";

import { chatMessages } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { type CortexNodeRevision, cortexNodeRevisions } from "../db";

/** Null when no chat asked for the change: it stands alone. */
export async function changeRequest(
  context: ToolExecutionContext,
): Promise<string | null> {
  if (context.cortexUndoId) {
    return context.cortexUndoId;
  }
  const scope = cortexChangeScope(context);
  const run = scope ?? context.cortexLedger;
  const threadId = scope?.threadId ?? context.threadId;
  if (!run || !threadId) {
    return null;
  }
  run.request ??= db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        eq(chatMessages.role, ChatMessageRole.USER),
      ),
    )
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(1)
    // An incognito chat is not stored: its run gets an id of its own.
    .then(([message]) => message?.id ?? crypto.randomUUID());
  return await run.request;
}

/** The request of a stored version. One without a chat stands alone. */
export const requestKey = sql<string>`COALESCE(${cortexNodeRevisions.requestId}, ${cortexNodeRevisions.changeSetId}, ${cortexNodeRevisions.id})`;

/** Everything one request changed, oldest first. */
export async function requestVersions(
  userId: string,
  changeId: string,
): Promise<CortexNodeRevision[]> {
  return await db
    .select()
    .from(cortexNodeRevisions)
    .where(
      and(eq(cortexNodeRevisions.userId, userId), eq(requestKey, changeId)),
    )
    .orderBy(asc(cortexNodeRevisions.createdAt), asc(cortexNodeRevisions.id));
}

/** The last message of this chat that changed files. Null when none did. */
export async function lastRequestOfChat(
  userId: string,
  context: ToolExecutionContext,
): Promise<string | null> {
  const threadId = cortexChangeScope(context)?.threadId ?? context.threadId;
  if (!threadId) {
    return null;
  }
  const [last] = await db
    .select({ id: cortexNodeRevisions.requestId })
    .from(cortexNodeRevisions)
    .innerJoin(chatMessages, eq(chatMessages.id, cortexNodeRevisions.requestId))
    .where(
      and(
        eq(cortexNodeRevisions.userId, userId),
        eq(chatMessages.threadId, threadId),
      ),
    )
    .orderBy(desc(cortexNodeRevisions.createdAt), desc(cortexNodeRevisions.id))
    .limit(1);
  return last?.id ?? null;
}
