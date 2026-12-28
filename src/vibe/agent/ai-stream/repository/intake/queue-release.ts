import "server-only";

import { and, eq, lte, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { chatMessages, type MessageMetadata } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";

type QueueWriter = Pick<typeof db, "update">;

export type ReleaseReason = "turn-ended" | "replied-under" | "stopped";

export async function releaseQueuedRows(
  writer: QueueWriter,
  threadId: string,
  reason: ReleaseReason,
  now: Date,
  /** The Stop: what the person wrote after it goes on waiting. */
  stoppedAt?: Date | null,
  /** Only this message. */
  messageId?: string,
): Promise<
  Array<{
    id: string;
    parentId: string | null;
    content: string | null;
    metadata: MessageMetadata | null;
    authorId: string | null;
    authorName: string | null;
    createdAt: Date;
  }>
> {
  return writer
    .update(chatMessages)
    .set({
      metadata: sql`(${chatMessages.metadata} - 'isQueued' - 'queuedSettings' - 'startAttempts')`,
      updatedAt: now,
    })
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        messageId ? eq(chatMessages.id, messageId) : undefined,
        eq(chatMessages.role, ChatMessageRole.USER),
        sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
        stoppedAt ? lte(chatMessages.createdAt, stoppedAt) : undefined,
        reason === "replied-under"
          ? // A message queued below this one waits too: it is no reply that
            // moved the conversation on.
            sql`EXISTS (SELECT 1 FROM chat_messages reply WHERE reply.parent_id = ${chatMessages.id}
              AND reply.metadata->>'isQueued' IS DISTINCT FROM 'true')`
          : undefined,
      ),
    )
    .returning({
      id: chatMessages.id,
      parentId: chatMessages.parentId,
      content: chatMessages.content,
      metadata: chatMessages.metadata,
      authorId: chatMessages.authorId,
      authorName: chatMessages.authorName,
      createdAt: chatMessages.createdAt,
    });
}
