import { describe, expect, it } from "bun:test";

import {
  activeAiWork,
  trackActiveLoop,
  trackActiveRun,
} from "./active-loops";

describe("active-loops drain traceability", () => {
  it("records thread/user/lead on the loop and propagates them to its enclosing run", async () => {
    let duringLoop: ReturnType<typeof activeAiWork> | undefined;
    let duringFinalize: ReturnType<typeof activeAiWork> | undefined;

    await trackActiveRun({ id: "run-trace-1", kind: "interactive" }, async (setRunPhase) => {
      await trackActiveLoop(
        {
          id: "run-trace-1",
          threadId: "thread-abc",
          userId: "user-xyz",
          leadId: "lead-123",
          abort: () => undefined,
        },
        async (setLoopPhase) => {
          setLoopPhase("streaming");
          duringLoop = activeAiWork();
          await Promise.resolve();
        },
      );
      setRunPhase("finalizing");
      duringFinalize = activeAiWork();
    });

    expect(duringLoop?.loops).toContainEqual(
      expect.objectContaining({
        id: "run-trace-1",
        threadId: "thread-abc",
        userId: "user-xyz",
        leadId: "lead-123",
        phase: "streaming",
      }),
    );
    expect(duringLoop?.runs).toContainEqual(
      expect.objectContaining({
        id: "run-trace-1",
        threadId: "thread-abc",
        userId: "user-xyz",
        leadId: "lead-123",
      }),
    );
    // After the loop exits, the finalizing run still retains thread/user/lead.
    expect(duringFinalize?.loops).toEqual([]);
    expect(duringFinalize?.runs).toContainEqual(
      expect.objectContaining({
        id: "run-trace-1",
        threadId: "thread-abc",
        userId: "user-xyz",
        leadId: "lead-123",
        phase: "finalizing",
      }),
    );
  });
});
