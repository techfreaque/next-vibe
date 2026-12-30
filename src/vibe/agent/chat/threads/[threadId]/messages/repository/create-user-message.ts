/** The message a person sent, written by a running turn. */

import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type ChatMessage, chatMessages, chatThreads } from "../../../../db";
import type { ChatMessageRoleDB } from "../../../../enum";
import { bubbleFolderActivity } from "../../../../folders/bubble-folder-activity";
import {
  describeParentMiss,
  insertUnderHeldParent,
  PARENT_GONE,
} from "./missing-parent";

export async function createUserMessage(params: {
  messageId: string;
  threadId: string;
  rootFolderId: DefaultFolderId;
  role: (typeof ChatMessageRoleDB)[number];
  content: string;
  parentId: string | null;
  userId: string | undefined;
  user: JwtPayloadType;
  authorName: string | null;
  logger: EndpointLogger;
  attachments?: Array<{
    id: string;
    url: string;
    filename: string;
    mimeType: string;
    size: number;
  }>;
  /** Extra metadata to merge into the message (e.g. isQueued, queuedSettings) */
  extraMetadata?: Partial<NonNullable<ChatMessage["metadata"]>>;
  /**
   * Fixture chain of the calling stream — required to embed the message AT
   * WRITE TIME (the row lands with its search vector). Optional so non-stream
   * callers (rare) can skip embedding; those messages simply carry no vector.
   */
  toolExecutionContext: ToolExecutionContext | undefined;
  reportPromptStage?: (stage: string, elapsedMs: number) => void;
}): Promise<{
  resolvedParentId: string | null;
  /**
   * true = the row exists after this call (inserted here, or already
   * inserted by the queue processor); false = nothing was written
   * (incognito, or the thread row was gone).
   */
  landed: boolean;
  author?: Pick<ChatMessage, "authorId" | "authorName">;
  /**
   * In-flight embed of the just-written user message (fired, not awaited). The
   * caller awaits it only where the vector is needed (cortex search). Resolved
   * (no-op) for incognito / no-toolExecutionContext writes.
   */
  embedPromise: Promise<void>;
}> {
  // Incognito threads live in client storage only — no DB row exists or should be created.
  if (params.rootFolderId === DefaultFolderId.INCOGNITO) {
    params.logger.debug(
      "createUserMessage skipped: incognito folder (expected - no DB persistence for incognito)",
    );
    return {
      resolvedParentId: params.parentId,
      landed: false,
      embedPromise: Promise.resolve(),
    };
  }

  // Byte-free by contract: pick the stored fields so an in-memory attachment
  // carrying base64 (`data`) can never be persisted into metadata.
  const metadata = {
    ...(params.attachments && params.attachments.length > 0
      ? {
          attachments: params.attachments.map((attachment) => ({
            id: attachment.id,
            url: attachment.url,
            filename: attachment.filename,
            mimeType: attachment.mimeType,
            size: attachment.size,
          })),
        }
      : {}),
    ...(params.toolExecutionContext?.memoryDisabled && {
      memoryDisabled: true,
    }),
    ...(params.toolExecutionContext?.headless && { isRunOrder: true }),
    ...params.extraMetadata,
  };
  const hasMetadata = Object.keys(metadata).length > 0;

  // Verify thread exists before attempting any insert - queued messages can arrive
  // after a thread is deleted, causing an FK violation that surfaces as a 500.
  const readParent = async (parentId: string): Promise<boolean> => {
    const [parent] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, parentId),
          eq(chatMessages.threadId, params.threadId),
        ),
      )
      .limit(1);
    return parent !== undefined;
  };
  const [[threadExists], parentStored] = await Promise.all([
    db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.id, params.threadId))
      .limit(1),
    params.parentId ? readParent(params.parentId) : false,
  ]);

  if (!threadExists) {
    params.logger.warn(
      "createUserMessage: thread does not exist, dropping message",
      {
        threadId: params.threadId,
        messageId: params.messageId,
        rootFolderId: params.rootFolderId,
        isQueued: params.extraMetadata?.isQueued ?? false,
      },
    );
    return {
      resolvedParentId: params.parentId,
      landed: false,
      embedPromise: Promise.resolve(),
    };
  }

  // Verify parent exists - the client may reference an optimistic message that was never
  // committed (e.g. stream interrupted mid-flight). Fall back to the actual last committed
  // message in the thread so the conversation stays connected.
  const resolveParent = async (
    requestedParentId: string | null,
    stored?: boolean,
  ): Promise<string | null> => {
    if (!requestedParentId) {
      return null;
    }
    if (stored ?? (await readParent(requestedParentId))) {
      return requestedParentId;
    }
    // Parent wasn't committed - find the actual last message in this thread
    const [lastCommitted] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, params.threadId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(1);
    params.logger.warn(
      "createUserMessage: parent not committed (interrupted stream?), using last committed message",
      {
        ...(await describeParentMiss(params.threadId, requestedParentId)),
        userMessageWrite: metadata.isQueued ? "queued-send" : "direct-send",
        requestedParentId,
        resolvedParentId: lastCommitted?.id ?? null,
        messageId: params.messageId,
        threadId: params.threadId,
      },
    );
    return lastCommitted?.id ?? null;
  };

  const insertUserRow = (
    parentId: string | null,
  ): Promise<
    | {
        value:
          | Pick<ChatMessage, "authorId" | "authorName" | "parentId">
          | undefined;
      }
    | typeof PARENT_GONE
  > =>
    insertUnderHeldParent(
      params.threadId,
      parentId,
      params.logger,
      async (tx) => {
        const [row] = await tx
          .insert(chatMessages)
          .values({
            id: params.messageId,
            threadId: params.threadId,
            role: params.role,
            content: params.content,
            parentId,
            authorId: params.userId ?? null,
            authorName: params.authorName ?? null,
            isAI: false,
            metadata: hasMetadata ? metadata : undefined,
          })
          // Queue processor already inserted + updated this message before calling
          // createAiStream — skip the duplicate rather than failing the stream.
          .onConflictDoNothing()
          .returning({
            authorId: chatMessages.authorId,
            authorName: chatMessages.authorName,
            parentId: chatMessages.parentId,
          });
        return row;
      },
    );

  let resolvedParentId = await resolveParent(params.parentId, parentStored);
  let insertResult = await insertUserRow(resolvedParentId);
  // The parent passed the check and was deleted before the insert could
  // hold it (prod 12-18 09:35:24 HTlhYBDMWhrjujnK: the run died on the
  // parent FK before its first step). Resolve again, now a classified miss.
  if (insertResult === PARENT_GONE) {
    resolvedParentId = await resolveParent(resolvedParentId);
    insertResult = await insertUserRow(resolvedParentId);
  }
  if (insertResult === PARENT_GONE) {
    // The fallback parent was deleted too: keep the message as a root
    // rather than losing it (a second delete within milliseconds).
    resolvedParentId = null;
    insertResult = await insertUserRow(null);
  }
  const insertedMessage =
    insertResult === PARENT_GONE ? undefined : insertResult.value;
  const now = new Date();
  if (!insertedMessage && !metadata.isQueued) {
    // A second copy of this send queued the row while this run was being
    // set up. This run answers it, so it no longer waits.
    await db
      .update(chatMessages)
      .set({
        metadata: sql`(${chatMessages.metadata} - 'isQueued' - 'queuedSettings') || ${JSON.stringify(metadata.memoryDisabled ? { memoryDisabled: true } : {})}::jsonb`,
      })
      .where(
        and(
          eq(chatMessages.id, params.messageId),
          eq(chatMessages.threadId, params.threadId),
          sql`(${chatMessages.metadata}->>'isQueued' = 'true' OR ${chatMessages.metadata} ? 'startingRunId')`,
        ),
      );
  }

  // A resumed queue item can belong to a different participant than the
  // stream runner. Its existing row is authoritative.
  const stored =
    insertedMessage ??
    (
      await db
        .select({
          authorId: chatMessages.authorId,
          authorName: chatMessages.authorName,
          parentId: chatMessages.parentId,
        })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, params.messageId),
            eq(chatMessages.threadId, params.threadId),
          ),
        )
        .limit(1)
    )[0];

  // Embed the message content — FIRED here (as soon as the row exists) but NOT
  // awaited: the message write must not wait on a network embedding. The
  // caller holds the returned `embedPromise` and awaits it only where the
  // vector is needed (the cortex search in the system prompt), overlapping the
  // embed with all the setup work in between. Best-effort + non-fatal.
  const toolExecutionContext = params.toolExecutionContext;
  const embedPromise: Promise<void> = toolExecutionContext
    ? (async (): Promise<void> => {
        let stage = "import";
        let stageStartedAt = performance.now();
        const reportStage = (): void => {
          params.reportPromptStage?.(
            `cortex:user-message-embed:${stage}`,
            performance.now() - stageStartedAt,
          );
        };
        try {
          const { embedMessageContent } =
            await import("../../../../../cortex/embeddings/message-embed");
          reportStage();
          stage = "generate";
          stageStartedAt = performance.now();
          const fields = await embedMessageContent(
            { role: params.role, content: params.content, metadata: null },
            toolExecutionContext,
          );
          if (fields) {
            reportStage();
            stage = "persist";
            stageStartedAt = performance.now();
            await db
              .update(chatMessages)
              .set(fields)
              .where(eq(chatMessages.id, params.messageId));
          }
        } catch (embedErr) {
          params.logger.warn("createUserMessage: embed failed (non-fatal)", {
            messageId: params.messageId,
            error:
              embedErr instanceof Error ? embedErr.message : String(embedErr),
          });
        } finally {
          reportStage();
        }
      })()
    : Promise.resolve();

  // Update thread's updatedAt and bubble activity to parent folder
  const [updatedThread] = await db
    .update(chatThreads)
    .set({ updatedAt: now })
    .where(eq(chatThreads.id, params.threadId))
    .returning({ folderId: chatThreads.folderId });

  if (updatedThread?.folderId) {
    await bubbleFolderActivity(
      updatedThread.folderId,
      now,
      params.logger,
      params.user,
    );
  }

  params.logger.debug("Created user message", {
    messageId: params.messageId,
    threadId: params.threadId,
    userId: params.userId ?? "public",
    authorName: params.authorName,
    attachmentCount: params.attachments?.length ?? 0,
  });
  // The parent the row ACTUALLY got — callers must emit THIS, not the
  // requested one, or mirrors rebuild a different chain (and materialize a
  // phantom stub for a never-committed parent id).
  return {
    resolvedParentId: stored ? stored.parentId : resolvedParentId,
    landed: !!stored,
    embedPromise,
    author: stored && {
      authorId: stored.authorId,
      authorName: stored.authorName,
    },
  };
}

/**
 * Re-parent a user message to a new parent (used after compacting inserts itself before the user message).
 */
export async function reparentUserMessage(params: {
  messageId: string;
  /** The stream's thread: the message is only touched inside it. */
  threadId: string;
  newParentId: string;
  logger: EndpointLogger;
}): Promise<void> {
  const now = new Date();
  // Bump the message updatedAt so cross-instance sync re-serves the
  // re-parented row (the threads provider filters/LWW by updatedAt; a
  // parentId-only change would otherwise be invisible to a peer that already
  // mirrored the message).
  const [updated] = await db
    .update(chatMessages)
    .set({ parentId: params.newParentId, updatedAt: now })
    .where(
      and(
        eq(chatMessages.id, params.messageId),
        eq(chatMessages.threadId, params.threadId),
      ),
    )
    .returning({ threadId: chatMessages.threadId });

  // Also bump the THREAD updatedAt: the sync provider selects threads to
  // serve by thread.updatedAt, so a message-only change in an
  // already-synced thread would never re-serve without this.
  if (updated?.threadId) {
    await db
      .update(chatThreads)
      .set({ updatedAt: now })
      .where(eq(chatThreads.id, updated.threadId));
  }

  params.logger.debug("Re-parented user message after compacting", {
    messageId: params.messageId,
    newParentId: params.newParentId,
  });
}
