import "server-only";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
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
  NativeChatRun,
  NativeControlStatus,
  NativeRunFence,
  NativeSteerIntent,
} from "../../../providers/native-agent/supervision/protocol";
import { buildSseMessageRow } from "../db-writer/sse-row";
import {
  hasNativeChatLease,
  nativeChatFence,
  nativeChatTargets,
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

/** Projects worker receipts only. A matching message ID can never enqueue or reapply a steer. */
export async function flushNativeChatSteers(params: {
  thread: NativeClaimRow;
  user: JwtPayloadType;
  logger: EndpointLogger;
  targets?: readonly NativeWorkerTarget[];
}): Promise<void> {
  const { thread, user, logger } = params;
  const fence = nativeChatFence(thread);
  if (!fence) {
    return;
  }
  for (const target of params.targets ?? nativeChatTargets(fence)) {
    const journal = openNativeWorkerJournal(target);
    if (!journal) {
      continue;
    }
    const { receipts, chat } = ((): {
      receipts: Array<{
        intent: NativeSteerIntent;
        status: NativeControlStatus;
      }>;
      chat?: NativeChatRun;
    } => {
      try {
        return {
          receipts: journal.steerIntents(),
          chat: journal.appRun()?.chat,
        };
      } finally {
        journal.close();
      }
    })();
    if (receipts.length === 0) {
      continue;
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
      let parentId = chat?.parentId ?? receipts[0]?.intent.parentId ?? null;
      const rows: (typeof chatMessages.$inferSelect)[] = [];
      const steerIds: string[] = [];
      for (const { intent, status } of receipts) {
        if (parentId) {
          const [parent] = await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, parentId),
                eq(chatMessages.threadId, fence.threadId),
              ),
            );
          parentId = parent?.id ?? null;
        }
        const [inserted] = await tx
          .insert(chatMessages)
          .values({
            id: intent.requestId,
            threadId: fence.threadId,
            role: ChatMessageRole.USER,
            content: intent.text,
            parentId,
            sequenceId: chat?.sequenceId ?? null,
            authorId: fence.ownerKey,
            authorName: intent.authorName,
            metadata: sql`${JSON.stringify({ nativeSteerStatus: status, nativeSteerRun: fence.runId })}::jsonb`,
          })
          .onConflictDoNothing({ target: chatMessages.id })
          .returning();
        if (inserted) {
          rows.push(inserted);
          parentId = inserted.id;
          steerIds.push(inserted.id);
        } else {
          const [existing] = await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, intent.requestId),
                eq(chatMessages.threadId, fence.threadId),
                sql`${chatMessages.metadata}->>'nativeSteerRun' = ${fence.runId}`,
              ),
            );
          parentId = existing?.id ?? parentId;
          if (existing) {
            steerIds.push(existing.id);
          }
        }
      }
      if (chat && parentId) {
        // Keep the accepted steer on the response's ancestry. Never reparent
        // an assistant already attached to another branch or a tool result.
        await tx
          .update(chatMessages)
          .set({ parentId })
          .where(
            and(
              eq(chatMessages.id, chat.assistantId),
              eq(chatMessages.threadId, fence.threadId),
              or(
                chat.parentId
                  ? eq(chatMessages.parentId, chat.parentId)
                  : isNull(chatMessages.parentId),
                inArray(chatMessages.parentId, steerIds.slice(0, -1)),
              ),
            ),
          );
      }
      return { rows, state: current.state };
    });
    if (applied && applied.rows.length > 0) {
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
  }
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

export async function flushLocalNativeChatSteers(
  fence: NativeRunFence,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<void> {
  const { nativeClaimFields } = await import("./claim");
  const [thread] = await db
    .select(nativeClaimFields)
    .from(chatThreads)
    .where(nativeClaimGuard(fence));
  if (thread) {
    await flushNativeChatSteers({ thread, user, logger });
  }
}
