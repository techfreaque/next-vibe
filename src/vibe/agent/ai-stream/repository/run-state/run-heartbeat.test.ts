import { expect, it, mock } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatThreads } from "../../../chat/db";

const runId = "fixture-run";
const threadId = "fixture-thread";
const returning = mock((): Promise<{ runId: string }[]> =>
  Promise.resolve([{ runId }]),
);
interface HeartbeatFields {
  streamingHeartbeatAt: Date;
  streamingHeartbeatRunId: typeof chatThreads.streamingRunId;
}

const where = (): { returning: typeof returning } => ({ returning });
const setHeartbeat = mock<(fields: HeartbeatFields) => { where: typeof where }>(
  () => ({ where }),
);
void mock.module("next-vibe/database", () => ({
  db: { update: (): { set: typeof setHeartbeat } => ({ set: setHeartbeat }) },
}));

it("stops a replaced run after a missed signal and keeps the new run alive", async () => {
  const {
    beatOwnedRuns,
    bindOwnedRunController,
    ownedRunIds,
    registerOwnedRun,
    releaseOwnedRun,
  } = await import("./run-heartbeat");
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
    const fields = setHeartbeat.mock.lastCall?.[0];
    expect(fields?.streamingHeartbeatAt).toEqual(quietTick);
    expect(fields?.streamingHeartbeatRunId === chatThreads.streamingRunId).toBe(
      true,
    );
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
    expect(ownedRunIds()).toContain(replacementId);
  } finally {
    releaseOwnedRun(runId);
    releaseOwnedRun(replacementId);
  }
});
