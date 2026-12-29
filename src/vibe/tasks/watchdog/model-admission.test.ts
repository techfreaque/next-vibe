import { afterEach, expect, mock, spyOn, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AbortReason } from "../../agent/ai-stream/repository/run-state/constants";
import { BudgetScope, TaskIncidentType } from "./enum";

const task = {
  routeId: "ai-run",
  tags: ["goal:fixture"],
  timeout: null,
  runStartedAt: new Date(),
};

mock.module("../../database", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({ limit: () => Promise.resolve([task]) }),
      }),
    }),
  },
}));

const logger: EndpointLogger = {
  error: mock(),
  warn: mock(),
  info: mock(),
  debug: mock(),
  vibe: mock(),
  isDebugEnabled: false,
};

afterEach(() => {
  mock.restore();
  globalThis.__vibeTaskInFlightModelSpend?.clear();
});

const caps = [
  { scope: BudgetScope.TASK, key: "fixture-task" },
  { scope: BudgetScope.GOAL, key: "fixture" },
  { scope: BudgetScope.DAY, key: "global" },
] as const;

test.each(caps)("combines billed and accrued credits at the $scope cap", async (cap) => {
  const { TaskGuard } = await import("./guard");
  spyOn(TaskGuard, "loadCaps").mockResolvedValue(
    caps.map((row) => ({
      ...row,
      maxCredits: row.scope === cap.scope ? 100 : 200,
    })),
  );
  // The ledger already contains the compactions and billed tools.
  spyOn(TaskGuard, "runStats").mockResolvedValue({
    turns: 12,
    toolCalls: 9,
    spend: 60,
    lastBilledAt: new Date(),
  });
  spyOn(TaskGuard, "goalSpend").mockResolvedValue(60);
  spyOn(TaskGuard, "daySpend").mockResolvedValue(60);
  const insertSpend = spyOn(TaskGuard, "recordSpend");
  const incident = spyOn(TaskGuard, "recordIncident").mockResolvedValue({
    success: true,
    data: null,
  });
  const taskId = "fixture-task";

  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 39, threadId: "fixture-thread" },
      logger,
    ),
  ).toEqual({ ok: true });
  expect(incident).not.toHaveBeenCalled();

  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 40, threadId: "fixture-thread" },
      logger,
    ),
  ).toMatchObject({
    ok: false,
    abortReason: AbortReason.BUDGET_EXCEEDED,
    incidentType: TaskIncidentType.BUDGET,
  });
  expect(incident).toHaveBeenCalledWith(
    expect.objectContaining({
      metadata: expect.objectContaining({
        scope: cap.scope,
        cap: 100,
        spent: 100,
        accruedModelCredits: 40,
        billedStepCredits: null,
        enforcementPhase: "before-model-dispatch",
      }),
    }),
    logger,
  );
  expect(insertSpend).not.toHaveBeenCalled();
});

test.each([Number.NaN, Number.POSITIVE_INFINITY, -1])(
  "fails closed with invalid accrued model credit input %p",
  async (accruedModelCredits) => {
    const { TaskGuard } = await import("./guard");
    const loadCaps = spyOn(TaskGuard, "loadCaps");
    expect(
      await TaskGuard.beforeModelDispatch(
        { taskId: "fixture-task", accruedModelCredits, threadId: "fixture-thread" },
        logger,
      ),
    ).toMatchObject({
      ok: false,
      abortReason: AbortReason.TASK_WATCHDOG,
    });
    expect(loadCaps).not.toHaveBeenCalled();
  },
);

test("does not start a step whose prompt alone passes the cap", async () => {
  // Prod 2026-12-24 qHqkswMx: 71 of 100 credits spent, the next step was
  // admitted without a look at its price.
  const { TaskGuard } = await import("./guard");
  spyOn(TaskGuard, "loadCaps").mockResolvedValue([
    { scope: BudgetScope.TASK, key: "fixture-task", maxCredits: 100 },
  ]);
  spyOn(TaskGuard, "runStats").mockResolvedValue({
    turns: 2,
    toolCalls: 0,
    spend: 37,
    lastBilledAt: new Date(),
  });
  spyOn(TaskGuard, "goalSpend").mockResolvedValue(37);
  spyOn(TaskGuard, "daySpend").mockResolvedValue(37);
  const incident = spyOn(TaskGuard, "recordIncident").mockResolvedValue({
    success: true,
    data: null,
  });
  const step = {
    taskId: "fixture-task",
    accruedModelCredits: 34,
    threadId: "fixture-thread",
  };
  expect(
    await TaskGuard.beforeModelDispatch(
      { ...step, nextStepMinCredits: 29 },
      logger,
    ),
  ).toEqual({ ok: true });
  expect(incident).not.toHaveBeenCalled();
  expect(
    await TaskGuard.beforeModelDispatch(
      { ...step, nextStepMinCredits: 30 },
      logger,
    ),
  ).toMatchObject({
    ok: false,
    abortReason: AbortReason.BUDGET_EXCEEDED,
    reason: expect.stringContaining("the step needs at least 30"),
  });
});

test("counts the unsettled credits of the task's other running turns", async () => {
  // Prod 2026-12-18 09:32 forum-host: three turns of one task ran at once and
  // settled 8 + 3.2 credits on top of a 9.3 ledger against a 15 cap.
  const { TaskGuard } = await import("./guard");
  spyOn(TaskGuard, "loadCaps").mockResolvedValue([
    { scope: BudgetScope.TASK, key: "fixture-task", maxCredits: 15 },
  ]);
  spyOn(TaskGuard, "runStats").mockResolvedValue({
    turns: 1,
    toolCalls: 0,
    spend: 9.3,
    lastBilledAt: new Date(),
  });
  spyOn(TaskGuard, "goalSpend").mockResolvedValue(9.3);
  spyOn(TaskGuard, "daySpend").mockResolvedValue(9.3);
  const incident = spyOn(TaskGuard, "recordIncident").mockResolvedValue({
    success: true,
    data: null,
  });
  const taskId = "fixture-task";

  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 4, threadId: "thread-a" },
      logger,
    ),
  ).toEqual({ ok: true });
  // Alone 9.3 + 2.5 fits; with thread-a's unsettled 4 it reaches the cap.
  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 2.5, threadId: "thread-b" },
      logger,
    ),
  ).toMatchObject({ ok: false, abortReason: AbortReason.BUDGET_EXCEEDED });
  expect(incident).toHaveBeenCalledWith(
    expect.objectContaining({
      metadata: expect.objectContaining({
        spent: 15.8,
        concurrentTurns: 1,
        concurrentTaskModelCredits: 4,
      }),
    }),
    logger,
  );

  // thread-a's turn ended: thread-b's next check counts only its own accrual.
  TaskGuard.endModelAccrual(taskId, "thread-a");
  TaskGuard.endModelAccrual(taskId, "thread-b");
  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 2.5, threadId: "thread-b" },
      logger,
    ),
  ).toEqual({ ok: true });
  TaskGuard.endModelAccrual(taskId, "thread-b");
});
