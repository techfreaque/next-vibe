import { expect, it, jest, mock, spyOn } from "bun:test";

import {
  onRunHeartbeat,
  registerRunHeartbeat,
  RUN_HEARTBEAT_INTERVAL_MS,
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
