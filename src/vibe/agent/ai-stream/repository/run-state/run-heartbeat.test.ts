import { expect, it, mock } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

const runId = "fixture-run";
const threadId = "fixture-thread";
const returning = mock((): Promise<{ runId: string }[]> =>
  Promise.resolve([{ runId }]),
);
const setHeartbeat = mock((_fields: { streamingHeartbeatAt: Date }) => ({
  where: () => ({ returning }),
}));
mock.module("next-vibe/database", () => ({
  db: { update: () => ({ set: setHeartbeat }) },
}));

it("keeps a quiet run's claim alive and prunes a released claim", async () => {
  const { beatOwnedRuns, ownedRunIds, registerOwnedRun, releaseOwnedRun } =
    await import("./run-heartbeat");
  const logger: EndpointLogger = {
    info: () => undefined,
    error: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
  };
  registerOwnedRun(runId, threadId, logger);

  try {
    const quietTick = new Date(Date.now() + 60 * 60_000);
    expect(await beatOwnedRuns(quietTick)).toBe(1);
    expect(setHeartbeat).toHaveBeenCalledWith({ streamingHeartbeatAt: quietTick });
    expect(ownedRunIds()).toContain(runId);

    returning.mockResolvedValueOnce([]);
    expect(await beatOwnedRuns(quietTick)).toBe(0);
    expect(ownedRunIds()).not.toContain(runId);
  } finally {
    releaseOwnedRun(runId);
  }
});
