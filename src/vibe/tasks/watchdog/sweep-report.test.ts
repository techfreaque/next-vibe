import { expect, mock, spyOn, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AbortReason } from "../../agent/ai-stream/repository/run-state/constants";
import type { JWTPublicPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { CronTaskPriority, CronTaskStatus } from "../enum";
import { TaskIncidentType } from "./enum";

const now = new Date("2026-12-01T18:22:00Z");
const task = {
  id: "fixture-watchdog",
  routeId: "ai-run",
  runStartedAt: new Date("2026-12-01T17:50:00Z"),
  priority: CronTaskPriority.LOW,
  taskInput: {},
};
const select = mock()
  .mockReturnValueOnce({
    from: mock().mockReturnValue({ where: mock().mockResolvedValue([task]) }),
  })
  .mockReturnValueOnce({
    from: mock().mockReturnValue({ where: mock().mockResolvedValue([]) }),
  })
  .mockReturnValueOnce({
    from: mock().mockReturnValue({
      where: mock().mockReturnValue({
        orderBy: mock().mockReturnValue({ limit: mock() }),
      }),
    }),
  });
const returning = mock().mockResolvedValue([{ id: task.id }]);
const whereRunUpdated = mock().mockReturnValue({ returning });
const setRunStatus = mock().mockReturnValue({ where: whereRunUpdated });
const transaction = {
  update: mock().mockReturnValue({ set: setRunStatus }),
  insert: mock().mockReturnValue({ values: mock().mockResolvedValue(undefined) }),
};
mock.module("../../database", () => ({
  db: {
    select,
    ...transaction,
    transaction: (run: (tx: typeof transaction) => Promise<void>) =>
      run(transaction),
    delete: mock().mockReturnValue({ where: mock().mockResolvedValue(undefined) }),
  },
}));

test("records which watchdog action produced the sweep summary", async () => {
  const { TaskGuard } = await import("./guard");
  const { TaskWatchdogRepository } = await import("./repository");
  const check = spyOn(TaskGuard, "check").mockResolvedValue({
    ok: false,
    abortReason: AbortReason.TASK_WATCHDOG,
    incidentType: TaskIncidentType.TIMEOUT,
    reason: "Fixture timeout",
  });
  const threads = spyOn(TaskGuard, "taskThreadIds").mockResolvedValue([]);
  const warn = mock<EndpointLogger["warn"]>();
  const logger: EndpointLogger = {
    warn,
    error: mock(),
    info: mock(),
    debug: mock(),
    vibe: mock(),
    isDebugEnabled: false,
  };
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000001",
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const result = await TaskWatchdogRepository.sweep(user, logger, now);
    expect(result.success && result.data).toMatchObject({
      checked: 1,
      cancelled: 1,
      orphaned: 1,
      loops: 0,
    });
    expect(logger.error).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[TaskWatchdog] Task stopped",
      expect.objectContaining({ status: CronTaskStatus.TIMEOUT }),
    );
    expect(warn).toHaveBeenCalledWith(
      "[TaskWatchdog] Sweep acted",
      expect.objectContaining({
        watchdogSweepActions: {
          stopped: [
            {
              taskId: task.id,
              routeId: task.routeId,
              incidentType: TaskIncidentType.TIMEOUT,
              hadLocalRun: false,
              executionStatusChanged: true,
              threadsCancelled: 0,
            },
          ],
          disabledRoutes: [],
        },
      }),
    );
  } finally {
    check.mockRestore();
    threads.mockRestore();
  }
});
