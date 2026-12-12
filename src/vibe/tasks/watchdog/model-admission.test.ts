import { afterEach, expect, mock, spyOn, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AbortReason } from "../../agent/ai-stream/repository/core/constants";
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

afterEach(() => mock.restore());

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
      { taskId, accruedModelCredits: 39 },
      logger,
    ),
  ).toEqual({ ok: true });
  expect(incident).not.toHaveBeenCalled();

  expect(
    await TaskGuard.beforeModelDispatch(
      { taskId, accruedModelCredits: 40 },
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
        { taskId: "fixture-task", accruedModelCredits },
        logger,
      ),
    ).toMatchObject({
      ok: false,
      abortReason: AbortReason.TASK_WATCHDOG,
    });
    expect(loadCaps).not.toHaveBeenCalled();
  },
);
