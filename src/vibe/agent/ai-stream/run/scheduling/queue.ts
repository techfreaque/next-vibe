import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  chatMessages,
  chatThreads,
  type MessageMetadata,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";

/**
 * Store a send that waits, once per message ID. Its caller then calls
 * processNextQueuedMessage, which starts it when no run holds the thread.
 * A send for a native run is refused when that run no longer holds the claim
 * it was routed by.
 */
export async function persistBackgroundQueuedMessage(params: {
  threadId: string;
  messageId: string;
  authorId: string | null;
  authorName: string | null;
  content: string;
  parentId: string | null;
  metadata: MessageMetadata;
  expectedNativeClaim?: { ownerKey: string; runId: string };
}): Promise<
  | {
      status: "claim-lost" | "existing" | "conflict";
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
    if (
      params.expectedNativeClaim &&
      (thread.state !== ThreadStreamingState.STREAMING ||
        thread.ownerKey !== params.expectedNativeClaim.ownerKey ||
        thread.runId !== params.expectedNativeClaim.runId ||
        thread.loopInstanceId !== null ||
        thread.originInstanceId !== null)
    ) {
      return { status: "claim-lost" };
    }

    const [existing] = await tx
      .select({
        threadId: chatMessages.threadId,
        role: chatMessages.role,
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
      return { status: "existing" };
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
