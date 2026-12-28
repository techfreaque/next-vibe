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

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { lastMemoryRun } from "./last-memory-run";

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
