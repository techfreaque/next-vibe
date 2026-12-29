import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../../../chat/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import { encodeReasoningDelta } from "../../../../chat/threads/[threadId]/messages/reasoning-content";
import type { ChatModelId } from "../../../models";
import type {
  NativeRunFence,
  NativeRunRecord,
} from "../../../providers/native-agent/supervision/protocol";
import { buildSseMessageRow } from "../../../repository/messages/db-writer/sse-row";
import { nativeClaimGuard, type NativeClaimRow } from "./claim";

const cursorSchema = z.object({
  runId: z.string(),
  attempt: z.union([z.literal(0), z.literal(1)]),
  sequence: z.number().int().positive(),
  text: z.string(),
  reasoning: z.string().default(""),
});

export interface NativeProjection {
  assistantId: string;
  parentId: string | null;
  sequenceId: string;
  modelId: ChatModelId;
  skill: string | null;
}

export async function readNativeCursor(
  assistantId: string,
  fence: NativeRunFence,
  attempt: 0 | 1,
): Promise<number> {
  const [row] = await db
    .select({ cursor: sql`${chatMessages.metadata}->'nativeRecovery'` })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.id, assistantId),
        eq(chatMessages.threadId, fence.threadId),
      ),
    );
  const cursor = cursorSchema.safeParse(row?.cursor).data;
  return cursor?.runId === fence.runId && cursor.attempt === attempt
    ? cursor.sequence
    : 0;
}

/** Commits each absolute transcript snapshot and its cursor in the same DB transaction. */
export async function projectNativeRecord(params: {
  fence: NativeRunFence;
  thread: NativeClaimRow;
  attempt: 0 | 1;
  projection: NativeProjection;
  record: NativeRunRecord;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<"projected" | "superseded"> {
  const { fence, thread, attempt, projection, record, user, logger } = params;
  const { entry, sequence } = record;
  const applied = await db.transaction(async (tx) => {
    const [active] = await tx
      .select({ state: chatThreads.streamingState })
      .from(chatThreads)
      .where(nativeClaimGuard(fence))
      .for("no key update");
    if (!active) {
      return null;
    }
    const [existing] = await tx
      .select({
        id: chatMessages.id,
        content: chatMessages.content,
        cursor: sql`${chatMessages.metadata}->'nativeRecovery'`,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, projection.assistantId),
          eq(chatMessages.threadId, fence.threadId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      );
    const stored = cursorSchema.safeParse(existing?.cursor).data;
    const prior =
      stored?.runId === fence.runId && stored.attempt === attempt
        ? stored
        : null;
    if (prior && prior.sequence >= sequence) {
      return { state: active.state, row: null };
    }
    const before = prior?.text ?? "";
    const priorReasoning = prior?.reasoning ?? "";
    const reasoning =
      entry.type === "reasoning-delta"
        ? priorReasoning + entry.text
        : priorReasoning;
    const text =
      entry.type === "text-delta"
        ? before + entry.text
        : entry.type === "turn-end" && entry.finalText
          ? entry.finalText
          : before;
    const metadata = {
      isStreaming: entry.type !== "settled",
      nativeRecovery: {
        runId: fence.runId,
        attempt,
        sequence,
        text,
        reasoning,
      },
    };
    const content = reasoning
      ? `<think>${encodeReasoningDelta(reasoning)}</think>\n\n${text}`
      : text || existing?.content || null;
    const [parent] =
      !existing && projection.parentId
        ? await tx
            .select({ id: chatMessages.id })
            .from(chatMessages)
            .where(
              and(
                eq(chatMessages.id, projection.parentId),
                eq(chatMessages.threadId, fence.threadId),
              ),
            )
        : [];
    const now = new Date();
    const [row] = await tx
      .insert(chatMessages)
      .values({
        id: projection.assistantId,
        threadId: fence.threadId,
        role: ChatMessageRole.ASSISTANT,
        content,
        parentId: parent?.id ?? null,
        sequenceId: projection.sequenceId,
        model: projection.modelId,
        skill: projection.skill,
        isAI: true,
        metadata: sql`${JSON.stringify(metadata)}::jsonb`,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: chatMessages.id,
        set: {
          content,
          updatedAt: now,
          metadata: sql`coalesce(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify(metadata)}::jsonb`,
        },
        setWhere: and(
          eq(chatMessages.threadId, fence.threadId),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
        ),
      })
      .returning();
    return {
      state: active.state,
      row:
        text !== before ||
        reasoning !== priorReasoning ||
        entry.type === "settled"
          ? row
          : null,
    };
  });
  if (!applied) {
    return "superseded";
  }
  if (applied.row?.content) {
    createMessagesEmitter(logger, user, {
      threadId: thread.id,
      rootFolderId: thread.rootFolderId,
    })("message-created", {
      responseData: {
        messages: [
          buildSseMessageRow({
            ...applied.row,
            metadata: applied.row.metadata ?? {},
          }),
        ],
        streamingState: applied.state,
      },
    });
  }
  return "projected";
}
