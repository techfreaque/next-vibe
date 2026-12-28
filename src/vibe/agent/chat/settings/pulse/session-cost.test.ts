import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";
import { taskSpendLedger } from "next-vibe/tasks/watchdog/db";
import { SpendKind } from "next-vibe/tasks/watchdog/enum";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { pulseSessionCost } from "./session-cost";

const DAY = 24 * 60 * 60 * 1000;
const first = new Date("2026-12-01T02:00:00Z");
const taskId = `dream-test-${crypto.randomUUID()}`;

async function ran(day: number, amounts: number[]): Promise<void> {
  const startedAt = new Date(first.getTime() + day * DAY);
  await db.insert(cronTaskExecutions).values({
    taskId,
    taskName: AI_RUN_ALIAS,
    executionId: crypto.randomUUID(),
    status: CronTaskStatus.COMPLETED,
    priority: CronTaskPriority.LOW,
    startedAt,
    completedAt: new Date(startedAt.getTime() + 60_000),
    config: {},
  });
  for (const amount of amounts) {
    await db.insert(taskSpendLedger).values({
      taskId,
      kind: SpendKind.MODEL,
      amount,
      createdAt: new Date(startedAt.getTime() + 30_000),
    });
  }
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
  await db.delete(taskSpendLedger).where(eq(taskSpendLedger.taskId, taskId));
  await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
});

it("says nothing before a session was charged", async () => {
  expect(await pulseSessionCost(null)).toBeNull();
  await ran(0, []);
  expect(await pulseSessionCost(taskId)).toBeNull();
});

it("adds up the steps of a session and leaves free sessions out", async () => {
  await ran(1, [4, 6]);
  await ran(2, [20]);
  await ran(3, []);
  expect(await pulseSessionCost(taskId)).toEqual({
    last: 20,
    average: 15,
    sessions: 2,
  });
});

it("averages the last ten charged sessions only", async () => {
  for (let day = 4; day < 14; day++) {
    await ran(day, [5]);
  }
  expect(await pulseSessionCost(taskId)).toEqual({
    last: 5,
    average: 5,
    sessions: 10,
  });
});
