/**
 * Deploy drain contract (drain.ts + run-state/active-loops.ts): the files the
 * deploy script reads and writes, and the run tracking the wait relies on.
 * Filesystem, timers and a synthetic provider stream: no server, no DB.
 */

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
  spyOn,
} from "bun:test";

import { openCancellableStreamReader } from "../../agent/ai-stream/providers/wire/cancellable-reader";
import {
  activeAiWork,
  activeLoopCount,
  activeRunCount,
  drainActiveLoops,
  formatPendingToolLabel,
  trackActiveLoop,
  trackActiveRun,
} from "../../agent/ai-stream/repository/run-state/active-loops";
import { beatRunOwners } from "../../core/run-liveness";
import { RunningTaskRegistry } from "../../tasks/watchdog/registry";
import { beginBodyUpload, endBodyUpload } from "./body-uploads";
import { isWebSocketDrainActive, startDrainWatcher } from "./drain";
import {
  stalestInFlightRequest,
  trackInFlightRequest,
  trackStreamingResponse,
} from "./in-flight-requests";

const dirs: string[] = [];
const stops: Array<() => void> = [];

function tempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "vibe-drain-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const stop of stops.splice(0)) {
    stop();
  }
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("drain watcher", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("counts request bodies the proxy still receives as server work", () => {
    const dir = tempDir();
    writeFileSync(join(dir, "request"), "now");
    stops.push(
      startDrainWatcher({
        role: "server",
        counts: () => ({ loops: 0 }),
        intervalMs: 20,
        dir,
      }),
    );
    beginBodyUpload();
    jest.advanceTimersByTime(20);
    const during = JSON.parse(
      readFileSync(join(dir, "status-server.json"), "utf8"),
    );
    endBodyUpload();
    jest.advanceTimersByTime(20);
    const after = JSON.parse(
      readFileSync(join(dir, "status-server.json"), "utf8"),
    );
    expect(during.counts.bodyUploads).toBe(1);
    expect(after.counts.bodyUploads).toBe(0);
  });

  it("stays silent until a drain is requested, then reports counts", async () => {
    const dir = tempDir();
    const pending = Promise.withResolvers<void>();
    const run = trackActiveRun(
      { id: "run-status-test", kind: "headless" },
      async (setPhase) => {
        setPhase("reviving");
        await pending.promise;
      },
    );
    stops.push(pending.resolve);
    stops.push(
      startDrainWatcher({
        role: "next",
        counts: () => ({ runs: activeRunCount() }),
        intervalMs: 20,
        dir,
      }),
    );
    const status = join(dir, "status-next.json");
    jest.advanceTimersByTime(20);
    expect(existsSync(status)).toBe(false);

    writeFileSync(join(dir, "request"), "test");
    jest.advanceTimersByTime(20);
    expect(JSON.parse(readFileSync(status, "utf8"))).toMatchObject({
      role: "next",
      counts: { runs: 1 },
      wsClosed: false,
      activeAiWork: {
        loops: [],
        runs: [{ id: "run-status-test", kind: "headless", phase: "reviving" }],
      },
    });

    pending.resolve();
    await run;
    jest.advanceTimersByTime(20);
    expect(JSON.parse(readFileSync(status, "utf8"))).toMatchObject({
      counts: { runs: 0 },
      activeAiWork: { runs: [] },
    });
  });

  it("closes WebSockets once on ws-close and cleans up on undrain", () => {
    const dir = tempDir();
    let closeCalls = 0;
    let activeDuringClose = false;
    stops.push(
      startDrainWatcher({
        role: "server",
        counts: () => ({ wsClients: 3 }),
        onWsClose: () => {
          closeCalls++;
          activeDuringClose = isWebSocketDrainActive();
          return 3;
        },
        intervalMs: 20,
        dir,
      }),
    );
    writeFileSync(join(dir, "request"), "test");
    jest.advanceTimersByTime(20);
    expect(closeCalls).toBe(0);
    expect(isWebSocketDrainActive()).toBe(false);

    writeFileSync(join(dir, "ws-close"), "test");
    jest.advanceTimersByTime(20);
    expect(closeCalls).toBe(1);
    expect(activeDuringClose).toBe(true);
    expect(isWebSocketDrainActive()).toBe(true);
    const status = join(dir, "status-server.json");
    expect(JSON.parse(readFileSync(status, "utf8"))).toMatchObject({
      wsClosed: true,
    });

    rmSync(join(dir, "request"));
    jest.advanceTimersByTime(20);
    expect(existsSync(status)).toBe(false);
    expect(isWebSocketDrainActive()).toBe(false);
  });
});

describe("active run tracking", () => {
  it("keeps overlapping entries for the same ID and removes each on settlement", async () => {
    const before = activeRunCount();
    const ok = Promise.withResolvers<void>();
    const ready = trackActiveRun(
      { id: "same-run", kind: "headless" },
      () => ok.promise,
    );
    const bad = trackActiveRun({ id: "same-run", kind: "interactive" }, () =>
      Promise.reject(new Error("run failed")),
    );
    expect(activeRunCount()).toBe(before + 2);
    await expect(bad).rejects.toThrow("run failed");
    expect(activeRunCount()).toBe(before + 1);
    ok.resolve();
    await ready;
    expect(activeRunCount()).toBe(before);
  });

  it("drain waits for runs and extra work, then reports clean", async () => {
    jest.useFakeTimers();
    const finishRun = Promise.withResolvers<void>();
    let tasks = 1;
    let drained = false;
    const run = trackActiveRun(
      { id: "media-job", kind: "media" },
      () => finishRun.promise,
    );
    const drain = drainActiveLoops(5_000, undefined, () => tasks).then(
      (remaining) => {
        drained = true;
        return remaining;
      },
    );
    try {
      jest.advanceTimersByTime(250);
      await Promise.resolve();
      expect(drained).toBe(false);
      finishRun.resolve();
      await run;
      jest.advanceTimersByTime(250);
      await Promise.resolve();
      expect(drained).toBe(false);
      tasks = 0;
      jest.advanceTimersByTime(250);
      expect(await drain).toBe(0);
    } finally {
      finishRun.resolve();
      tasks = 0;
      await run;
      jest.advanceTimersByTime(5_000);
      await drain;
      jest.useRealTimers();
    }
  });

  it("drain gives up after the timeout and reports what was left", async () => {
    const remaining = await drainActiveLoops(100, undefined, () => 1);
    expect(remaining).toBe(1);
  });

  it("releases the loop and the run after an abort even if provider cancellation is pending", async () => {
    const abort = new AbortController();
    let cancelCalls = 0;
    const pendingCancel = Promise.withResolvers<void>();
    const provider = new ReadableStream<string>({
      cancel: (): Promise<void> => {
        cancelCalls++;
        return pendingCancel.promise;
      },
    });
    const cancelErrors: Error[] = [];
    const phases: string[] = [];
    const run = trackActiveRun(
      { id: "stalled-run", kind: "headless" },
      async (setPhase) => {
        try {
          await trackActiveLoop(
            { id: "stalled-run", abort: () => abort.abort() },
            async (setLoopPhase) => {
              setLoopPhase("streaming");
              const reader = openCancellableStreamReader(
                provider,
                abort.signal,
                (error) => {
                  cancelErrors.push(error);
                },
              );
              try {
                expect(await reader.read()).toEqual({
                  done: true,
                  value: undefined,
                });
              } finally {
                reader.close();
                phases.push("loop-cleanup");
              }
            },
          );
        } finally {
          setPhase("finalizing");
          phases.push("run-finalization");
        }
      },
    );

    try {
      expect(activeAiWork()).toMatchObject({
        loops: [{ id: "stalled-run", phase: "streaming" }],
        runs: [{ id: "stalled-run", kind: "headless", phase: "executing" }],
      });
      expect(await drainActiveLoops(0)).toBe(2);
      await run;
      expect(phases).toEqual(["loop-cleanup", "run-finalization"]);
      expect(activeLoopCount()).toBe(0);
      expect(activeRunCount()).toBe(0);
      expect(cancelCalls).toBe(1);
      expect(cancelErrors).toEqual([]);
      expect(provider.locked).toBe(false);
    } finally {
      pendingCancel.resolve();
      await run;
    }
  });

  it("reports time since the last progress and the tools a loop awaits", async () => {
    const pending = Promise.withResolvers<void>();
    const progressed = Promise.withResolvers<void>();
    const producePart = Promise.withResolvers<void>();
    const startedAt = performance.now();
    const clock = spyOn(performance, "now").mockReturnValue(startedAt);
    const tools: string[] = [];
    const run = trackActiveRun(
      { id: "progress-run", kind: "interactive" },
      async () => {
        await trackActiveLoop(
          {
            id: "progress-run",
            abort: () => undefined,
            pendingTools: (now) =>
              tools.map((label) => ({
                label,
                phase: "encode",
                idleMs: Math.round(now),
              })),
          },
          async (setPhase) => {
            await producePart.promise;
            // One provider stream part: the loop calls setPhase per part.
            setPhase("streaming");
            progressed.resolve();
            await pending.promise;
          },
        );
      },
    );
    try {
      clock.mockReturnValue(startedAt + 60);
      producePart.resolve();
      await progressed.promise;
      const work = activeAiWork();
      const loop = work.loops.find((entry) => entry.id === "progress-run");
      const tracked = work.runs.find((entry) => entry.id === "progress-run");
      expect(loop?.ageMs).toBeGreaterThanOrEqual(50);
      expect(loop?.idleMs).toBeLessThan(40);
      expect(loop?.pendingTools).toBeUndefined();
      // Loop and run are one turn with one clock: what the loop writes is the
      // run's progress too, although the run's own phase never changed.
      expect(tracked?.ageMs).toBeGreaterThanOrEqual(50);
      expect(tracked?.idleMs).toBeLessThan(40);

      tools.push("coding-agent");
      clock.mockReturnValue(startedAt + 90);
      const waiting = activeAiWork().loops.find(
        (entry) => entry.id === "progress-run",
      );
      expect(waiting?.pendingTools).toEqual(["coding-agent"]);
      expect(waiting?.toolProgress).toEqual([
        { label: "coding-agent", phase: "encode", idleMs: expect.any(Number) },
      ]);
      expect(waiting?.idleMs).toBeGreaterThanOrEqual(25);
    } finally {
      producePart.resolve();
      pending.resolve();
      await run;
      clock.mockRestore();
    }
  });

  it("sees a turn whose loop went silent as idle, however busy another turn is", async () => {
    const hung = Promise.withResolvers<void>();
    const startedAt = performance.now();
    const clock = spyOn(performance, "now").mockReturnValue(startedAt);
    let writePart = (): void => undefined;
    const turn = (
      id: string,
      onPart?: (write: () => void) => void,
    ): Promise<void> =>
      trackActiveRun({ id, kind: "interactive" }, () =>
        trackActiveLoop({ id, abort: () => undefined }, async (setPhase) => {
          setPhase("streaming");
          onPart?.(() => setPhase("streaming"));
          await hung.promise;
        }),
      );
    // The accepted answer waits for its run under the same id.
    const accepted = trackActiveRun(
      { id: "hung-turn", kind: "interactive" },
      () => hung.promise,
    );
    const turns = [
      accepted,
      turn("hung-turn"),
      turn("busy-turn", (write) => {
        writePart = write;
      }),
    ];
    try {
      // The deploy drain calls work leaked after 15 minutes without progress.
      const stallMs = 900_000;
      clock.mockReturnValue(startedAt + stallMs);
      writePart();
      const work = activeAiWork();
      const idleOf = (id: string): number[] =>
        [...work.loops, ...work.runs]
          .filter((entry) => entry.id === id)
          .map((entry) => entry.progressIdleMs);
      expect(idleOf("hung-turn")).toEqual([stallMs, stallMs, stallMs]);
      expect(idleOf("busy-turn")).toEqual([0, 0]);
    } finally {
      hung.resolve();
      await Promise.all(turns);
      clock.mockRestore();
    }
  });

  it("removes a loop that rejects before reaching the provider stream", async () => {
    const failed = trackActiveLoop(
      { id: "failed-setup", abort: () => undefined },
      () => Promise.reject(new Error("preparation failed")),
    );
    expect(activeAiWork().loops).toMatchObject([
      { id: "failed-setup", phase: "preparing" },
    ]);
    await expect(failed).rejects.toThrow("preparation failed");
    expect(activeAiWork().loops).toEqual([]);
  });

  it("includes the target tool name for pending execute-tool calls", () => {
    expect(
      formatPendingToolLabel("execute-tool", { toolName: "generate_image" }),
    ).toBe("execute-tool:generate_image");
    expect(formatPendingToolLabel("execute-tool", { toolName: "" })).toBe(
      "execute-tool",
    );
    expect(formatPendingToolLabel("execute-tool", null)).toBe("execute-tool");
    expect(formatPendingToolLabel("execute-tool", ["generate_image"])).toBe(
      "execute-tool",
    );
    expect(formatPendingToolLabel("web-search", { toolName: "ignored" })).toBe(
      "web-search",
    );
  });
});

describe("drain start hold", () => {
  it("no status is written until the drain-start work settles", async () => {
    const dir = tempDir();
    jest.useFakeTimers();
    const finish = Promise.withResolvers<void>();
    const stop = startDrainWatcher({
      role: "next",
      counts: () => ({ runs: 0 }),
      intervalMs: 10,
      dir,
      onDrainStart: () => finish.promise,
    });
    try {
      writeFileSync(join(dir, "request"), "test");
      jest.advanceTimersByTime(60);
      expect(existsSync(join(dir, "status-next.json"))).toBe(false);
      finish.resolve();
      await finish.promise;
      await Promise.resolve();
      jest.advanceTimersByTime(10);
      expect(existsSync(join(dir, "status-next.json"))).toBe(true);
    } finally {
      finish.resolve();
      stop();
      jest.useRealTimers();
    }
  });
});

it("keeps all owners alive past the drain limit while a local provider is quiet", async () => {
  const request = {
    endpoint: "v1/chat/completions",
    method: "POST",
    requestId: null,
  };
  const providerCalled = Promise.withResolvers<void>();
  const completeBody = Promise.withResolvers<void>();
  const provider = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch() {
      return new Response(
        new ReadableStream<Uint8Array>({
          async start(controller) {
            controller.enqueue(
              new TextEncoder().encode("provider connected. "),
            );
            providerCalled.resolve();
            await completeBody.promise;
            controller.enqueue(new TextEncoder().encode("provider answer"));
            controller.close();
          },
        }),
      );
    },
  });
  const task = new AbortController();
  const handler = trackInFlightRequest(request);
  RunningTaskRegistry.register("slow-provider-cron", task, "slow-provider");
  const pending = Promise.withResolvers<void>();
  const local = trackActiveLoop(
    { id: "slow-provider-chat", abort: () => undefined },
    () => pending.promise,
  );
  const relay = trackActiveRun(
    { id: "slow-provider-relay", kind: "interactive" },
    () => pending.promise,
  );
  const media = trackActiveRun(
    { id: "slow-provider-media", kind: "media" },
    () => pending.promise,
  );
  const clock = spyOn(performance, "now");
  try {
    const response = trackStreamingResponse(await fetch(provider.url), request);
    const body = response.text();
    await providerCalled.promise;
    const afterLimit = performance.now() + 16 * 60_000;
    clock.mockReturnValue(afterLimit);
    beatRunOwners();
    const snapshot = activeAiWork();
    const taskSnapshot = RunningTaskRegistry.describeRunning().find(
      ({ id }) => id === "slow-provider-cron",
    );

    expect(stalestInFlightRequest()?.idleMs).toBe(0);
    expect(
      snapshot.loops.find(({ id }) => id === "slow-provider-chat")?.idleMs,
    ).toBe(0);
    expect(
      snapshot.runs.find(({ id }) => id === "slow-provider-relay")?.idleMs,
    ).toBe(0);
    expect(
      snapshot.runs.find(({ id }) => id === "slow-provider-media")?.idleMs,
    ).toBe(0);
    expect(taskSnapshot?.idleMs).toBe(0);
    expect(stalestInFlightRequest("work")?.progressIdleMs).toBeGreaterThanOrEqual(
      16 * 60_000,
    );
    expect(
      snapshot.loops.find(({ id }) => id === "slow-provider-chat")
        ?.progressIdleMs,
    ).toBeGreaterThanOrEqual(16 * 60_000);
    expect(taskSnapshot?.progressIdleMs).toBeGreaterThanOrEqual(16 * 60_000);

    completeBody.resolve();
    expect(await body).toBe("provider connected. provider answer");
  } finally {
    clock.mockRestore();
    completeBody.resolve();
    pending.resolve();
    handler();
    RunningTaskRegistry.unregister("slow-provider-cron", task);
    await Promise.all([local, relay, media]);
    provider.stop(true);
  }
});
