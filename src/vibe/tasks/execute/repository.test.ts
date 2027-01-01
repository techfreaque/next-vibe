/**
 * Run now: a refusal the caller must resolve (out of credits, no access, bad
 * input) answers the same on every retry. Prod 2026-12-14: a manual dream run
 * hit the free daily cap, retried 3x over 90 s and answered 500 "Failed to
 * execute task" instead of the cap message.
 */

import { afterAll, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "../../platforms/platforms";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
} from "next-vibe/tasks/enum";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { TASK_EXECUTE_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";
import { TaskExecuteRepository } from "./repository";

const taskId = crypto.randomUUID();

afterAll(async () => {
  await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
});

test("a 4xx from the task's route is passed through at once, not retried into a 500", async () => {
  const admin = await resolveTestAdminUser();
  // The task runs execute-task itself on a task id that does not exist: its
  // handler answers 404 on every attempt.
  await db.insert(cronTasks).values({
    id: taskId,
    userId: null,
    shortId: taskId.slice(0, 8),
    routeId: TASK_EXECUTE_ALIAS,
    displayName: "Fixture refusal",
    category: TaskCategory.MAINTENANCE,
    priority: CronTaskPriority.LOW,
    schedule: "0 0 1 1 *",
    enabled: false,
    retries: 3,
    retryDelay: 60_000,
    taskInput: { taskId: crypto.randomUUID() },
  });
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const startedAt = Date.now();
  const result = await TaskExecuteRepository.executeTask(
    { taskId },
    admin,
    defaultLocale,
    createEndpointLogger(false, defaultLocale),
    t,
    new AbortController().signal,
    { platform: Platform.CLI, toolExecutionContext: {} },
  );
  expect(Date.now() - startedAt).toBeLessThan(30_000);
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
  }
  const [row] = await db
    .select({ status: cronTasks.lastExecutionStatus })
    .from(cronTasks)
    .where(eq(cronTasks.id, taskId));
  expect(row?.status).toBe(CronTaskStatus.FAILED);
}, 60_000);
