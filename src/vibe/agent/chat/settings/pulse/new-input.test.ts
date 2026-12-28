import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { NOTHING_NEW } from "next-vibe/tasks/cron/history/constants";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";
import { taskIncidents } from "next-vibe/tasks/watchdog/db";
import { TaskIncidentType } from "next-vibe/tasks/watchdog/enum";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { cortexNodeRevisions } from "../../../cortex/db";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../../../cortex/revisions/enum";
import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { AUTOPILOT_MAX_TURNS, DREAM_DEFAULT_PROMPT } from "./constants";
import { hasNothingNew, type ScheduledRun } from "./new-input";

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-12-28T02:30:00Z");
const daysAgo = (days: number): Date => new Date(now.getTime() - days * DAY);
const taskId = `dream-test-${crypto.randomUUID()}`;
let userId = "";

const task = (input: ScheduledRun["taskInput"] = {}): ScheduledRun => ({
  id: taskId,
  userId,
  taskInput: { skill: "thea-dreamer", prompt: DREAM_DEFAULT_PROMPT, ...input },
});

async function ran(
  startedAt: Date,
  over: Partial<typeof cronTaskExecutions.$inferInsert> = {},
): Promise<void> {
  await db.insert(cronTaskExecutions).values({
    taskId,
    taskName: AI_RUN_ALIAS,
    executionId: crypto.randomUUID(),
    status: CronTaskStatus.COMPLETED,
    priority: CronTaskPriority.LOW,
    startedAt,
    completedAt: new Date(startedAt.getTime() + 60_000),
    config: task().taskInput,
    ...over,
  });
}

async function wrote(
  createdAt: Date,
  rootFolderId: DefaultFolderId,
  role: typeof ChatMessageRole.USER | typeof ChatMessageRole.ERROR,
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
  await db.insert(cortexNodeRevisions).values({
    userId,
    path: "/documents/inbox/fixture.md",
    beforeContent: "",
    afterContent: "Fixture",
    source,
    operation: CortexRevisionOperation.CREATE,
    createdAt,
  });
}

async function reset(): Promise<void> {
  await db.delete(cronTaskExecutions).where(eq(cronTaskExecutions.taskId, taskId));
  await db.delete(taskIncidents).where(eq(taskIncidents.taskId, taskId));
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
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: AI_RUN_ALIAS,
    displayName: "Dreaming",
    schedule: "17 2 * * *",
    category: TaskCategory.SYSTEM,
    priority: CronTaskPriority.LOW,
    enabled: false,
    userId,
  });
});

afterAll(async () => {
  await reset();
  await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
  await deleteTestUser(userId);
});

it("rests when nothing came in since the last run that finished", async () => {
  await reset();
  expect(await hasNothingNew(task(), now)).toBe(false);
  await wrote(daysAgo(2), DefaultFolderId.PRIVATE, ChatMessageRole.USER);
  await ran(daysAgo(1));
  // The order of a run and what a run wrote are nothing new.
  await wrote(daysAgo(0.5), DefaultFolderId.BACKGROUND, ChatMessageRole.USER);
  await changed(daysAgo(0.5), CortexRevisionSource.BACKGROUND);
  await changed(
    new Date(daysAgo(1).getTime() + 30_000),
    CortexRevisionSource.AI,
  );
  expect(await hasNothingNew(task(), now)).toBe(true);
  // A night without a run is not a run to measure from, and stays free.
  await ran(daysAgo(0.2), { result: { outcome: NOTHING_NEW } });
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
    await ran(daysAgo(1));
    expect(await hasNothingNew(task(), now)).toBe(true);
    await add();
    expect(await hasNothingNew(task(), now)).toBe(false);
  }
});

it("does not count a run that was cut off", async () => {
  await reset();
  await ran(daysAgo(3));
  await wrote(daysAgo(2.5), DefaultFolderId.PRIVATE, ChatMessageRole.USER);
  await ran(daysAgo(2), { status: CronTaskStatus.SKIPPED });
  expect(await hasNothingNew(task(), now)).toBe(false);
  // Older releases stored a stopped run as completed.
  await ran(daysAgo(1.5));
  await db.insert(taskIncidents).values({
    taskId,
    taskName: AI_RUN_ALIAS,
    type: TaskIncidentType.BUDGET,
    reason: "Fixture",
    createdAt: new Date(daysAgo(1.5).getTime() + 30_000),
  });
  const threadId = await wrote(
    daysAgo(1),
    DefaultFolderId.BACKGROUND,
    ChatMessageRole.ERROR,
  );
  await ran(daysAgo(1), { result: { threadId } });
  expect(await hasNothingNew(task(), now)).toBe(false);
  await ran(daysAgo(0.5));
  expect(await hasNothingNew(task(), now)).toBe(true);
});

it("runs after its settings changed, with own instructions, and for skills that work on their own", async () => {
  await reset();
  await ran(daysAgo(1));
  expect(await hasNothingNew(task({ maxTurns: 3 }), now)).toBe(false);
  const own = task({ prompt: "Write me a poem." });
  await ran(daysAgo(0.5), { config: own.taskInput });
  expect(await hasNothingNew(own, now)).toBe(false);
  const autopilot = task({
    skill: "hermes-autopilot",
    maxTurns: AUTOPILOT_MAX_TURNS,
  });
  await ran(daysAgo(0.4), { config: autopilot.taskInput });
  expect(await hasNothingNew(autopilot, now)).toBe(false);
});

it("reviews a quiet week once", async () => {
  await reset();
  await ran(daysAgo(9));
  await wrote(daysAgo(8.5), DefaultFolderId.PRIVATE, ChatMessageRole.USER);
  await ran(daysAgo(8));
  expect(await hasNothingNew(task(), daysAgo(2))).toBe(true);
  expect(await hasNothingNew(task(), now)).toBe(false);
  await ran(daysAgo(0.5));
  expect(await hasNothingNew(task(), new Date(now.getTime() + 8 * DAY))).toBe(
    true,
  );
});
