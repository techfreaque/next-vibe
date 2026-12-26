/**
 * 2026-12-11 hardening: await-task returns a task's last stored result and
 * then deletes the row. A customer must never reach a scheduled system job
 * (owner NULL, a fixed id) or another account's dispatched call.
 *
 * Runs against the Atlas dev database (rows are removed in afterAll).
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";

import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { Platform } from "../../platforms/platforms";
import { cronTaskExecutions, cronTasks } from "../../tasks/cron/db";
import {
  CronTaskPriority,
  CronTaskStatus,
  TaskCategory,
  TaskOutputMode,
} from "../../tasks/enum";
import { PendingCalls } from "../repository/pending-calls";
import { scopedTranslation } from "./i18n";
import { AwaitTaskRepository, isDispatchedTaskId } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const suffix = crypto.randomUUID().slice(0, 8);
const systemTaskId = `secaudit-system-job-${suffix}`;
const ownerlessDispatchId = `local-bg-secaudit-${suffix}`;

const customer: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};

function taskRow(id: string): typeof cronTasks.$inferInsert {
  return {
    id,
    shortId: id,
    routeId: "secaudit-test",
    displayName: id,
    category: TaskCategory.SYSTEM,
    schedule: "* * * * *",
    priority: CronTaskPriority.HIGH,
    enabled: false,
    runOnce: true,
    lastExecutionStatus: CronTaskStatus.COMPLETED,
    taskInput: {},
    outputMode: TaskOutputMode.STORE_ONLY,
    notificationTargets: [],
    tags: [],
    userId: null,
  };
}

async function awaitAs(taskId: string): ReturnType<
  typeof AwaitTaskRepository.awaitTask
> {
  return AwaitTaskRepository.awaitTask(
    { taskId },
    customer,
    logger,
    t,
    makeHeadlessContext(undefined, undefined, "UTC"),
    Platform.AI,
  );
}

async function remainingIds(): Promise<string[]> {
  const rows = await db
    .select({ id: cronTasks.id })
    .from(cronTasks)
    .where(inArray(cronTasks.id, [systemTaskId, ownerlessDispatchId]));
  return rows.map((row) => row.id).toSorted();
}

beforeAll(async () => {
  await db
    .insert(cronTasks)
    .values([taskRow(systemTaskId), taskRow(ownerlessDispatchId)]);
});

afterAll(async () => {
  await db
    .delete(cronTaskExecutions)
    .where(
      inArray(cronTaskExecutions.taskId, [systemTaskId, ownerlessDispatchId]),
    );
  await db
    .delete(cronTasks)
    .where(inArray(cronTasks.id, [systemTaskId, ownerlessDispatchId]));
});

describe("await-task ownership", () => {
  it.each(["thread", "headless"])(
    "delivers the worker's terminal timeout to a %s caller",
    async (caller) => {
      const taskId = `local-wu-timeout-${caller}-${suffix}`;
      await db.insert(cronTasks).values({
        ...taskRow(taskId),
        lastExecutionStatus: CronTaskStatus.RUNNING,
      });
      const wait = spyOn(PendingCalls, "waitForTaskCompletion")
        .mockImplementationOnce(async () => {
          await db.insert(cronTaskExecutions).values({
            taskId,
            taskName: "secaudit-test",
            executionId: taskId,
            status: CronTaskStatus.TIMEOUT,
            startedAt: new Date(),
            priority: CronTaskPriority.HIGH,
            config: {},
            result: { statusDetail: "fixture: worker deadline reached" },
          });
          await db
            .update(cronTasks)
            .set({ lastExecutionStatus: CronTaskStatus.TIMEOUT })
            .where(eq(cronTasks.id, taskId));
          return { status: CronTaskStatus.TIMEOUT };
        })
        .mockRejectedValue(new Error("Waited again after a terminal timeout"));
      try {
        const context = makeHeadlessContext(
          undefined,
          caller === "thread" ? crypto.randomUUID() : undefined,
          "UTC",
        );
        if (caller === "thread") {
          context.currentToolMessageId = crypto.randomUUID();
        }
        const result = await AwaitTaskRepository.awaitTask(
          { taskId },
          { ...customer, roles: [UserPermissionRole.ADMIN] },
          logger,
          t,
          context,
          Platform.AI,
        );
        expect(result).toMatchObject({
          success: true,
          data: {
            status: CronTaskStatus.TIMEOUT,
            waiting: false,
            result: { statusDetail: "fixture: worker deadline reached" },
          },
        });
        expect(wait).toHaveBeenCalledTimes(1);
      } finally {
        wait.mockRestore();
        await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
      }
    },
  );

  it("only treats dispatch-created ids as awaitable", () => {
    expect(isDispatchedTaskId("local-bg-functions-execute-tool-1-ab12cd")).toBe(
      true,
    );
    expect(isDispatchedTaskId("escalated-1700000000000-ab12cd")).toBe(true);
    expect(isDispatchedTaskId("finance-margin-guard")).toBe(false);
  });

  it("refuses a scheduled system job and leaves it in place", async () => {
    const result = await awaitAs(systemTaskId);
    expect(result.success).toBe(false);
    expect(result.success ? null : result.errorType.errorCode).toBe(
      ErrorResponseTypes.NOT_FOUND.errorCode,
    );
    expect(await remainingIds()).toContain(systemTaskId);
  });

  it("refuses a dispatched call without an owner", async () => {
    const result = await awaitAs(ownerlessDispatchId);
    expect(result.success).toBe(false);
    expect(result.success ? null : result.errorType.errorCode).toBe(
      ErrorResponseTypes.FORBIDDEN.errorCode,
    );
    // Names the reason, never the bare generic "Forbidden" label.
    expect(result.success ? null : result.message).toContain(
      "belongs to another user",
    );
    expect(await remainingIds()).toContain(ownerlessDispatchId);
  });

  it("deleteTerminalTaskRows deletes terminal rows but leaves a running task intact", async () => {
    const runningId = `local-wu-running-${suffix}`;
    const completedId = `local-wu-completed-${suffix}`;
    await db.insert(cronTasks).values([
      {
        ...taskRow(runningId),
        lastExecutionStatus: CronTaskStatus.RUNNING,
      },
      {
        ...taskRow(completedId),
        lastExecutionStatus: CronTaskStatus.COMPLETED,
      },
    ]);
    try {
      await AwaitTaskRepository.deleteTerminalTaskRows(runningId);
      await AwaitTaskRepository.deleteTerminalTaskRows(completedId);
      const rows = await db
        .select({ id: cronTasks.id })
        .from(cronTasks)
        .where(inArray(cronTasks.id, [runningId, completedId]));
      expect(rows.map((r) => r.id)).toEqual([runningId]);
    } finally {
      await db
        .delete(cronTasks)
        .where(inArray(cronTasks.id, [runningId, completedId]));
    }
  });
});
