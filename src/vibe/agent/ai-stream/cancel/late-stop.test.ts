/**
 * A Stop can arrive minutes after it was pressed. It ends the answer the
 * person saw, and leaves one that another device has started since alone.
 */
import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../testing/e2e-credit-user";
import { scopedTranslation } from "./i18n";
import { cancelRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
let person: E2ECreditUser;
beforeAll(async () => {
  person = await createE2ECreditUser("late-stop", 100);
}, 60_000);
afterAll(async () => {
  await person.remove();
});

/** A chat with one finished question and a running answer to the newer one. */
async function runningChat(): Promise<{
  threadId: string;
  runId: string;
  older: string;
  newer: string;
  waiting: string;
}> {
  const chat = {
    threadId: crypto.randomUUID(),
    runId: crypto.randomUUID(),
    older: crypto.randomUUID(),
    newer: crypto.randomUUID(),
    waiting: crypto.randomUUID(),
  };
  await db.insert(chatThreads).values({
    id: chat.threadId,
    userId: person.user.id,
    title: "Late stop",
    rootFolderId: DefaultFolderId.PRIVATE,
    streamingState: ThreadStreamingState.STREAMING,
    streamingRunId: chat.runId,
  });
  await db.insert(chatMessages).values(
    [chat.older, chat.newer, chat.waiting].map((id, index) => ({
      id,
      threadId: chat.threadId,
      authorId: person.user.id,
      role: ChatMessageRole.USER,
      content: "Question",
      createdAt: new Date(Date.now() - 60_000 + index * 1_000),
      metadata: id === chat.waiting ? { isQueued: true } : {},
    })),
  );
  return chat;
}

async function stop(
  threadId: string,
  names: { runId?: string; messageId?: string },
): Promise<{ cancelled: boolean | null; state: string | undefined }> {
  const result = await cancelRepository.cancelStream(
    { threadId, ...names },
    person.user,
    t,
    logger,
  );
  const [thread] = await db
    .select({ state: chatThreads.streamingState })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId));
  return {
    cancelled: result.success ? result.data.cancelled : null,
    state: thread?.state,
  };
}

const goesOn = { cancelled: false, state: ThreadStreamingState.STREAMING };
const ends = { cancelled: true, state: ThreadStreamingState.ABORTING };

describe("a Stop that names what it means", () => {
  it("leaves a newer answer running", async () => {
    const chat = await runningChat();
    const { threadId } = chat;
    expect(await stop(threadId, { runId: crypto.randomUUID() })).toEqual(
      goesOn,
    );
    expect(await stop(threadId, { messageId: chat.older })).toEqual(goesOn);
    expect(await stop(threadId, { messageId: chat.waiting })).toEqual(goesOn);
    expect(await stop(threadId, { messageId: crypto.randomUUID() })).toEqual(
      goesOn,
    );
  });

  it("ends the answer it means", async () => {
    const byRun = await runningChat();
    expect(await stop(byRun.threadId, { runId: byRun.runId })).toEqual(ends);
    const byMessage = await runningChat();
    expect(
      await stop(byMessage.threadId, { messageId: byMessage.newer }),
    ).toEqual(ends);
    // The page saw the answer before; its own message runs by now.
    const next = await runningChat();
    expect(
      await stop(next.threadId, {
        runId: crypto.randomUUID(),
        messageId: next.newer,
      }),
    ).toEqual(ends);
  });

  it("spares the running answer when its message came after the first Stop", async () => {
    const { threadId } = await runningChat();
    const messageId = crypto.randomUUID();
    expect(await stop(threadId, { messageId })).toEqual(goesOn);
    // The page sent the message again: stored, but not answered.
    await db.insert(chatMessages).values({
      id: messageId,
      threadId,
      authorId: person.user.id,
      role: ChatMessageRole.USER,
      content: "Stopped on its way",
      createdAt: new Date(Date.now() + 1_000),
    });
    expect(await stop(threadId, { messageId })).toEqual(goesOn);
  });

  it("ends whatever runs when it names only the chat", async () => {
    const chat = await runningChat();
    expect(await stop(chat.threadId, {})).toEqual(ends);
  });
});

describe("a closing page", () => {
  it("never stops the answer of a saved chat", async () => {
    const { threadId } = await runningChat();
    const result = await cancelRepository.cancelStream(
      { threadId, pageLeft: true },
      person.user,
      t,
      logger,
      defaultLocale,
    );
    expect(result.success && result.data.cancelled).toBe(false);
    const [thread] = await db
      .select({ state: chatThreads.streamingState })
      .from(chatThreads)
      .where(eq(chatThreads.id, threadId));
    expect(thread?.state).toBe(ThreadStreamingState.STREAMING);
  });
});
