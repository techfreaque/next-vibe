import "server-only";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { cortexNodeRevisions, cortexNodes } from "../db";
import { CortexNodeType } from "../enum";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../revisions/enum";
import { cortexDreamPieces } from "./db";
import { dreamInput, dreamProgress } from "./input";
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
      parentId,
      createdAt: at,
      updatedAt: at,
    });
    parentId = id;
  }
}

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
      { text: "v3", source: CortexRevisionSource.BACKGROUND, at: minutesAgo(18) },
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
  if (account) {
    await deleteTestUser(account.user.id);
  }
}, 90_000);

const lastLines = (items: { text: string }[]): (string | undefined)[] =>
  items.map(({ text }) => text.split("\n").at(-1));

describe("what a memory run has not read yet", () => {
  it("takes the person's chats and files in order, not its own work", async () => {
    const since = await dreamProgress(account.user.id, now);
    const { items, more } = await dreamInput(account.user.id, since, now);
    const lines = lastLines(items);
    // The file once, as it is now, and nothing of one that is gone.
    expect(lines).toEqual([
      "first",
      "answer",
      "twin",
      "twin",
      "reply of the person",
      "as it is now",
    ]);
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
});
