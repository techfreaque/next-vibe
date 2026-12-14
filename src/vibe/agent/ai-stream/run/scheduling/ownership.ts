import { and, eq, isNull, type SQL, type SQLWrapper } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";

/** Match only a locally hosted, top-level background thread of this owner. */
export function ownedBackgroundThread(
  threadId: string | SQLWrapper,
  ownerId: string | SQLWrapper,
): SQL | undefined {
  return and(
    eq(chatThreads.id, threadId),
    eq(chatThreads.userId, ownerId),
    eq(chatThreads.rootFolderId, DefaultFolderId.BACKGROUND),
    eq(chatThreads.archived, false),
    isNull(chatThreads.parentThreadId),
    isNull(chatThreads.originInstanceId),
    isNull(chatThreads.loopInstanceId),
  );
}
