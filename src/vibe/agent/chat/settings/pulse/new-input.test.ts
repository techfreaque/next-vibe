import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { cortexNodeRevisions, cortexNodes } from "../../../cortex/db";
import { CORTEX_DREAM_RUN_ALIAS } from "../../../cortex/dream/constants";
import { cortexDreamPieces } from "../../../cortex/dream/db";
import { dreamInput, dreamProgress } from "../../../cortex/dream/input";
import { CortexNodeType } from "../../../cortex/enum";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../../../cortex/revisions/enum";
import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { DREAM_DEFAULT_PROMPT } from "./constants";
import { hasNothingNew, type ScheduledRun } from "./new-input";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-12-28T02:30:00Z");
const daysAgo = (days: number): Date => new Date(now.getTime() - days * DAY);
let userId = "";

const task = (input: ScheduledRun["taskInput"] = {}): ScheduledRun => ({
  routeId: AI_RUN_ALIAS,
  userId,
  taskInput: { skill: "thea-dreamer", prompt: DREAM_DEFAULT_PROMPT, ...input },
});

async function wrote(
  createdAt: Date,
  rootFolderId: DefaultFolderId,
  role: typeof ChatMessageRole.USER,
  answersARun = false,
): Promise<string> {
  const threadId = crypto.randomUUID();
  await db
    .insert(chatThreads)
    .values({ id: threadId, userId, title: "Fixture", rootFolderId });
  const first = crypto.randomUUID();
  if (answersARun) {
    await db.insert(chatMessages).values({
      id: first,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Fixture",
      createdAt: daysAgo(400),
    });
  }
  await db.insert(chatMessages).values({
    threadId,
    role,
    authorId: userId,
    content: "Fixture",
    parentId: answersARun ? first : null,
    createdAt,
  });
  return threadId;
}

async function changed(
  createdAt: Date,
  source: typeof cortexNodeRevisions.$inferInsert.source,
): Promise<void> {
  const path = "/documents/inbox/fixture.md";
  await db
    .insert(cortexNodes)
    .values({ userId, path, nodeType: CortexNodeType.FILE, content: "Fixture" })
    .onConflictDoNothing();
  await db.insert(cortexNodeRevisions).values({
    userId,
    path,
    beforeContent: "",
    afterContent: "Fixture",
    source,
    operation: CortexRevisionOperation.CREATE,
    createdAt,
  });
}

async function reset(): Promise<void> {
  await db.delete(cortexDreamPieces).where(eq(cortexDreamPieces.userId, userId));
  await db.delete(chatThreads).where(eq(chatThreads.userId, userId));
  await db
    .delete(cortexNodeRevisions)
    .where(eq(cortexNodeRevisions.userId, userId));
}

beforeAll(async () => {
  const created = await createTestUser(
    `dream-idle-${crypto.randomUUID()}@example.invalid`,
    "Dream Idle",
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  userId = created.data.user.id;
});

afterAll(async () => {
  await reset();
  await deleteTestUser(userId);
});

it("rests when nothing came in, or everything is read", async () => {
  await reset();
  expect(await hasNothingNew(task(), now)).toBe(true);
  // The order of a run and what a run wrote are nothing new.
  await wrote(daysAgo(0.5), DefaultFolderId.BACKGROUND, ChatMessageRole.USER);
  await changed(daysAgo(0.5), CortexRevisionSource.BACKGROUND);
  expect(await hasNothingNew(task(), now)).toBe(true);

  await wrote(daysAgo(0.4), DefaultFolderId.PRIVATE, ChatMessageRole.USER);
  expect(await hasNothingNew(task(), now)).toBe(false);
  const [item] = (
    await dreamInput(userId, await dreamProgress(userId, now), now)
  ).items;
  await db.insert(cortexDreamPieces).values({
    userId,
    runId: crypto.randomUUID(),
    taskId: "fixture",
    readUntil: item?.at ?? now,
    readUntilId: item?.id ?? crypto.randomUUID(),
    messages: 1,
    files: 0,
    paths: [],
    summary: "Fixture",
    credits: 0,
  });
  expect(await hasNothingNew(task(), now)).toBe(true);
});

it("runs for a message, an answer in a background chat or a changed file", async () => {
  for (const add of [
    () => wrote(daysAgo(0.5), DefaultFolderId.PRIVATE, ChatMessageRole.USER),
    () =>
      wrote(
        daysAgo(0.5),
        DefaultFolderId.BACKGROUND,
        ChatMessageRole.USER,
        true,
      ),
    () => changed(daysAgo(0.5), CortexRevisionSource.USER),
    () => changed(daysAgo(0.5), CortexRevisionSource.SYNC),
    () => changed(daysAgo(0.5), CortexRevisionSource.AI),
  ]) {
    await reset();
    expect(await hasNothingNew(task(), now)).toBe(true);
    await add();
    expect(await hasNothingNew(task(), now)).toBe(false);
  }
});

it("knows the memory run by its own route, too", async () => {
  await reset();
  const run = { routeId: CORTEX_DREAM_RUN_ALIAS, userId, taskInput: {} };
  expect(await hasNothingNew(run, now)).toBe(true);
  await wrote(daysAgo(0.5), DefaultFolderId.PRIVATE, ChatMessageRole.USER);
  expect(await hasNothingNew(run, now)).toBe(false);
});

it("always runs with own instructions, and for skills that work on their own", async () => {
  await reset();
  expect(await hasNothingNew(task({ prompt: "Write me a poem." }), now)).toBe(
    false,
  );
  expect(await hasNothingNew(task({ skill: "hermes-autopilot" }), now)).toBe(
    false,
  );
});
