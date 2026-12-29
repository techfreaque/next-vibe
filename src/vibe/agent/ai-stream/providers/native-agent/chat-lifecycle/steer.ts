import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../chat/enum";
import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import {
  type NativeWorkerTarget,
  openNativeWorkerJournal,
  steerNativeWorker,
} from "../../../providers/native-agent/supervision/client";
import type {
  NativeRunFence,
  NativeSteerIntent,
} from "../../../providers/native-agent/supervision/protocol";
import { buildSseMessageRow } from "../../../repository/messages/db-writer/sse-row";
import {
  hasNativeChatLease,
  nativeChatFence,
  nativeChatTargets,
  nativeClaimFields,
  nativeClaimGuard,
  type NativeClaimRow,
} from "./claim";

export type NativeSteerOutcome =
  | "accepted"
  | "indeterminate"
  | "unavailable"
  | "conflict"
  | "queue"
  | "ordinary";

export async function savedNativeSteer(params: {
  threadId: string;
  messageId: string;
  ownerKey: string;
  text: string;
}): Promise<"accepted" | "indeterminate" | "conflict" | null> {
  const [row] = await db
    .select({
      status: sql<
        string | null
      >`${chatMessages.metadata}->>'nativeSteerStatus'`,
      content: chatMessages.content,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.id, params.messageId),
        eq(chatMessages.threadId, params.threadId),
        eq(chatMessages.authorId, params.ownerKey),
        eq(chatMessages.role, ChatMessageRole.USER),
      ),
    );
  if (row?.status !== "accepted" && row?.status !== "indeterminate") {
    return null;
  }
  return row.content === params.text ? row.status : "conflict";
}

/**
 * Stores the messages a worker accepted. Only its receipts count, so a repeated
 * send can neither queue nor apply a message twice. The running loop places a
 * message at its chain tip (`tip`). Everyone else adds a missing one at the end
 * of the chat, and recovery (`answerId`) puts it above the one answer it writes.
 */
export async function flushNativeChatSteers(params: {
  thread: NativeClaimRow;
  user: JwtPayloadType;
  logger: EndpointLogger;
  targets?: readonly NativeWorkerTarget[];
  tip?: { messageId: string | null; placed: Set<string> };
  answerId?: string;
}): Promise<string | null> {
  const { thread, user, logger, tip, answerId } = params;
  const fence = nativeChatFence(thread);
  if (!fence) {
    return null;
  }
  const receipts: { intent: NativeSteerIntent; status: string }[] = [];
  for (const target of params.targets ?? nativeChatTargets(fence)) {
    const journal = openNativeWorkerJournal(target);
    receipts.push(
      ...(journal?.steerIntents() ?? []).filter(
        ({ intent }) => !tip?.placed.has(intent.requestId),
      ),
    );
    journal?.close();
  }
  if (receipts.length === 0 && !answerId) {
    return null;
  }
  const applied = await db.transaction(async (tx) => {
    const [current] = await tx
      .select({ state: chatThreads.streamingState })
      .from(chatThreads)
      .where(nativeClaimGuard(fence))
      .for("no key update");
    if (!current) {
      return null;
    }
    const [end] = await tx
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.threadId, fence.threadId),
          tip?.messageId
            ? eq(chatMessages.id, tip.messageId)
            : sql`${chatMessages.metadata}->>'isQueued' IS DISTINCT FROM 'true'`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt))
      .limit(1);
    if (tip && end?.id !== tip.messageId) {
      return null;
    }
    let parentId = end?.id ?? null;
    const rows: (typeof chatMessages.$inferSelect)[] = [];
    for (const { intent, status } of receipts) {
      const now = new Date();
      const insert = tx.insert(chatMessages).values({
        id: intent.requestId,
        threadId: fence.threadId,
        role: ChatMessageRole.USER,
        content: intent.text,
        parentId,
        authorId: fence.ownerKey,
        authorName: intent.authorName,
        metadata: sql`${JSON.stringify({ nativeSteerStatus: status, nativeSteerRun: fence.runId })}::jsonb`,
        createdAt: now,
        updatedAt: now,
      });
      const [row] = await (
        tip
          ? insert.onConflictDoUpdate({
              target: chatMessages.id,
              set: { parentId, createdAt: now, updatedAt: now },
              setWhere: steeredBy(fence),
            })
          : insert.onConflictDoNothing({ target: chatMessages.id })
      ).returning();
      if (row) {
        rows.push(row);
        parentId = row.id;
      }
    }
    if (answerId) {
      rows.push(...(await placeAboveAnswer(tx, fence, answerId)));
    }
    return { rows, state: current.state };
  });
  if (!applied) {
    return null;
  }
  for (const { intent } of receipts) {
    tip?.placed.add(intent.requestId);
  }
  if (applied.rows.length > 0) {
    createMessagesEmitter(logger, user, {
      threadId: thread.id,
      rootFolderId: thread.rootFolderId,
    })("message-created", {
      responseData: {
        streamingState: applied.state,
        messages: applied.rows.map((row) =>
          buildSseMessageRow({ ...row, metadata: row.metadata ?? {} }),
        ),
      },
    });
  }
  return applied.rows.at(-1)?.id ?? null;
}

function steeredBy(fence: NativeRunFence): ReturnType<typeof and> {
  return and(
    eq(chatMessages.threadId, fence.threadId),
    sql`${chatMessages.metadata}->>'nativeSteerRun' = ${fence.runId}`,
  );
}

/**
 * Recovery writes everything the worker still says into one answer. Messages
 * beside or below that answer belong above it, or they look unanswered.
 */
async function placeAboveAnswer(
  tx: DbTransaction,
  fence: NativeRunFence,
  answerId: string,
): Promise<(typeof chatMessages.$inferSelect)[]> {
  const [answer] = await tx
    .select({
      id: chatMessages.id,
      parentId: chatMessages.parentId,
      createdAt: chatMessages.createdAt,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.id, answerId),
        eq(chatMessages.threadId, fence.threadId),
      ),
    );
  if (!answer) {
    return [];
  }
  const steers = await tx
    .select()
    .from(chatMessages)
    .where(
      and(
        steeredBy(fence),
        // One with an answer of its own already has its place.
        sql`NOT EXISTS (
          SELECT 1 FROM ${chatMessages} AS reply
          WHERE reply.parent_id = ${chatMessages.id}
            AND reply.role <> ${ChatMessageRole.USER}
        )`,
      ),
    )
    .orderBy(asc(chatMessages.createdAt));
  const beside = new Set([answer.id, answer.parentId]);
  const moved: typeof steers = [];
  let { parentId } = answer;
  for (const steer of steers) {
    if (steer.id === answer.parentId || !beside.has(steer.parentId)) {
      continue;
    }
    beside.add(steer.id);
    const [row] = await tx
      .update(chatMessages)
      .set({ parentId, createdAt: answer.createdAt })
      .where(eq(chatMessages.id, steer.id))
      .returning();
    if (row) {
      moved.push(row);
      parentId = row.id;
    }
  }
  if (moved.length === 0) {
    return [];
  }
  const [row] = await tx
    .update(chatMessages)
    .set({ parentId })
    .where(eq(chatMessages.id, answer.id))
    .returning();
  return row ? [...moved, row] : moved;
}

export async function steerNativeChat(params: {
  thread: NativeClaimRow;
  user: JwtPayloadType;
  logger: EndpointLogger;
  intent: NativeSteerIntent;
  textOnly: boolean;
}): Promise<NativeSteerOutcome> {
  const { thread, user, logger, intent, textOnly } = params;
  const fence = nativeChatFence(thread);
  if (!fence || user.isPublic || user.id !== fence.ownerKey) {
    return "ordinary";
  }
  const targets = nativeChatTargets(fence);
  if (targets.length === 0 && !(await hasNativeChatLease(fence))) {
    return "ordinary";
  }
  if (thread.streamingState !== ThreadStreamingState.STREAMING || !textOnly) {
    return "unavailable";
  }
  // A changed claim cannot receive input, even if its old worker still exists.
  const [active] = await db
    .select({ id: chatThreads.id })
    .from(chatThreads)
    .where(
      and(
        nativeClaimGuard(fence),
        eq(chatThreads.streamingState, ThreadStreamingState.STREAMING),
      ),
    );
  if (!active) {
    return "unavailable";
  }
  if (targets.length === 0) {
    return "queue";
  }
  const status = await steerNativeWorker(targets, intent);
  if (status === "accepted" || status === "indeterminate") {
    await flushNativeChatSteers({ thread, user, logger, targets });
    return (
      (await savedNativeSteer({
        threadId: fence.threadId,
        messageId: intent.requestId,
        ownerKey: fence.ownerKey,
        text: intent.text,
      })) ?? "indeterminate"
    );
  }
  return status === "not-ready"
    ? "queue"
    : status === "not-running"
      ? "unavailable"
      : status;
}

/** The run of this process stores its messages, at `tip` while it still writes. */
export async function flushLocalNativeChatSteers(
  fence: NativeRunFence,
  user: JwtPayloadType,
  logger: EndpointLogger,
  tip?: { messageId: string | null; placed: Set<string> },
): Promise<string | null> {
  // Receipts are stored by request id, so a repeat stores none twice.
  return repeatDatabaseCall(
    "messages sent to a running agent",
    async () => {
      const [thread] = await db
        .select(nativeClaimFields)
        .from(chatThreads)
        .where(nativeClaimGuard(fence));
      return thread
        ? flushNativeChatSteers({ thread, user, logger, tip })
        : null;
    },
    logger,
    { threadId: fence.threadId, runId: fence.runId },
  );
}
