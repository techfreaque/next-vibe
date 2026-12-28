import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";
import { NOTHING_NEW } from "next-vibe/tasks/cron/history/constants";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { AI_RUN_ALIAS } from "../../ai-stream/run/constants";
import { cortexDreamLines, cortexDreamPieces } from "./db";
import { CortexDreamRepository, lastMemoryRun } from "./repository";

const taskId = `dream-test-${crypto.randomUUID()}`;
const night = (day: number): Date => new Date(Date.UTC(2026, 11, day, 2));

async function ran(
  day: number,
  result: Record<string, WidgetData>,
): Promise<void> {
  await db.insert(cronTaskExecutions).values({
    taskId,
    taskName: AI_RUN_ALIAS,
    executionId: crypto.randomUUID(),
    status: CronTaskStatus.COMPLETED,
    priority: CronTaskPriority.LOW,
    startedAt: night(day),
    completedAt: night(day),
    config: {},
    result,
  });
}

beforeAll(async () => {
  await db.insert(cronTasks).values({
    id: taskId,
    shortId: taskId,
    routeId: AI_RUN_ALIAS,
    displayName: "Dreaming",
    schedule: "0 2 * * *",
    category: TaskCategory.SYSTEM,
    priority: CronTaskPriority.LOW,
    taskInput: {},
  });
});

afterAll(async () => {
  await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
});

it("says nothing before the first run and for runs of the old kind", async () => {
  expect(await lastMemoryRun(null)).toBeNull();
  await ran(1, { text: "old kind", creditCost: 3 });
  expect(await lastMemoryRun(taskId)).toBeNull();
});

it("shows the last run that read something, not the quiet nights after it", async () => {
  const run = {
    changeId: crypto.randomUUID(),
    messages: 0,
    files: 1,
    changed: ["/memories/a.md"],
    more: false,
  };
  await ran(2, { text: "done", creditCost: 2.5, memoryRun: run });
  await ran(3, { outcome: NOTHING_NEW });
  await ran(4, {
    text: null,
    creditCost: 0,
    memoryRun: { ...run, changeId: null, files: 0, changed: [] },
  });
  expect(await lastMemoryRun(taskId)).toEqual({
    at: night(2),
    text: "done",
    credits: 2.5,
    run,
  });
});

it("shows what a killed run had finished, until the next one ends", async () => {
  const created = await createTestUser(`${taskId}@example.com`);
  if (!created.success) {
    expect.unreachable(created.message);
  }
  const userId = created.data.user.id;
  try {
    const runId = crypto.randomUUID();
    const piece = (
      minute: number,
      summary: string,
      paths: string[],
    ): typeof cortexDreamPieces.$inferInsert => ({
      userId,
      runId,
      taskId,
      readUntil: new Date(Date.UTC(2026, 11, 5, 1, minute)),
      readUntilId: crypto.randomUUID(),
      createdAt: new Date(Date.UTC(2026, 11, 5, 2, minute)),
      messages: 40,
      files: 1,
      paths,
      summary,
      credits: 3,
    });
    await db
      .insert(cortexDreamPieces)
      .values([
        piece(1, "Garden.", ["/memories/a.md", "/memories/b.md"]),
        piece(2, "", ["/memories/b.md"]),
      ]);
    expect(await lastMemoryRun(taskId)).toEqual({
      at: new Date(Date.UTC(2026, 11, 5, 2, 1)),
      text: "Garden.",
      credits: 6,
      run: {
        changeId: runId,
        messages: 80,
        files: 2,
        changed: ["/memories/a.md", "/memories/b.md"],
        more: true,
      },
    });
    // What the person decided since then is what the page shows.
    const line = {
      id: crypto.randomUUID(),
      text: "Meters are read on 9 January.",
      source: "According to a mail",
      path: null,
      doubt: false,
      target: "/memories/a.md",
      state: "fact" as const,
    };
    await db.insert(cortexDreamLines).values({ ...line, userId, runId });
    expect((await lastMemoryRun(taskId))?.run.lines).toEqual([line]);
    const next = {
      changeId: null,
      messages: 3,
      files: 0,
      changed: [],
      more: false,
    };
    await ran(6, { text: null, creditCost: 1, memoryRun: next });
    expect((await lastMemoryRun(taskId))?.run).toEqual(next);

    // Everyone gets the run of their own task only.
    const { user } = created.data;
    expect(await CortexDreamRepository.last(user)).toEqual({
      success: true,
      data: { last: null },
    });
    await db.update(cronTasks).set({ userId }).where(eq(cronTasks.id, taskId));
    const own = await CortexDreamRepository.last(user);
    expect(own.success && own.data.last?.run).toEqual(next);
  } finally {
    await deleteTestUser(userId);
  }
}, 60_000);
