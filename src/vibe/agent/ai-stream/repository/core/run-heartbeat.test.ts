import { expect, it, mock } from "bun:test";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";

const threadId = "fixture-thread";
const setHeartbeat = mock((_fields: { streamingHeartbeatAt: Date }) => ({
  where: () => ({
    returning: () => Promise.resolve([{ id: threadId }]),
  }),
}));
mock.module("next-vibe/database", () => ({
  db: { update: () => ({ set: setHeartbeat }) },
}));

it("beats beyond the old age limit while active and stops after an idle window", async () => {
  const {
    beatOwnedRuns,
    ownedRunIds,
    recordOwnedRunProgress,
    registerOwnedRun,
    releaseOwnedRun,
    RUN_HEARTBEAT_MAX_AGE_MS,
  } = await import("./run-heartbeat");
  const warn = mock(
    (_message: string, ..._metadata: LoggerMetadata[]) => undefined,
  );
  const error = mock(() => undefined);
  const logger: EndpointLogger = {
    info: () => undefined,
    error,
    warn,
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
  };
  const runId = "fixture-run";
  const registeredAt = Date.now();
  registerOwnedRun(runId, threadId, logger);

  try {
    const progressAt = registeredAt + RUN_HEARTBEAT_MAX_AGE_MS - 60_000;
    recordOwnedRunProgress(runId, progressAt);
    const activeTick = new Date(progressAt + 120_000);
    expect(await beatOwnedRuns(activeTick)).toBe(1);
    expect(setHeartbeat).toHaveBeenCalledWith({
      streamingHeartbeatAt: activeTick,
    });
    expect(ownedRunIds()).toContain(runId);
    expect(warn).not.toHaveBeenCalled();

    const sinceProgressMs = RUN_HEARTBEAT_MAX_AGE_MS + 1;
    const idleTick = new Date(progressAt + sinceProgressMs);
    expect(await beatOwnedRuns(idleTick)).toBe(0);
    expect(setHeartbeat).toHaveBeenCalledTimes(1);
    expect(ownedRunIds()).not.toContain(runId);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[RunHeartbeat] Run registered for too long - no longer beating",
      {
        runId,
        threadId,
        streamFailureEvidence: {
          runAgeMs: expect.any(Number),
          sinceProgressMs,
        },
      },
    );
    expect(error).not.toHaveBeenCalled();
  } finally {
    releaseOwnedRun(runId);
  }
});
