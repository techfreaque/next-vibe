// Testing infrastructure - messages are for test debugging, not end users

/**
 * A long agent run that is still going while the phone comes back.
 *
 * Power users run agent turns of 10+ minutes (prod 2026-12-07: one assistant
 * step streamed 47k characters over 12 minutes, then tool calls and new
 * steps). Replay fixtures finish in under a second, so they can never leave a
 * run open across a background trip. This drives the run from the test
 * process instead, through the same pieces the server's stream writer uses:
 * rows in the dev DB (content written on the writer's interval, so the DB
 * lags the wire like in prod) and events through the real messages emitter
 * into the dev server's WebSocket hub. No model call, no fixture.
 */

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { LIVE_TEXT_WRITE_INTERVAL_MS } from "next-vibe/unified-ui/hooks/live-text";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { createMessagesEmitter } from "../../chat/threads/[threadId]/messages/emitter";
import { ChatModelId } from "../models";
import { buildSseMessageRow } from "../repository/messages/db-writer/sse-row";
import { clearStreamingState } from "../repository/run-state/stream";

const logger = createEndpointLogger(false, defaultLocale);
const MODEL = ChatModelId.QWEN_3_8_FLASH;

export interface LiveRun {
  threadId: string;
  userMessageId: string;
  /** Open a new assistant step after `parentId` (emit first, then insert). */
  startStep: (parentId: string, firstWords: string) => Promise<string>;
  /** Stream `words` into a step, one delta per `intervalMs`. */
  stream: (
    messageId: string,
    words: string[],
    intervalMs: number,
  ) => Promise<void>;
  /** Final content of a step (the writer's content-done). */
  finishStep: (messageId: string) => Promise<void>;
  /** End the run: state idle on the wire and in the DB. */
  finish: () => Promise<void>;
  /** Content the server holds for a step right now (wire truth). */
  contentOf: (messageId: string) => string;
}

/** Deterministic pseudo-random numbers in [0, 1) (LCG). */
function seededRandom(seed: number): () => number {
  let state = (seed * 2_654_435_761) % 4_294_967_296;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

/**
 * Text that compresses about as badly as real answers (the read is gzipped:
 * a repeated phrase would shrink to nothing and make every thread cheap).
 */
function proseLike(random: () => number, chars: number): string {
  const letters = "etaoinshrdlucmfwypvbgkjqxz";
  let text = "";
  while (text.length < chars) {
    const length = 2 + Math.floor(random() * 8);
    for (let i = 0; i < length; i++) {
      // Skewed towards frequent letters, like natural text.
      text += letters[Math.floor(random() * random() * letters.length)];
    }
    text += " ";
  }
  return text.slice(0, chars);
}

/** A finished private thread to switch to, with one exchange. */
export async function createIdleThread(
  user: JwtPrivatePayloadType,
  title: string,
): Promise<string> {
  const [thread] = await db
    .insert(chatThreads)
    .values({
      userId: user.id,
      leadId: user.leadId,
      title,
      rootFolderId: DefaultFolderId.PRIVATE,
      // Listed below the live run in the sidebar.
      updatedAt: new Date(Date.now() - 60 * 60_000),
      createdAt: new Date(Date.now() - 60 * 60_000),
    })
    .returning({ id: chatThreads.id });
  const threadId = thread?.id ?? "";
  const questionId = crypto.randomUUID();
  await db.insert(chatMessages).values([
    {
      id: questionId,
      threadId,
      role: ChatMessageRole.USER,
      content: `${title} question`,
      authorId: user.id,
    },
    {
      threadId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      model: MODEL,
      content: `${title} answer`,
      parentId: questionId,
    },
  ]);
  return threadId;
}

/**
 * Seed a private thread with `history` earlier exchanges (a long thread makes
 * the messages read as heavy as a power user's), a user prompt and a run that
 * is streaming.
 */
export async function startLiveRun(
  user: JwtPrivatePayloadType,
  prompt: string,
  history: { pairs: number; charsPerAnswer: number },
): Promise<LiveRun> {
  const runId = crypto.randomUUID();
  const [thread] = await db
    .insert(chatThreads)
    .values({
      userId: user.id,
      leadId: user.leadId,
      title: "Live run",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.STREAMING,
      streamingRunId: runId,
      streamingHeartbeatAt: new Date(),
    })
    .returning({ id: chatThreads.id });
  const threadId = thread?.id ?? "";

  let parentId: string | null = null;
  const base = Date.now() - (history.pairs + 2) * 60_000;
  const nextRandom = seededRandom(history.pairs);
  for (let i = 0; i < history.pairs; i++) {
    const questionId = crypto.randomUUID();
    const answerId = crypto.randomUUID();
    await db.insert(chatMessages).values([
      {
        id: questionId,
        threadId,
        role: ChatMessageRole.USER,
        content: `earlier question ${i}`,
        parentId,
        authorId: user.id,
        createdAt: new Date(base + i * 60_000),
        updatedAt: new Date(base + i * 60_000),
      },
      {
        id: answerId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        isAI: true,
        model: MODEL,
        content: `earlier answer ${i}: ${proseLike(nextRandom, history.charsPerAnswer)}`,
        parentId: questionId,
        sequenceId: answerId,
        createdAt: new Date(base + i * 60_000 + 1000),
        updatedAt: new Date(base + i * 60_000 + 1000),
      },
    ]);
    parentId = answerId;
  }
  const userMessageId = crypto.randomUUID();
  await db.insert(chatMessages).values({
    id: userMessageId,
    threadId,
    role: ChatMessageRole.USER,
    content: prompt,
    parentId,
    authorId: user.id,
  });

  const emit = createMessagesEmitter(logger, user, {
    threadId,
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  const wire = new Map<string, string>();
  const dbWrites = new Map<string, ReturnType<typeof setTimeout>>();
  let sequenceId: string | null = null;

  const writeContent = async (messageId: string): Promise<void> => {
    await db
      .update(chatMessages)
      .set({ content: wire.get(messageId) ?? "", updatedAt: new Date() })
      .where(eq(chatMessages.id, messageId));
    await db
      .update(chatThreads)
      .set({ streamingHeartbeatAt: new Date() })
      .where(eq(chatThreads.id, threadId));
  };
  const scheduleWrite = (messageId: string): void => {
    if (dbWrites.has(messageId)) {
      return;
    }
    dbWrites.set(
      messageId,
      setTimeout(() => {
        dbWrites.delete(messageId);
        void writeContent(messageId);
      }, LIVE_TEXT_WRITE_INTERVAL_MS),
    );
  };
  const flushWrite = async (messageId: string): Promise<void> => {
    const pending = dbWrites.get(messageId);
    if (pending) {
      clearTimeout(pending);
      dbWrites.delete(messageId);
    }
    await writeContent(messageId);
  };

  return {
    threadId,
    userMessageId,
    startStep: async (stepParentId, firstWords) => {
      const messageId = crypto.randomUUID();
      sequenceId ??= messageId;
      const createdAt = new Date();
      wire.set(messageId, firstWords);
      // Same order as db-writer/text.ts emitMessageCreated: wire first, DB after.
      emit("message-created", {
        urlPathParams: { threadId },
        responseData: {
          streamingState: ThreadStreamingState.STREAMING,
          messages: [
            buildSseMessageRow({
              id: messageId,
              threadId,
              role: ChatMessageRole.ASSISTANT,
              isAI: true,
              content: "",
              parentId: stepParentId,
              sequenceId,
              model: MODEL,
              createdAt,
            }),
          ],
        },
      });
      emit("content-delta", {
        urlPathParams: { threadId },
        responseData: { messages: [{ id: messageId, content: firstWords }] },
        payload: { offset: 0 },
      });
      await db.insert(chatMessages).values({
        id: messageId,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        isAI: true,
        model: MODEL,
        content: firstWords,
        parentId: stepParentId,
        sequenceId,
        createdAt,
        updatedAt: createdAt,
      });
      return messageId;
    },
    stream: async (messageId, words, intervalMs) => {
      for (const word of words) {
        const delta = ` ${word}`;
        const offset = (wire.get(messageId) ?? "").length;
        wire.set(messageId, `${wire.get(messageId) ?? ""}${delta}`);
        emit("content-delta", {
          urlPathParams: { threadId },
          responseData: { messages: [{ id: messageId, content: delta }] },
          payload: { offset },
        });
        scheduleWrite(messageId);
        await new Promise<void>((resolve) => {
          setTimeout(resolve, intervalMs);
        });
      }
    },
    finishStep: async (messageId) => {
      await flushWrite(messageId);
      emit("content-done", {
        urlPathParams: { threadId },
        responseData: {
          messages: [
            { id: messageId, content: wire.get(messageId) ?? "", metadata: {} },
          ],
        },
      });
    },
    finish: async () => {
      // Same fan-out as a real run's end: thread view, sidebar list, folders.
      // Releases the claim by its run id, like the run that owns it.
      await clearStreamingState(threadId, logger, user, runId);
      emit("stream-finished", {
        responseData: { streamingState: ThreadStreamingState.IDLE },
      });
    },
    contentOf: (messageId) => wire.get(messageId) ?? "",
  };
}
