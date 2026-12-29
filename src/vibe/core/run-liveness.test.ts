import { expect, it, jest, mock, spyOn } from "bun:test";

import {
  onRunHeartbeat,
  registerRunHeartbeat,
  reportRunProgress,
  RUN_HEARTBEAT_INTERVAL_MS,
  withRunProgress,
} from "./run-liveness";

it("renews overlapping registrations on one heartbeat until the owner settles", () => {
  jest.useFakeTimers();
  const clock = spyOn(performance, "now").mockReturnValue(0);
  const write = mock((_at: Date): void => undefined);
  const claim = registerRunHeartbeat("test-owned-run");
  const loop = registerRunHeartbeat("test-owned-run");
  const stop = onRunHeartbeat(write);
  try {
    clock.mockReturnValue(RUN_HEARTBEAT_INTERVAL_MS);
    jest.advanceTimersByTime(RUN_HEARTBEAT_INTERVAL_MS);
    expect(write).toHaveBeenCalledTimes(1);
    expect(claim.idleMs(performance.now())).toBe(0);
    expect(loop.idleMs(performance.now())).toBe(0);
    expect(loop.progressIdleMs(performance.now())).toBe(RUN_HEARTBEAT_INTERVAL_MS);

    loop.release();
    clock.mockReturnValue(2 * RUN_HEARTBEAT_INTERVAL_MS);
    jest.advanceTimersByTime(RUN_HEARTBEAT_INTERVAL_MS);
    expect(claim.idleMs(performance.now())).toBe(0);
    expect(write).toHaveBeenCalledTimes(2);
  } finally {
    claim.release();
    loop.release();
    stop();
    jest.useRealTimers();
    clock.mockRestore();
  }
});

it("reports observed work to enclosing owners across async steps", async () => {
  const clock = spyOn(performance, "now").mockReturnValue(0);
  const run = registerRunHeartbeat();
  const task = registerRunHeartbeat();
  try {
    await withRunProgress(task.beat, () =>
      withRunProgress(run.beat, async () => {
        await Promise.resolve();
        clock.mockReturnValue(500);
        reportRunProgress();
      }),
    );
    expect(run.progressIdleMs(550)).toBe(50);
    expect(task.progressIdleMs(550)).toBe(50);
  } finally {
    clock.mockRestore();
    run.release();
    task.release();
  }
});
