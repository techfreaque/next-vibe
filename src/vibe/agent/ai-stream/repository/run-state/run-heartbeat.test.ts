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

it("stops a replaced run after a missed signal and keeps the new run alive", async () => {
  const { beatOwnedRuns, bindOwnedRunController, ownedRunIds, registerOwnedRun, releaseOwnedRun } =
    await import("./run-heartbeat");
  const logger: EndpointLogger = {
    info: () => undefined,
    error: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
  };
  const provider = new AbortController();
  const replacement = new AbortController();
  const replacementId = "fixture-replacement";
  registerOwnedRun(runId, threadId, logger);
  bindOwnedRunController(runId, provider);

  try {
    const quietTick = new Date(Date.now() + 60 * 60_000);
    expect(await beatOwnedRuns(quietTick)).toBe(1);
    expect(setHeartbeat).toHaveBeenCalledWith({ streamingHeartbeatAt: quietTick });
    expect(ownedRunIds()).toContain(runId);

    expect(provider.signal.aborted).toBe(false);
    registerOwnedRun(replacementId, threadId, logger);
    bindOwnedRunController(replacementId, replacement);
    // The replacement owns the row, but its cancellation broadcast was lost.
    returning.mockResolvedValueOnce([{ runId: replacementId }]);
    expect(await beatOwnedRuns(quietTick)).toBe(1);
    expect(provider.signal.aborted).toBe(true);
    expect(replacement.signal.aborted).toBe(false);
    expect(ownedRunIds()).not.toContain(runId);
  } finally {
    releaseOwnedRun(runId);
    releaseOwnedRun(replacementId);
  }
});
