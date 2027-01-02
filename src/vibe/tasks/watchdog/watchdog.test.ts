/**
 * Task watchdog - integration tests (real DB).
 *
 * - A task over the duration cap is stopped with a TIMEOUT incident.
 * - A loop over the turn ceiling is cancelled with a LOOP incident.
 * - A run held by this process is actually aborted (not just its row).
 * - A budget cap blocks the next billed step with BUDGET_EXCEEDED.
 */

import "server-only";

import { eq, inArray, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterAll, describe, expect, it, vi } from "vitest";

import { AbortReason } from "../../agent/ai-stream/repository/run-state/constants";
import { chatMessages, chatThreads } from "../../agent/chat/db";
import { ChatMessageRole } from "../../agent/chat/enum";
import { DefaultFolderId } from "../../core/execution-context";
import { cronTaskExecutions, cronTasks } from "../cron/db";
import {
  isOrphanedOnThisNode,
  TASK_RUN_NODE_PREFIX,
  TASK_RUN_OWNER,
} from "../cron/run-owner";
import { CronTaskPriority, CronTaskStatus, TaskCategory } from "../enum";
import { TASK_WATCHDOG_CONFIG } from "./config";
import { taskBudgetCaps, taskIncidents, taskSpendLedger } from "./db";
import {
  BudgetScope,
  SpendKind,
  TaskIncidentType,
} from "./enum";
import { TaskGuard } from "./guard";
import { RunningTaskRegistry } from "./registry";
import { TaskWatchdogRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const user = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-0000000000dd",
  roles: [],
};
const stamp = Date.now();
const MINUTE_MS = 60_000;
const created: string[] = [];

async function insertRunningTask(
  suffix: string,
  opts: {
    startedMinutesAgo: number;
    timeoutMs?: number;
    tags?: string[];
    runOwner?: string;
    runOnce?: boolean;
  },
): Promise<string> {
  const id = `wd-test-${suffix}-${stamp}`;
  const startedAt = new Date(Date.now() - opts.startedMinutesAgo * MINUTE_MS);
  await db.insert(cronTasks).values({
    id,
    shortId: id,
    routeId: "wd-test-route",
    displayName: `Watchdog test ${suffix}`,
    category: TaskCategory.SYSTEM,
    schedule: "0 0 1 1 *",
    priority: CronTaskPriority.LOW,
    enabled: false,
    timeout: opts.timeoutMs ?? 60_000,
    tags: opts.tags ?? [],
    lastExecutionStatus: CronTaskStatus.RUNNING,
    runStartedAt: startedAt,
    runOwner: opts.runOwner ?? null,
    runOnce: opts.runOnce ?? false,
  });
  created.push(id);
  return id;
}

async function incidentsFor(
  taskId: string,
): Promise<(typeof taskIncidents.$inferSelect)[]> {
  return db
    .select()
    .from(taskIncidents)
    .where(eq(taskIncidents.taskId, taskId));
}

async function statusOf(taskId: string): Promise<string | null> {
  const [row] = await db
    .select({ status: cronTasks.lastExecutionStatus })
    .from(cronTasks)
    .where(eq(cronTasks.id, taskId));
  return row?.status ?? null;
}

async function addSteps(
  taskId: string,
  kind: typeof SpendKind.MODEL | typeof SpendKind.TOOL,
  count: number,
  amount: number,
): Promise<void> {
  await db.insert(taskSpendLedger).values(
    Array.from({ length: count }, () => ({
      taskId,
      goal: null,
      threadId: null,
      kind,
      amount,
    })),
  );
}

afterAll(async () => {
  if (created.length === 0) {
    return;
  }
  await db.delete(taskIncidents).where(inArray(taskIncidents.taskId, created));
  await db
    .delete(taskSpendLedger)
    .where(inArray(taskSpendLedger.taskId, created));
  await db.delete(taskBudgetCaps).where(eq(taskBudgetCaps.key, `wd-test-cap-${stamp}`));
  await db.delete(cronTasks).where(inArray(cronTasks.id, created));
});

describe("task watchdog sweep", () => {
  it("reports the watchdog ceiling for a legacy local async task", async () => {
    const taskId = await insertRunningTask("legacy-local-async", {
      startedMinutesAgo: TASK_WATCHDOG_CONFIG.maxDurationMs.default / MINUTE_MS + 1,
      timeoutMs: 300_000,
      tags: ["local", "detach"],
    });
    const result = await TaskGuard.check(taskId, logger);
    expect(result).toMatchObject({ ok: false, incidentType: TaskIncidentType.TIMEOUT });
    const [incident] = await incidentsFor(taskId);
    expect(incident?.metadata).toMatchObject({
      configuredTimeoutMs: null,
      localAsyncMode: "detach",
      maxDurationMs: TASK_WATCHDOG_CONFIG.maxDurationMs.default,
    });
    // Keep this duration fixture out of the later sweep tests.
    await db
      .update(cronTasks)
      .set({ lastExecutionStatus: CronTaskStatus.TIMEOUT })
      .where(eq(cronTasks.id, taskId));
  });

  it("opens one timeout alert across concurrent checks of the same run", async () => {
    const taskId = await insertRunningTask("concurrent-duration", {
      startedMinutesAgo: TASK_WATCHDOG_CONFIG.maxDurationMs.default / MINUTE_MS + 5,
    });
    const alerts: string[] = [];
    const capture = { ...logger, error: (message: string): void => { alerts.push(message); } };
    const [before, after] = await Promise.all([
      TaskGuard.beforeModelDispatch({ taskId, accruedModelCredits: 1, threadId: crypto.randomUUID() }, capture),
      TaskGuard.check(taskId, capture, new Date(), "sweep"),
    ]);
    expect(before).toMatchObject({ ok: false, incidentType: TaskIncidentType.TIMEOUT });
    expect(after).toMatchObject({ ok: false, incidentType: TaskIncidentType.TIMEOUT });
    expect(await incidentsFor(taskId)).toHaveLength(1);
    expect(alerts).toEqual([expect.stringContaining("[TaskWatchdog] timeout")]);
    await db
      .update(cronTasks)
      .set({
        runStartedAt: new Date(Date.now() - TASK_WATCHDOG_CONFIG.maxDurationMs.default - MINUTE_MS),
      })
      .where(eq(cronTasks.id, taskId));
    await TaskGuard.check(taskId, capture);
    expect(await incidentsFor(taskId)).toHaveLength(2);
    expect(alerts).toHaveLength(2);
  });

  it("keeps a long run that is still billing steps", async () => {
    const taskId = await insertRunningTask("long-progressing", {
      startedMinutesAgo: TASK_WATCHDOG_CONFIG.maxDurationMs.default / MINUTE_MS + 5,
    });
    const verdict = await TaskGuard.afterBilledStep(
      { taskId, threadId: null, kind: SpendKind.MODEL, amount: 1 },
      logger,
    );
    expect(verdict).toEqual({ ok: true });
    expect(
      await TaskGuard.beforeModelDispatch({ taskId, accruedModelCredits: 1, threadId: crypto.randomUUID() }, logger),
    ).toEqual({ ok: true });
    expect(await incidentsFor(taskId)).toHaveLength(0);
    await db
      .update(cronTasks)
      .set({ lastExecutionStatus: CronTaskStatus.COMPLETED, runStartedAt: null })
      .where(eq(cronTasks.id, taskId));
  });

  it("keeps a task without a bill while its chat still changes, and stops it once the chat is silent", async () => {
    const limitMs = TASK_WATCHDOG_CONFIG.maxDurationMs.default;
    const threadId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: threadId,
      title: "Watchdog test",
      rootFolderId: DefaultFolderId.BACKGROUND,
    });
    await db.insert(chatMessages).values({
      id: messageId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      isAI: true,
      createdAt: new Date(Date.now() - 2 * limitMs),
    });
    try {
      const id = await insertRunningTask("alive", {
        startedMinutesAgo: (2 * limitMs) / MINUTE_MS,
        runOnce: true,
      });
      await TaskGuard.nameThread(id, threadId, logger);
      expect(await TaskGuard.check(id, logger)).toEqual({ ok: true });
      await db
        .update(chatMessages)
        .set({ updatedAt: new Date(Date.now() - 2 * limitMs) })
        .where(eq(chatMessages.id, messageId));
      expect(await TaskGuard.check(id, logger)).toMatchObject({
        ok: false,
        incidentType: TaskIncidentType.TIMEOUT,
      });
      await db
        .update(cronTasks)
        .set({ lastExecutionStatus: CronTaskStatus.COMPLETED })
        .where(eq(cronTasks.id, id));
    } finally {
      await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
    }
  });

  it("counts work moved out of a chat, never stops it by a limit, and finds its chat for a cancel", async () => {
    const threadId = crypto.randomUUID();
    const goal = TASK_WATCHDOG_CONFIG.movedFromChatGoal;
    const tags = [
      "wakeup",
      "local",
      `${TASK_WATCHDOG_CONFIG.goalTagPrefix}${goal}`,
      `${TASK_WATCHDOG_CONFIG.threadTagPrefix}${threadId}`,
    ];
    const id = await insertRunningTask("moved", { startedMinutesAgo: 60, tags });
    const before = await TaskGuard.daySpend(new Date());
    expect(
      await TaskGuard.afterBilledStep(
        { taskId: id, threadId: null, kind: SpendKind.MODEL, amount: 500 },
        logger,
      ),
    ).toEqual({ ok: true });
    await addSteps(id, SpendKind.TOOL, 250, 0);
    expect(
      await TaskGuard.beforeModelDispatch(
        { taskId: id, accruedModelCredits: 500, threadId },
        logger,
      ),
    ).toEqual({ ok: true });
    await TaskWatchdogRepository.sweep(user, logger);
    expect(await statusOf(id)).toBe(CronTaskStatus.RUNNING);
    expect(await incidentsFor(id)).toHaveLength(0);

    const since = new Date(Date.now() - 2 * 60 * MINUTE_MS);
    expect(await TaskGuard.runStats(id, since)).toMatchObject({
      turns: 1,
      toolCalls: 250,
      spend: 500,
    });
    expect(await TaskGuard.daySpend(new Date())).toBe(before);
    expect(await TaskGuard.taskThreadIds(id, since, tags)).toEqual([threadId]);
  });

  it("ends no chat helper by a credit cap and keeps it out of the day cap", async () => {
    const id = await insertRunningTask("helper", {
      startedMinutesAgo: 1,
      tags: [
        "detach",
        "local",
        `${TASK_WATCHDOG_CONFIG.goalTagPrefix}${TASK_WATCHDOG_CONFIG.chatHelperGoal}`,
      ],
    });
    const before = await TaskGuard.daySpend(new Date());
    const over = TASK_WATCHDOG_CONFIG.budgetDefaults.perDayCredits + 1;
    expect(
      await TaskGuard.afterBilledStep(
        { taskId: id, threadId: null, kind: SpendKind.MODEL, amount: over },
        logger,
      ),
    ).toEqual({ ok: true });
    expect(await incidentsFor(id)).toHaveLength(0);
    expect(await TaskGuard.daySpend(new Date())).toBe(before);
  });

  it("stops a task past its duration cap with a TIMEOUT incident", async () => {
    const limitMin = TASK_WATCHDOG_CONFIG.maxDurationMs.default / MINUTE_MS;
    const taskId = await insertRunningTask("duration", {
      startedMinutesAgo: limitMin + 5,
    });

    const result = await TaskWatchdogRepository.sweep(user, logger);
    expect(result.success).toBe(true);

    expect(await statusOf(taskId)).toBe(CronTaskStatus.TIMEOUT);
    const incidents = await incidentsFor(taskId);
    expect(incidents).toHaveLength(1);
    expect(incidents[0].type).toBe(TaskIncidentType.TIMEOUT);
    expect(incidents[0].reason).toContain("limit");
    expect(incidents[0].resolvedAt).toBeNull();
    expect(incidents[0].metadata).toMatchObject({
      checkPhase: "sweep",
      ageMs: expect.any(Number),
      maxDurationMs: TASK_WATCHDOG_CONFIG.maxDurationMs.default,
      configuredTimeoutMs: 60_000,
      lastBilledStepAgeMs: null,
    });

    // orphan (no process holds it): the sweep wrote the history row itself
    const history = await db
      .select()
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, taskId));
    expect(history).toHaveLength(1);
    expect(history[0].status).toBe(CronTaskStatus.TIMEOUT);
    expect(history[0].triggeredBy).toBe("task-watchdog");
  });

  it("leaves a healthy running task alone", async () => {
    const taskId = await insertRunningTask("healthy", { startedMinutesAgo: 1 });
    await addSteps(taskId, SpendKind.MODEL, 3, 0.5);
    await TaskWatchdogRepository.sweep(user, logger);
    expect(await statusOf(taskId)).toBe(CronTaskStatus.RUNNING);
    expect(await incidentsFor(taskId)).toHaveLength(0);
  });

  it("cancels a loop over the turn ceiling and aborts the local run", async () => {
    const taskId = await insertRunningTask("turns", { startedMinutesAgo: 2 });
    await addSteps(
      taskId,
      SpendKind.MODEL,
      TASK_WATCHDOG_CONFIG.loopCeilings.maxTurns + 1,
      0,
    );
    const controller = new AbortController();
    RunningTaskRegistry.register(taskId, controller, "test-task");

    await TaskWatchdogRepository.sweep(user, logger);

    expect(controller.signal.aborted).toBe(true);
    expect(RunningTaskRegistry.unregister(taskId, controller)).toContain(
      "turns",
    );
    expect(await statusOf(taskId)).toBe(CronTaskStatus.CANCELLED);
    const incidents = await incidentsFor(taskId);
    expect(incidents.map((i) => i.type)).toEqual([TaskIncidentType.LOOP]);
  });
});

describe("task budget guard", () => {
  it("blocks the next billed step once the per-task cap is hit", async () => {
    const taskId = await insertRunningTask("budget", { startedMinutesAgo: 1 });
    await db.insert(taskBudgetCaps).values({
      scope: BudgetScope.TASK,
      key: taskId,
      maxCredits: 5,
    });

    const under = await TaskGuard.afterBilledStep(
      { taskId, threadId: null, kind: SpendKind.MODEL, amount: 2 },
      logger,
    );
    expect(under.ok).toBe(true);

    const over = await TaskGuard.afterBilledStep(
      { taskId, threadId: null, kind: SpendKind.MODEL, amount: 3 },
      logger,
    );
    expect(over.ok).toBe(false);
    if (!over.ok) {
      expect(over.abortReason).toBe(AbortReason.BUDGET_EXCEEDED);
      expect(over.incidentType).toBe(TaskIncidentType.BUDGET);
    }

    // preflight of the next run is blocked too
    const preflight = await TaskGuard.check(taskId, logger);
    expect(preflight.ok).toBe(false);

    const incidents = await incidentsFor(taskId);
    expect(incidents.map((i) => i.type)).toEqual([TaskIncidentType.BUDGET]);

    await db.delete(taskBudgetCaps).where(eq(taskBudgetCaps.key, taskId));
  });

  it("stops a step that crosses the tool-call ceiling as a LOOP", async () => {
    const taskId = await insertRunningTask("tools", { startedMinutesAgo: 1 });
    await addSteps(
      taskId,
      SpendKind.TOOL,
      TASK_WATCHDOG_CONFIG.loopCeilings.maxToolCalls,
      0,
    );
    const verdict = await TaskGuard.afterBilledStep(
      { taskId, threadId: null, kind: SpendKind.TOOL, amount: 0 },
      logger,
    );
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) {
      expect(verdict.abortReason).toBe(AbortReason.TASK_WATCHDOG);
      expect(verdict.incidentType).toBe(TaskIncidentType.LOOP);
    }
  });
});

describe("boot recovery of runs whose process ended", () => {
  // Liveness is injected: only the fake identities below read as dead, so
  // real RUNNING rows of the dev server on this host are never judged dead.
  const deadIdentity = `dead-boot:${String(stamp)}:1`;
  const probe = (identity: string): boolean => identity !== deadIdentity;

  it("recovers a dead owner on the scheduled sweep after boot discovery fails", async () => {
    const id = await insertRunningTask("orphan-discovery-failed", {
      startedMinutesAgo: 0,
      runOwner: `${TASK_RUN_NODE_PREFIX}${deadIdentity}`,
    });
    const error = vi.fn<typeof logger.error>();
    const info = vi.fn<typeof logger.info>();
    const recoveryLogger = { ...logger, error, info };
    await db.execute(sql`ALTER TABLE cron_tasks RENAME TO unavailable_cron_tasks`);
    try {
      expect(
        await TaskWatchdogRepository.recoverOrphanedRuns(user, recoveryLogger),
      ).toBe(0);
    } finally {
      await db.execute(sql`ALTER TABLE unavailable_cron_tasks RENAME TO cron_tasks`);
    }
    expect(await statusOf(id)).toBe(CronTaskStatus.RUNNING);
    expect(error).toHaveBeenCalledWith(
      "[TaskWatchdog] Boot recovery of orphaned runs failed",
      expect.objectContaining({ databaseCode: "42P01", retrying: false }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain("cron_tasks");
    expect((await TaskWatchdogRepository.sweep(user, recoveryLogger)).success).toBe(true);
    expect(await statusOf(id)).toBe(CronTaskStatus.FAILED);
    expect(info).toHaveBeenCalledWith(
      "[TaskWatchdog] Boot recovery completed on retry",
      { recovered: 1 },
    );
    expect((await TaskWatchdogRepository.sweep(user, recoveryLogger)).success).toBe(true);
    expect(
      info.mock.calls.filter(([message]) =>
        message === "[TaskWatchdog] Boot recovery completed on retry"
      ),
    ).toHaveLength(1);
    expect((await incidentsFor(id)).map(({ type }) => type)).toEqual([
      TaskIncidentType.WATCHDOG_CANCEL,
    ]);
  });

  it("stops this node's run whose process is gone, at once", async () => {
    const id = await insertRunningTask("orphan-own-node", {
      startedMinutesAgo: 1,
      runOwner: `${TASK_RUN_NODE_PREFIX}${deadIdentity}`,
    });
    const recovered = await TaskWatchdogRepository.recoverOrphanedRuns(
      user,
      logger,
      new Date(),
      probe,
    );
    expect(recovered).toBeGreaterThanOrEqual(1);
    expect(await statusOf(id)).toBe(CronTaskStatus.FAILED);
    const incidents = await incidentsFor(id);
    expect(incidents.map((i) => i.type)).toEqual([
      TaskIncidentType.WATCHDOG_CANCEL,
    ]);
    const [history] = await db
      .select({ status: cronTaskExecutions.status })
      .from(cronTaskExecutions)
      .where(eq(cronTaskExecutions.taskId, id));
    expect(history?.status).toBe(CronTaskStatus.FAILED);
  });

  it("never touches another node's run, a live process or this process", async () => {
    const otherNode = await insertRunningTask("orphan-other-node", {
      startedMinutesAgo: 1,
      runOwner: `another-node-${String(stamp)}|${deadIdentity}`,
    });
    const liveProcess = await insertRunningTask("orphan-live", {
      startedMinutesAgo: 1,
      runOwner: `${TASK_RUN_NODE_PREFIX}live-boot:${String(stamp)}:2`,
    });
    const thisProcess = await insertRunningTask("orphan-self", {
      startedMinutesAgo: 1,
      runOwner: TASK_RUN_OWNER,
    });
    const unowned = await insertRunningTask("orphan-unowned", {
      startedMinutesAgo: 1,
    });
    await TaskWatchdogRepository.recoverOrphanedRuns(
      user,
      logger,
      new Date(),
      probe,
    );
    for (const id of [otherNode, liveProcess, thisProcess, unowned]) {
      expect(await statusOf(id)).toBe(CronTaskStatus.RUNNING);
    }
    // This process's own claim is never judged, whatever a probe says.
    expect(isOrphanedOnThisNode(TASK_RUN_OWNER, () => false)).toBe(false);
    expect(
      isOrphanedOnThisNode(`another-node|${deadIdentity}`, () => false),
    ).toBe(false);
    expect(
      isOrphanedOnThisNode(`${TASK_RUN_NODE_PREFIX}${deadIdentity}`, probe),
    ).toBe(true);
  });
});
