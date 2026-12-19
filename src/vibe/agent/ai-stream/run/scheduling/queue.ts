import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  chatMessages,
  chatThreads,
  type MessageMetadata,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";

/**
 * Persist the loser of a main-thread admission while holding the thread lock.
 * The owner either sees this row on finalization, or has already settled and
 * the caller must retry admission. Client retries never requeue an old message.
 */
export async function persistBackgroundQueuedMessage(params: {
  threadId: string;
  messageId: string;
  authorId: string | null;
  authorName: string | null;
  content: string;
  parentId: string | null;
  metadata: MessageMetadata;
  fromQueue?: boolean;
  expectedNativeClaim?: { ownerKey: string; runId: string };
}): Promise<
  | {
      status: "retry" | "existing" | "conflict";
    }
  | {
      status: "queued";
      parentId: string | null;
      state: ThreadStreamingState;
    }
> {
  return await db.transaction(async (tx) => {
    const [thread] = await tx
      .select({
        state: chatThreads.streamingState,
        ownerKey: chatThreads.userId,
        runId: chatThreads.streamingRunId,
        loopInstanceId: chatThreads.loopInstanceId,
        originInstanceId: chatThreads.originInstanceId,
      })
      .from(chatThreads)
      .where(eq(chatThreads.id, params.threadId))
      .for("no key update");
    if (!thread) {
      return { status: "conflict" };
    }
    if (thread.state === ThreadStreamingState.IDLE) {
      return { status: "retry" };
    }
    if (
      params.expectedNativeClaim &&
      (thread.state !== ThreadStreamingState.STREAMING ||
        thread.ownerKey !== params.expectedNativeClaim.ownerKey ||
        thread.runId !== params.expectedNativeClaim.runId ||
        thread.loopInstanceId !== null ||
        thread.originInstanceId !== null)
    ) {
      return { status: "retry" };
    }

    const [existing] = await tx
      .select({
        threadId: chatMessages.threadId,
        role: chatMessages.role,
        parentId: chatMessages.parentId,
        metadata: chatMessages.metadata,
      })
      .from(chatMessages)
      .where(eq(chatMessages.id, params.messageId));
    if (existing) {
      if (
        existing.threadId !== params.threadId ||
        existing.role !== ChatMessageRole.USER
      ) {
        return { status: "conflict" };
      }
      if (!params.fromQueue || existing.metadata?.isQueued) {
        return { status: "existing" };
      }
      await tx
        .update(chatMessages)
        .set({
          metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(params.metadata)}::jsonb`,
          updatedAt: new Date(),
        })
        .where(eq(chatMessages.id, params.messageId));
      return {
        status: "queued",
        parentId: existing.parentId,
        state: thread.state,
      };
    }

    const [parent] = params.parentId
      ? await tx
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.id, params.parentId),
              eq(chatMessages.threadId, params.threadId),
            ),
          )
      : [];
    const [inserted] = await tx
      .insert(chatMessages)
      .values({
        id: params.messageId,
        threadId: params.threadId,
        authorId: params.authorId,
        authorName: params.authorName,
        content: params.content,
        role: ChatMessageRole.USER,
        isAI: false,
        parentId: parent?.id ?? null,
        metadata: params.metadata,
      })
      .onConflictDoNothing()
      .returning({ parentId: chatMessages.parentId });
    if (!inserted) {
      // Another thread won the globally unique message ID between the read
      // and insert. This thread's row lock serializes same-thread writers.
      return { status: "conflict" };
    }
    return {
      status: "queued",
      parentId: inserted.parentId,
      state: thread.state,
    };
  });
}
