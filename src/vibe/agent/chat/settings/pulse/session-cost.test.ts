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
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { cortexDreamPieces } from "../../../cortex/dream/db";
import { dreamNightCost, pulseSessionCost } from "./session-cost";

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
    usual: 15,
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
    usual: 5,
    sessions: 10,
  });
});

it("counts the pieces of a memory run night by night, and none of the old kind", async () => {
  expect(await dreamNightCost(null)).toBeNull();
  expect(await dreamNightCost(taskId)).toBeNull();
  const account = await createTestUser(
    `night-cost-${crypto.randomUUID()}@example.com`,
  );
  if (!account.success) {
    return expect.unreachable(account.message);
  }
  const { id: userId } = account.data.user;
  try {
    // Oldest first. The free night says nothing about the price of a paid one.
    const nights = [[2], [30, 10], [3, 1], [0]];
    let minute = 0;
    for (const costs of nights) {
      const runId = crypto.randomUUID();
      for (const credits of costs) {
        const at = new Date(first.getTime() + (minute += 1) * 60_000);
        await db.insert(cortexDreamPieces).values({
          userId,
          runId,
          taskId,
          readUntil: at,
          readUntilId: crypto.randomUUID(),
          messages: 1,
          files: 0,
          paths: [],
          summary: "",
          credits,
          documents: [],
          createdAt: at,
        });
      }
    }
    // From before documents had requests of their own: priced differently.
    const old = new Date(first.getTime() + (minute += 1) * 60_000);
    await db.insert(cortexDreamPieces).values({
      userId,
      runId: crypto.randomUUID(),
      taskId,
      readUntil: old,
      readUntilId: crypto.randomUUID(),
      messages: 1,
      files: 0,
      paths: [],
      summary: "",
      credits: 500,
      createdAt: old,
    });
    expect(await dreamNightCost(taskId)).toEqual({
      last: 4,
      average: 46 / 3,
      usual: 4,
      sessions: 3,
    });
  } finally {
    await deleteTestUser(userId);
  }
}, 60_000);
