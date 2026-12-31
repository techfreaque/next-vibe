/** A message or an error of a thread that runs on another instance. */

import "server-only";

import { and, eq, isNull, ne, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { RemoteEventHandlerProps } from "next-vibe/core/route/handler-realtime";
import { db } from "next-vibe/database";

import { chatMessages, chatThreads } from "../../../../../db";
import {
  ChatMessageRole,
  ThreadStatus,
  ThreadStreamingState,
} from "../../../../../enum";
import { storeReceivedFiles } from "../../../../../storage/received-files";
import {
  isCompletedGeneratedMedia,
  isCompletedMediaToolResult,
} from "../../../../media/items";
import { publishMediaChangeByThread } from "../../../../media/list-invalidation";
import type definitions from "../../definition";
import {
  guardRemoteMessageWrite,
  logWriteFailure,
  mirrorEmitter,
  STUB_CREATED_AT,
  versionAfterRelayedWrite,
  writeFailureEvidence,
} from "./shared";

export async function applyRemoteMessageCreated({
  responseData,
  urlPathParams,
  user,
  logger,
  originInstanceId,
}: RemoteEventHandlerProps<
  typeof definitions.GET,
  "message-created"
>): Promise<void> {
  const raw = responseData.messages?.[0];
  const msgId = raw?.id;
  const msgThreadId = raw?.threadId;
  logger.debug("[MessagesRemote] message-created received", {
    messageId: msgId,
    threadId: msgThreadId,
    role: raw?.role,
    hasParent: !!raw?.parentId,
  });
  if (!msgId || !msgThreadId) {
    return;
  }
  if (!raw.role) {
    // NEVER fabricate a role: a role-less wire message once turned an
    // assistant row into a phantom USER root on the mirror. Drop + trail.
    logger.warn("[MessagesRemote] message-created without role — dropped", {
      messageId: msgId,
      threadId: msgThreadId,
    });
    return;
  }
  // Ownership guard: the thread(s), this message and its parent must all be
  // the caller's (or not exist yet).
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "message-created",
    threadIds: [msgThreadId, urlPathParams.threadId],
    messageIds: [msgId, raw.parentId],
  });
  if (!ownerId) {
    return;
  }
  const role = raw.role;
  const content = raw.content ?? "";
  const updatedAt = raw.updatedAt ? new Date(raw.updatedAt) : new Date();
  // Never trust a wire authorId: a mirrored thread is the caller's own, so
  // any authored message is attributed to the authenticated user.
  const authorId = raw.authorId ? ownerId : null;
  // The thread row itself may not exist yet (live mirroring of a brand-new
  // thread: message events can beat the thread-updated event). Upsert a
  // minimal REMOTE stub — thread-updated / pull-sync places and backfills it.
  const [createdStub] = await db
    .insert(chatThreads)
    .values({
      id: msgThreadId,
      userId: ownerId,
      rootFolderId: DefaultFolderId.REMOTE,
      title: "",
      // Ownership is a COLUMN: the stub's origin is the SENDING instance
      // (the bridge wire label) — thread-updated refines placement later.
      originInstanceId,
    })
    .onConflictDoNothing()
    .returning({ id: chatThreads.id })
    .catch((error: Error) => {
      logWriteFailure(logger, "insert-thread-stub", error);
      return [];
    });
  if (createdStub) {
    // Brand-new mirror thread: surface it in open sidebars immediately —
    // thread-updated later delivers title + folder placement.
    const { createFolderContentsEmitter } =
      await import("../../../../../folder-contents/[rootFolderId]/emitter");
    const now = new Date();
    createFolderContentsEmitter(
      logger,
      user,
      DefaultFolderId.REMOTE,
    )("thread-created", {
      responseData: {
        items: [
          {
            id: msgThreadId,
            type: "thread" as const,
            title: "",
            rootFolderId: DefaultFolderId.REMOTE,
            folderId: null,
            status: ThreadStatus.ACTIVE,
            streamingState: ThreadStreamingState.STREAMING,
            createdAt: now,
            updatedAt: now,
          },
        ],
      },
    });
  }
  // Relayed events arrive as independent HTTP posts with NO ordering
  // guarantee. parent_id carries an FK — if this child applies before its
  // parent's own message-created, the write would fail and the chain break
  // permanently. Materialize a minimal parent stub first (the parent's own
  // event backfills role/content/structure on conflict).
  if (raw.parentId) {
    // Stub time: EPOCH (see STUB_CREATED_AT). The mirror inserts this parent
    // stub LATER than the origin created the real parent, so a now() default
    // would make the parent look newer than its child and break
    // assertParentTimeOrder. Epoch always loses to the parent's real
    // message-created (which heals createdAt forward on conflict). Role is left
    // ASSISTANT only as a placeholder; the real message-created / tool-result
    // backfills the correct role.
    await db
      .insert(chatMessages)
      .values({
        id: raw.parentId,
        threadId: msgThreadId,
        role: ChatMessageRole.ASSISTANT,
        isAI: true,
        content: "",
        metadata: {},
        createdAt: STUB_CREATED_AT,
        updatedAt: STUB_CREATED_AT,
      })
      .onConflictDoNothing()
      .catch((error: Error) => {
        logWriteFailure(logger, "insert-parent-stub", error);
      });
  }
  // A content-done / tool-result for this message may have landed FIRST and
  // upserted a stub row. On conflict, backfill the structural fields the
  // stub lacks (parent chain, model, author) and merge metadata — but never
  // clobber already-delivered final content with the (empty) creation
  // snapshot.
  //
  // createdAt heal: a peer on a build before 2026-12-31 emits message-created
  // TWICE for a tool message — once at CREATE (authoritative time) and again at
  // RESULT (later time, when the result is written). Both relay here. Taking the LATER one
  // would push the mirror row forward and invert the parent chain vs a sibling
  // whose result landed sooner. So: if the existing row is an EPOCH stub, adopt
  // the incoming time; otherwise keep the EARLIER of {existing, incoming} — the
  // create-phase time always wins over the result-phase time. When no wire time
  // is present, keep whatever is stored.
  const healCreatedAt = raw.createdAt
    ? sql`CASE
          WHEN ${chatMessages.createdAt} = ${STUB_CREATED_AT} THEN ${new Date(raw.createdAt)}
          ELSE LEAST(${chatMessages.createdAt}, ${new Date(raw.createdAt)})
        END`
    : sql`${chatMessages.createdAt}`;
  const metadata = await storeReceivedFiles(raw.metadata, {
    path: "relay-message-created",
    threadId: msgThreadId,
    messageId: msgId,
    owner: { userId: ownerId },
    logger,
  });
  const [updated] = await db
    .insert(chatMessages)
    .values({
      id: msgId,
      threadId: msgThreadId,
      role,
      isAI: raw.isAI ?? false,
      content,
      parentId: raw.parentId ?? null,
      authorId,
      authorName: authorId ? (raw.authorName ?? null) : null,
      model: raw.model ?? null,
      skill: raw.skill ?? null,
      metadata,
      sequenceId: raw.sequenceId ?? null,
      createdAt: raw.createdAt ? new Date(raw.createdAt) : STUB_CREATED_AT,
      updatedAt,
    })
    .onConflictDoUpdate({
      target: chatMessages.id,
      // USER rows are CALLER-authoritative (the originator wrote them before
      // the relay; the receiver's mirrored copy carries receiver-side noise
      // like the resolved model) — merge metadata, but HEAL stub rows: when
      // an out-of-order assistant event materialized this id as a role-less
      // parent stub (role defaulted, content ''), the real user
      // message-created MUST claim role/content/parent/createdAt or the
      // mirror permanently shows an empty assistant where the user message
      // belongs. Content only fills emptiness — never clobbers a
      // caller-written body.
      set:
        role === ChatMessageRole.USER
          ? {
              role,
              isAI: raw.isAI ?? false,
              content: sql`CASE WHEN ${chatMessages.content} = '' OR ${chatMessages.content} IS NULL THEN excluded.content ELSE ${chatMessages.content} END`,
              parentId: sql`COALESCE(${chatMessages.parentId}, excluded.parent_id)`,
              authorName: sql`COALESCE(${chatMessages.authorName}, excluded.author_name)`,
              authorId: sql`COALESCE(${chatMessages.authorId}, excluded.author_id)`,
              createdAt: healCreatedAt,
              metadata: sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || jsonb_strip_nulls(excluded.metadata)`,
              updatedAt: versionAfterRelayedWrite(msgThreadId, updatedAt),
            }
          : {
              role,
              isAI: raw.isAI ?? false,
              parentId: raw.parentId ?? null,
              authorId: sql`COALESCE(excluded.author_id, ${chatMessages.authorId})`,
              authorName: sql`COALESCE(excluded.author_name, ${chatMessages.authorName})`,
              model: raw.model ?? null,
              skill: raw.skill ?? null,
              sequenceId: raw.sequenceId ?? null,
              // The creation now carries the first content (an opening
              // <think>). Relays are unordered: later deltas may have built
              // the row first, so the first content goes IN FRONT of them,
              // and a re-delivered creation never shortens the row.
              content: sql`CASE
                WHEN excluded.content = '' THEN ${chatMessages.content}
                WHEN ${chatMessages.content} = '' OR ${chatMessages.content} IS NULL THEN excluded.content
                WHEN starts_with(${chatMessages.content}, excluded.content) THEN ${chatMessages.content}
                WHEN starts_with(excluded.content, ${chatMessages.content}) THEN excluded.content
                ELSE excluded.content || ${chatMessages.content}
              END`,
              metadata: sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || jsonb_strip_nulls(excluded.metadata)`,
              createdAt: healCreatedAt,
              updatedAt: versionAfterRelayedWrite(msgThreadId, updatedAt),
            },
      // Never rewrite a row that lives in another thread (race-safe twin of
      // the ownership guard above).
      setWhere: eq(chatMessages.threadId, msgThreadId),
    })
    .returning({ id: chatMessages.id })
    .catch((err: Error) => {
      logger.warn(
        "[MessagesRemote] message-created upsert failed — mirror row incomplete",
        writeFailureEvidence("upsert-message", err),
      );
      return [];
    });
  if (
    updated &&
    (isCompletedGeneratedMedia(metadata.generatedMedia) ||
      isCompletedMediaToolResult(metadata.toolCall))
  ) {
    await publishMediaChangeByThread(msgThreadId, logger);
  }
  const state = responseData.streamingState;
  if (state && state !== ThreadStreamingState.IDLE) {
    // Relayed events are UNORDERED: a message-created carrying
    // streamingState:"streaming" can land AFTER stream-finished marked the
    // mirror idle — and nothing would ever reset it. Idle is ABSORBING for
    // remote state writes: only the local relay reconcile
    // (clearStreamingState) or the stream-finished anchor moves a thread
    // out of/into idle.
    await db
      .update(chatThreads)
      .set({ streamingState: state, updatedAt: new Date() })
      .where(
        and(
          eq(chatThreads.id, msgThreadId),
          eq(chatThreads.userId, ownerId),
          ne(chatThreads.streamingState, ThreadStreamingState.IDLE),
          isNull(chatThreads.streamingRunId),
        ),
      )
      .catch((error: Error) => {
        logWriteFailure(
          logger,
          "update-message-created-streaming-state",
          error,
        );
      });
  } else if (state) {
    await db
      .update(chatThreads)
      .set({ streamingState: state, updatedAt: new Date() })
      .where(
        and(
          eq(chatThreads.id, msgThreadId),
          eq(chatThreads.userId, ownerId),
          isNull(chatThreads.streamingRunId),
        ),
      )
      .catch((error: Error) => {
        logWriteFailure(
          logger,
          "update-message-created-streaming-state",
          error,
        );
      });
  }
  (await mirrorEmitter(urlPathParams.threadId, logger, user))(
    "message-created",
    { responseData },
  );
}

export async function applyRemoteError({
  responseData,
  urlPathParams,
  user,
  logger,
}: RemoteEventHandlerProps<typeof definitions.GET, "error">): Promise<void> {
  const msg = responseData.messages?.[0];
  if (!msg?.id) {
    return;
  }
  const ownerId = await guardRemoteMessageWrite({
    user,
    logger,
    event: "error",
    threadIds: [urlPathParams.threadId],
    messageIds: [msg.id],
  });
  if (!ownerId) {
    return;
  }
  const errorThreadId = urlPathParams.threadId;
  // Without its thread a file has no place to be stored in.
  const errorMetadata =
    typeof errorThreadId === "string" && errorThreadId.length > 0
      ? await storeReceivedFiles(msg.metadata, {
          path: "relay-error",
          threadId: errorThreadId,
          messageId: msg.id,
          owner: { userId: ownerId },
          logger,
        })
      : { ...msg.metadata, attachments: undefined };
  await db
    .update(chatMessages)
    .set({
      content: msg.content ?? "",
      metadata: msg.metadata
        ? sql`COALESCE(metadata, '{}'::jsonb) || jsonb_strip_nulls(${JSON.stringify(errorMetadata)}::jsonb)`
        : sql`metadata`,
      updatedAt: new Date(),
    })
    .where(
      typeof errorThreadId === "string" && errorThreadId.length > 0
        ? and(
            eq(chatMessages.id, msg.id),
            eq(chatMessages.threadId, errorThreadId),
          )
        : eq(chatMessages.id, msg.id),
    )
    .catch((error: Error) => {
      logWriteFailure(logger, "error-message-update", error);
    });
  (await mirrorEmitter(urlPathParams.threadId, logger, user))("error", {
    responseData,
  });
}
