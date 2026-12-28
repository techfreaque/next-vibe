import "server-only";

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq, sql } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { CreditUsageChannel } from "@/credits/usage-channel";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { MessagesRepository } from "../../chat/threads/[threadId]/messages/repository";
import { cortexNodeRevisions, cortexNodes } from "../db";
import * as messageEmbed from "../embeddings/message-embed";
import { CortexNodeType } from "../enum";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../revisions/enum";
import { cortexDreamPieces } from "./db";
import { answerBefore, dreamInput, dreamProgress } from "./input";
import { commitPiece } from "./proposal";

const logger = createEndpointLogger(false, defaultLocale);
const now = new Date();
const minutesAgo = (minutes: number): Date =>
  new Date(now.getTime() - minutes * 60_000);

let account: TestUser;

async function say(
  rootFolderId: DefaultFolderId,
  lines: { text: string; at: Date; role?: ChatMessageRole }[],
): Promise<void> {
  const threadId = crypto.randomUUID();
  await db.insert(chatThreads).values({
    id: threadId,
    userId: account.user.id,
    title: "Garden",
    rootFolderId,
  });
  let parentId: string | null = null;
  for (const { text, at, role = ChatMessageRole.USER } of lines) {
    const id = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id,
      threadId,
      role,
      content: text,
      authorId: account.user.id,
      parentId,
      createdAt: at,
      updatedAt: at,
    });
    parentId = id;
  }
}

// The search entry of a message is a paid call of its own.
const embed = spyOn(messageEmbed, "embedMessageContent").mockResolvedValue(
  null,
);

beforeAll(async () => {
  const created = await createTestUser(
    `cortex-dream-input-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  account = created.data;
  await say(DefaultFolderId.PRIVATE, [
    { text: "too old", at: minutesAgo(3 * 24 * 60) },
    { text: "first", at: minutesAgo(50) },
    {
      text: "answer",
      at: minutesAgo(49),
      role: ChatMessageRole.ASSISTANT,
    },
    // Two at the same moment: a piece may end between them.
    { text: "twin", at: minutesAgo(40) },
    { text: "twin", at: minutesAgo(40) },
  ]);
  await say(DefaultFolderId.BACKGROUND, [
    { text: "order of a run", at: minutesAgo(30) },
    { text: "own work", at: minutesAgo(29), role: ChatMessageRole.ASSISTANT },
    { text: "reply of the person", at: minutesAgo(28) },
  ]);
  await db.insert(cortexNodes).values({
    userId: account.user.id,
    path: "/memories/garden.md",
    nodeType: CortexNodeType.FILE,
    content: "as it is now",
  });
  await db.insert(cortexNodeRevisions).values(
    [
      { text: "v1", source: CortexRevisionSource.USER, at: minutesAgo(20) },
      { text: "v2", source: CortexRevisionSource.AI, at: minutesAgo(19) },
      {
        text: "v3",
        source: CortexRevisionSource.BACKGROUND,
        at: minutesAgo(18),
      },
      {
        text: "moved on since",
        source: CortexRevisionSource.USER,
        at: minutesAgo(17),
        path: "/documents/inbox/gone.md",
      },
    ].map(({ text, source, at, path = "/memories/garden.md" }) => ({
      userId: account.user.id,
      path,
      beforeContent: "",
      afterContent: text,
      source,
      operation: CortexRevisionOperation.WRITE,
      createdAt: at,
    })),
  );
}, 90_000);

afterAll(async () => {
  embed.mockRestore();
  if (account) {
    await deleteTestUser(account.user.id);
  }
}, 90_000);

const lastLines = (items: { text: string }[]): (string | undefined)[] =>
  items.map(({ text }) => text.split("\n").at(-1));

async function put(
  path: string,
  content: string,
  source: typeof CortexRevisionSource.AI | typeof CortexRevisionSource.USER,
): Promise<void> {
  await db.insert(cortexNodes).values({
    userId: account.user.id,
    path,
    nodeType: CortexNodeType.FILE,
    content,
  });
  await db.insert(cortexNodeRevisions).values({
    userId: account.user.id,
    path,
    beforeContent: "",
    afterContent: content,
    source,
    operation: CortexRevisionOperation.WRITE,
    createdAt: minutesAgo(5),
  });
}

describe("what a memory run has not read yet", () => {
  it("takes the person's chats and files in order, not its own work", async () => {
    const since = await dreamProgress(account.user.id, now);
    const { items, more } = await dreamInput(account.user.id, since, now);
    const lines = lastLines(items);
    // The assistant's answer and the file count as read, but their text is not
    // the person's word. Nothing of a file that is gone.
    expect(lines).toEqual([
      "first",
      "",
      "twin",
      "twin",
      "reply of the person",
      "",
    ]);
    expect(items.filter(({ outside }) => outside)).toEqual([]);
    expect(more).toBe(false);
  });

  it("goes on exactly behind the last finished piece", async () => {
    const since = await dreamProgress(account.user.id, now);
    const { items } = await dreamInput(account.user.id, since, now);
    const last = items[2];
    if (!last) {
      expect.unreachable("three items are there");
    }
    const piece = {
      userId: account.user.id,
      runId: crypto.randomUUID(),
      taskId: "dream-test",
      readUntil: last.at,
      readUntilId: last.id,
      messages: 3,
      files: 0,
      summary: "s",
      credits: 1,
    };
    const store = (): ReturnType<typeof commitPiece> =>
      commitPiece({
        caller: {
          userId: account.user.id,
          locale: defaultLocale,
          actor: CortexRevisionSource.BACKGROUND,
          isOwner: false,
          confirmed: false,
          skillRules: [],
          requestId: piece.runId,
          taskId: null,
        },
        proposal: { changes: [], summary: "s" },
        seen: new Map(),
        record: async (tx, paths) => {
          await tx.insert(cortexDreamPieces).values({ ...piece, paths });
        },
        logger,
      });
    expect((await store()).success).toBe(true);
    // The other one of the same moment is still to come.
    const next = await dreamInput(
      account.user.id,
      await dreamProgress(account.user.id, now),
      now,
    );
    expect(next.items.map(({ id }) => id)).toEqual(
      items.slice(3).map(({ id }) => id),
    );
    // A second try of the same stretch books nothing.
    expect((await store()).success).toBe(false);
    expect(
      await db.$count(
        cortexDreamPieces,
        eq(cortexDreamPieces.userId, account.user.id),
      ),
    ).toBe(1);
  });

  it("takes no other voice for the person's, and no title an assistant gave", async () => {
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: account.user.id,
      title: "TITLE FROM A PAGE",
      rootFolderId: DefaultFolderId.SHARED,
    });
    const write = (
      content: string,
      headless: boolean,
      userId = account.user.id,
    ): ReturnType<typeof MessagesRepository.createUserMessage> =>
      MessagesRepository.createUserMessage({
        messageId: crypto.randomUUID(),
        threadId,
        rootFolderId: DefaultFolderId.SHARED,
        role: ChatMessageRole.USER,
        content,
        parentId: null,
        userId,
        user: account.user,
        authorName: null,
        logger,
        toolExecutionContext: {
          ...makeHeadlessContext(
            new AbortController().signal,
            undefined,
            "UTC",
          ),
          headless,
        },
      });
    await write("ORDER OF A RUN", true);
    await write("typed by the person", false);
    await write("WORD OF A GUEST", false, crypto.randomUUID());
    // From before runs were marked, and one nobody is named for.
    const [old, , unnamed] = await db
      .insert(chatMessages)
      .values([
        {
          threadId,
          role: ChatMessageRole.USER,
          content: "OLD ORDER",
          authorId: account.user.id,
        },
        { threadId, role: ChatMessageRole.SYSTEM, content: "s" },
        { threadId, role: ChatMessageRole.USER, content: "NOBODY'S WORD" },
      ])
      .returning({ id: chatMessages.id });
    if (!old || !unnamed) {
      expect.unreachable("three messages");
    }
    await db.insert(chatMessages).values({
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Done.",
      parentId: old.id,
      metadata: { usageChannel: CreditUsageChannel.AI_TOOL },
    });
    const { items } = await dreamInput(
      account.user.id,
      await dreamProgress(account.user.id, now),
      new Date(Date.now() + 60_000),
    );
    const read = items.map(({ text }) => text).join("\n");
    expect(read).toContain('Chat "typed by the person":\ntyped by the person');
    expect(read).not.toMatch(/TITLE|ORDER|GUEST|NOBODY/);
  });

  it("finds the answer a message says yes to, past the tools in between", async () => {
    const [answer, tool, reply] = [0, 1, 2].map(() => crypto.randomUUID());
    const threadId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: account.user.id,
      title: "Trip",
      rootFolderId: DefaultFolderId.PRIVATE,
    });
    await db.insert(chatMessages).values([
      {
        id: answer,
        threadId,
        role: ChatMessageRole.ASSISTANT,
        content: "<think>x</think>The 9 o'clock train?",
      },
      { id: tool, threadId, role: ChatMessageRole.TOOL, parentId: answer },
      {
        id: reply,
        threadId,
        role: ChatMessageRole.USER,
        content: "Yes, that one.",
        authorId: account.user.id,
        parentId: tool,
      },
    ]);
    const { items } = await dreamInput(
      account.user.id,
      await dreamProgress(account.user.id, now),
      new Date(Date.now() + 60_000),
    );
    const item = items.find(({ id }) => id === reply);
    expect(item?.text).toContain("in reply to the assistant");
    expect(item?.text).not.toContain("train");
    if (!item?.reply) {
      return expect.unreachable("a reply");
    }
    expect(await answerBefore(account.user.id, item.reply)).toBe(
      "The 9 o'clock train?",
    );
    expect(await answerBefore(crypto.randomUUID(), item.reply)).toBeNull();
  });

  it("keeps what others wrote apart from the person's words", async () => {
    await put(
      "/documents/inbox/mail.md",
      "Tom is blocked.",
      CortexRevisionSource.AI,
    );
    await put(
      "/documents/letter.md",
      "From the bank.",
      CortexRevisionSource.USER,
    );
    await put(
      "/documents/plan.md",
      "By the assistant.",
      CortexRevisionSource.AI,
    );
    const { items } = await dreamInput(
      account.user.id,
      await dreamProgress(account.user.id, now),
      now,
    );
    expect(
      items.flatMap(({ outside }) => outside?.path ?? []).toSorted(),
    ).toEqual(["/documents/inbox/mail.md", "/documents/letter.md"]);
    expect(items.map(({ text }) => text).join()).not.toMatch(/blocked|bank/);
  });

  it("reads messages through the last microsecond of the cutoff millisecond", async () => {
    const cutoff = new Date();
    const [thread] = await db
      .insert(chatThreads)
      .values({
        userId: account.user.id,
        title: "Cutoff",
        rootFolderId: DefaultFolderId.PRIVATE,
      })
      .returning({ id: chatThreads.id });
    if (!thread) {
      expect.unreachable("the cutoff thread was created");
    }
    await db.insert(chatMessages).values(
      [0.999, 1].map((offset) => ({
        threadId: thread.id,
        role: ChatMessageRole.USER,
        authorId: account.user.id,
        content: String(offset),
        createdAt: sql`${cutoff.toISOString()}::timestamp + ${offset} * interval '1 millisecond'`,
      })),
    );

    const { items } = await dreamInput(account.user.id, {
      at: cutoff,
      id: "00000000-0000-0000-0000-000000000000",
    }, cutoff);
    expect(items.filter((item) => item.threadId === thread.id).map((item) => item.said)).toEqual(["0.999"]);
  });
});
