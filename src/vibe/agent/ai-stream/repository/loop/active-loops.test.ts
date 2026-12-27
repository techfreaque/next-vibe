import { describe, expect, it } from "bun:test";

import {
  activeAiWork,
  activeRunCount,
  stopRunsWithoutClaim,
  trackActiveLoop,
  trackActiveRun,
} from "./active-loops";

describe("active-loops drain traceability", () => {
  it("records thread/user/lead on the loop and propagates them to its enclosing run", async () => {
    let duringLoop: ReturnType<typeof activeAiWork> | undefined;
    let duringFinalize: ReturnType<typeof activeAiWork> | undefined;

    await trackActiveRun(
      { id: "run-trace-1", kind: "interactive" },
      async (setRunPhase) => {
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
      },
    );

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

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

describe("active-loops orphan runs", () => {
  it("gives up on an aborted run that never leaves execution and reports where it hung", async () => {
    const controller = new AbortController();
    let release: () => void = () => undefined;
    const hung = new Promise<void>((resolve) => {
      release = resolve;
    });
    const orphans: Array<{ id: string; where: readonly string[] }> = [];

    const tracked = trackActiveRun(
      {
        id: "run-orphan-1",
        kind: "interactive",
        threadId: "thread-orphan",
        signal: controller.signal,
        where: () => ["compaction"],
        orphanAfterAbortMs: 30,
        onOrphan: (evidence) => orphans.push(evidence),
      },
      async () => {
        // An await that ignores the abort (prod r1219d run 08136018).
        await hung;
      },
    );
    await sleep(10);
    expect(activeRunCount()).toBeGreaterThan(0);
    controller.abort(new Error("cancelled"));

    await tracked;
    expect(orphans).toEqual([
      expect.objectContaining({
        id: "run-orphan-1",
        threadId: "thread-orphan",
        where: ["compaction"],
      }),
    ]);
    const work = activeAiWork();
    expect(work.runs.find((run) => run.id === "run-orphan-1")).toBeUndefined();
    expect(work.orphans).toContainEqual(
      expect.objectContaining({ id: "run-orphan-1", where: ["compaction"] }),
    );

    release();
    await sleep(5);
    expect(
      activeAiWork().orphans.find((run) => run.id === "run-orphan-1"),
    ).toBeUndefined();
  });

  it("keeps waiting for an aborted run that is finalizing", async () => {
    const controller = new AbortController();
    const orphaned: string[] = [];
    await trackActiveRun(
      {
        id: "run-finalizing-1",
        kind: "interactive",
        signal: controller.signal,
        orphanAfterAbortMs: 20,
        onOrphan: (evidence) => orphaned.push(evidence.id),
      },
      async (setPhase) => {
        controller.abort(new Error("cancelled"));
        await sleep(5);
        setPhase("finalizing");
        await sleep(60);
      },
    );
    expect(orphaned).toEqual([]);
  });

  it("never gives up on a live run, and progress reports keep it fresh", async () => {
    const controller = new AbortController();
    const orphaned: string[] = [];
    let idleDuring = Number.POSITIVE_INFINITY;
    await trackActiveRun(
      {
        id: "run-live-1",
        kind: "interactive",
        signal: controller.signal,
        orphanAfterAbortMs: 10,
        onOrphan: (evidence) => orphaned.push(evidence.id),
      },
      async (_setPhase, reportProgress) => {
        for (let part = 0; part < 6; part++) {
          await sleep(10);
          reportProgress();
        }
        idleDuring =
          activeAiWork().runs.find((run) => run.id === "run-live-1")?.idleMs ??
          Number.POSITIVE_INFINITY;
      },
    );
    expect(orphaned).toEqual([]);
    expect(idleDuring).toBeLessThan(10);
  });

  it("keeps the loop and the accepted answer of a turn fresh while its summary is written", async () => {
    // Prod 2026-12-27: a summary wrote for 15 minutes, the turn read as idle
    // for 15 minutes and stopped the release.
    const id = "run-summary-1";
    const idle: number[] = [];
    let release = (): void => undefined;
    const accepted = trackActiveRun(
      { id, kind: "interactive" },
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    await trackActiveRun({ id, kind: "interactive" }, (_phase, progress) =>
      trackActiveLoop({ id, abort: () => undefined }, async () => {
        await sleep(40);
        progress();
        const work = activeAiWork();
        idle.push(
          ...[...work.loops, ...work.runs]
            .filter((entry) => entry.id === id)
            .map((entry) => entry.idleMs),
        );
      }),
    );
    release();
    await accepted;
    expect(idle).toHaveLength(3);
    expect(Math.max(...idle)).toBeLessThan(20);
  });

  it("stops executing runs whose thread claim is gone when a drain starts", async () => {
    const lost = new AbortController();
    const held = new AbortController();
    let releaseLost: () => void = () => undefined;
    let releaseHeld: () => void = () => undefined;
    const runs = [
      trackActiveRun(
        {
          id: "run-claim-lost",
          kind: "interactive",
          signal: lost.signal,
          claimHeld: () => Promise.resolve(false),
          abortClaimLost: () => lost.abort(new Error("thread-gone")),
        },
        () =>
          new Promise<void>((resolve) => {
            releaseLost = resolve;
          }),
      ),
      trackActiveRun(
        {
          id: "run-claim-held",
          kind: "interactive",
          signal: held.signal,
          claimHeld: () => Promise.resolve(true),
          abortClaimLost: () => held.abort(new Error("thread-gone")),
        },
        () =>
          new Promise<void>((resolve) => {
            releaseHeld = resolve;
          }),
      ),
    ];

    expect(await stopRunsWithoutClaim()).toBe(1);
    expect(lost.signal.aborted).toBe(true);
    expect(held.signal.aborted).toBe(false);
    releaseLost();
    releaseHeld();
    await Promise.all(runs);
  });
});
