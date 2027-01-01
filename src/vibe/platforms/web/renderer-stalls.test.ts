import { afterEach, describe, expect, it, jest, mock, spyOn } from "bun:test";

import {
  EDGE_READINESS_DEADLINE_MS,
  hostReclaimDelta,
  observeShortRendererTick,
  parseHostReclaim,
  recordRendererTick,
  rendererStallHostSteal,
  rendererStallReport,
  rendererStallsBetween,
  resetRendererStallsForTests,
  sampleAtTick,
  startRendererStallMonitor,
  summarizeGcBetween,
  stallWorkEvidence,
} from "./renderer-stalls";
import * as scheduler from "./start/event-loop-scheduler";

describe("renderer stalls", () => {
  afterEach(() => {
    resetRendererStallsForTests();
  });

  // Prod S1 2026-12-28 04:00:04 (dAGm0VOEIkoHEcuF), with the steal its row lost.
  const stolen = {
    hostCpuStealPct: 71,
    hostCpuWindowMs: 1770,
    mainThreadUserCpuMs: 422,
    mainThreadSystemCpuMs: 71,
  };

  it("gives a stall to the host when CPU was stolen and the renderer hardly ran", () => {
    expect(rendererStallHostSteal(1670, stolen)).toEqual({
      stallHostCpuStealPct: 71,
      stolenAtLeastMs: 1147,
      ownThreadCpuMs: 493,
    });
  });

  it("keeps a stall unexplained when the renderer was busy for most of it", () => {
    // S2 06:00:05: 814 of 1,074 ms on the thread at 65% steal.
    expect(
      rendererStallReport(1074, true, {
        hostCpuStealPct: 65,
        hostCpuWindowMs: 1174,
        mainThreadCpuMs: 814,
      }),
    ).toEqual({ kind: "readiness-missed" });
    expect(
      rendererStallHostSteal(1670, { ...stolen, mainThreadCpuMs: 835 }),
    ).toBeUndefined();
  });

  it("gives a stall to the host when the thread's own vCPU was stolen, whatever its CPU time says", () => {
    // Prod S1 2027-01-01 06:55:01: 701 ms "on the thread", 910 ms stolen from one vCPU.
    const row = {
      hostCpuStealPct: 65,
      hostCpuWindowMs: 1180,
      mainThreadCpuMs: 701,
    };
    expect(rendererStallReport(935, true, row)).toEqual({
      kind: "readiness-missed",
    });
    expect(
      rendererStallReport(935, true, { ...row, mainThreadVcpuStealMs: 910 }),
    ).toMatchObject({ kind: "host-steal", steal: { stolenAtLeastMs: 665 } });
    // 245 of the 700 ms can have fallen outside the stall.
    expect(
      rendererStallReport(935, true, { ...row, mainThreadVcpuStealMs: 700 }),
    ).toEqual({ kind: "readiness-missed" });
  });

  it("keeps a stall unexplained when a value is missing", () => {
    for (const missing of [
      "hostCpuStealPct",
      "hostCpuWindowMs",
      "mainThreadUserCpuMs",
    ] as const) {
      expect(
        rendererStallReport(1670, true, { ...stolen, [missing]: undefined }),
      ).toEqual({ kind: "readiness-missed" });
    }
  });

  it("does not count steal that can have ended before the stall", () => {
    const early = { ...stolen, hostCpuWindowMs: 1900, mainThreadCpuMs: 200 };
    expect(
      rendererStallHostSteal(800, { ...early, hostCpuStealPct: 55 }),
    ).toBeUndefined();
    expect(
      rendererStallHostSteal(800, { ...early, hostCpuStealPct: 80 }),
    ).toMatchObject({ stolenAtLeastMs: 410 });
    expect(
      rendererStallReport(800, true, { ...early, hostCpuStealPct: 68 }),
    ).toEqual({ kind: "readiness-missed" });
    expect(
      rendererStallReport(800, true, {
        ...early,
        hostCpuStealPct: 80,
        hostCpuMinWindowMs: 1_600,
      }),
    ).toEqual({ kind: "readiness-missed" });
  });

  it("stores an admitted pause that outlasts the edge readiness probe", () => {
    // Prod S1 2026-12-26 20:04:22: 853 ms, 5% steal, 89% main-thread CPU.
    const busy = {
      hostCpuStealPct: 5,
      hostCpuWindowMs: 953,
      mainThreadCpuMs: 760,
    };
    expect(rendererStallReport(853, true, busy)).toEqual({
      kind: "readiness-missed",
    });
    expect(rendererStallReport(1999, true, busy)).toEqual({
      kind: "readiness-missed",
    });
    expect(rendererStallReport(2000, true, busy)).toEqual({ kind: "stalled" });
    expect(rendererStallReport(750, true, busy)).toEqual({
      kind: "readiness-missed",
    });
    expect(rendererStallReport(749, true, busy)).toEqual({
      kind: "container-log",
    });
    expect(rendererStallReport(1999, false, busy)).toEqual({
      kind: "container-log",
    });
    expect(rendererStallReport(2000, false, busy)).toEqual({
      kind: "stalled-during-boot",
    });
  });

  it("keeps the deadline equal to the edge probe's own", async () => {
    const probe = await Bun.file(
      `${import.meta.dir}/../../../../ha/edge-lb/readiness.cjs`,
    ).text();
    expect(probe).toContain(`}, ${String(EDGE_READINESS_DEADLINE_MS)});`);
  });

  it("requires strong steal evidence even when the renderer used little CPU", () => {
    const cpu = { hostCpuWindowMs: 2400, mainThreadCpuMs: 550 };
    expect(
      rendererStallHostSteal(2300, { ...cpu, hostCpuStealPct: 13 }),
    ).toBeUndefined();
  });

  it("reads host direct reclaim around a stall from /proc/vmstat", () => {
    // prod 12-18 S2 counters: allocstall_* summed, pgsteal_direct in 4 KiB pages
    const before = parseHostReclaim(
      "nr_free_pages 160000\nallocstall_dma 0\nallocstall_normal 13390\nallocstall_movable 90669\npgsteal_direct 29446635\ncompact_stall 166977\n",
    );
    const after = parseHostReclaim(
      "nr_free_pages 20000\nallocstall_dma 0\nallocstall_normal 13402\nallocstall_movable 90700\npgsteal_direct 29606635\ncompact_stall 166979\n",
    );
    expect(before).toEqual({
      allocStalls: 104059,
      directReclaimPages: 29446635,
      compactStalls: 166977,
    });
    expect(hostReclaimDelta(before, after)).toEqual({
      hostAllocStalls: 43,
      hostDirectReclaimMb: 625,
      hostCompactStalls: 2,
    });
    expect(parseHostReclaim("nr_free_pages 1\n")).toBeUndefined();
    expect(hostReclaimDelta(undefined, after)).toEqual({});
  });

  it("ignores ordinary tick jitter", () => {
    expect(recordRendererTick(1_250, 250, () => "none")).toBeNull();
    expect(rendererStallsBetween(0, 10_000)).toEqual([]);
  });

  it("reports a sub-second pause that misses the readiness probe without recording it", () => {
    // prod 12-18 20:30:49 S1: robots.txt probe missed 850 ms, renderer CPU 130%
    const pause = observeShortRendererTick(
      50_000,
      1_050,
      () => "POST vibe/agent/ai-stream/stream handler age=1s",
    );
    expect(pause).toEqual({
      startedAt: 49_050,
      endedAt: 50_000,
      stallMs: 950,
      inFlight: "POST vibe/agent/ai-stream/stream handler age=1s",
    });
    expect(rendererStallsBetween(0, 100_000)).toEqual([]);
    expect(observeShortRendererTick(50_000, 700, () => "none")).toBeNull();
    // At the record floor the recorded path owns it.
    expect(observeShortRendererTick(50_000, 1_100, () => "none")).toBeNull();
  });

  it("records a frozen loop with the work in flight when it came back", () => {
    // prod 12-11 16:14 S1: ~11 s freeze while the first AI stream POST ran
    const stall = recordRendererTick(
      21_200,
      11_200,
      () => "POST vibe/agent/ai-stream/stream handler age=11s",
    );
    expect(stall).toEqual({
      startedAt: 10_100,
      endedAt: 21_200,
      stallMs: 11_100,
      inFlight: "POST vibe/agent/ai-stream/stream handler age=11s",
    });
    // A request that started inside the stall sees it; one after does not.
    expect(rendererStallsBetween(15_000, 30_000)).toHaveLength(1);
    expect(rendererStallsBetween(10_000, 10_099)).toHaveLength(0);
    expect(rendererStallsBetween(21_300, 30_000)).toHaveLength(0);
  });

  it("ignores a wall-clock jump and samples renderer process CPU across a delayed tick", () => {
    jest.useFakeTimers();
    const monotonic = spyOn(performance, "now").mockReturnValue(0);
    const wall = spyOn(Date, "now").mockReturnValue(1_000);
    const resources = process.resourceUsage();
    const cpu = spyOn(process, "resourceUsage").mockReturnValue({
      ...resources,
      userCPUTime: 0,
      systemCPUTime: 0,
    });
    const rss = spyOn(process.memoryUsage, "rss").mockReturnValue(
      500 * 1_048_576,
    );
    const onStall = mock();
    try {
      startRendererStallMonitor(() => "none", onStall);
      monotonic.mockReturnValue(100);
      wall.mockReturnValue(6_000);
      cpu.mockReturnValue({
        ...resources,
        userCPUTime: 20_000,
        systemCPUTime: 5_000,
      });
      rss.mockReturnValue(520 * 1_048_576);
      jest.advanceTimersByTime(100);
      expect(onStall).not.toHaveBeenCalled();

      monotonic.mockReturnValue(2_700);
      wall.mockReturnValue(8_600);
      cpu.mockReturnValue({
        ...resources,
        userCPUTime: 1_970_000,
        systemCPUTime: 35_000,
        minorPageFault: resources.minorPageFault + 11,
        majorPageFault: resources.majorPageFault + 4,
        fsRead: resources.fsRead + 32,
      });
      rss.mockReturnValue(700 * 1_048_576);
      jest.advanceTimersByTime(100);
      expect(onStall).toHaveBeenCalledTimes(1);
      expect(onStall).toHaveBeenCalledWith(
        expect.objectContaining({
          startedAt: 6_100,
          endedAt: 8_600,
          stallMs: 2_500,
          inFlight: "none",
        }),
        expect.objectContaining({
          cpuUserMs: 1_950,
          cpuSystemMs: 30,
          minorFaults: 11,
          majorFaults: 4,
          fsReads: 32,
          rssMb: 700,
          rssDeltaMb: 180,
          heapUsedMb: expect.any(Number),
          externalMb: expect.any(Number),
          arrayBuffersMb: expect.any(Number),
        }),
        undefined,
      );
      // Bun emits no gc performance entries: no false "0 ms of GC".
      expect(onStall.mock.calls[0]?.[1]).not.toHaveProperty("gcMs");
      expect(rendererStallsBetween(7_500)).toMatchObject([
        { stallMs: 2_500, cpu: { cpuUserMs: 1_950, minorFaults: 11 } },
      ]);
    } finally {
      resetRendererStallsForTests();
      rss.mockRestore();
      cpu.mockRestore();
      wall.mockRestore();
      monotonic.mockRestore();
      jest.useRealTimers();
    }
  });

  it.skipIf(process.platform !== "linux")(
    "measures a stall from the last reading that was in time when the next one was held up",
    async () => {
      const monotonic = spyOn(performance, "now").mockReturnValue(10);
      const held = Promise.withResolvers<number>();
      const readings = [Promise.resolve(1), held.promise, Promise.resolve(3)];
      const sample = sampleAtTick(() => readings.shift() ?? held.promise);
      try {
        await sample.read(0);
        void sample.read(100);
        monotonic.mockReturnValue(1_900);
        // The tick after the stall: the reading of tick 100 is still on its way.
        expect(sample.completedAt(100)).toBeUndefined();
        expect(sample.latestBefore(100)).toEqual({
          tick: 0,
          value: 1,
          readStartedAt: 10,
          readCompletedAt: 10,
        });
        expect(sample.read(1_900)).toBeUndefined();
        const after = sample.readAfterPending(1_900);
        monotonic.mockReturnValue(2_050);
        held.resolve(2);
        expect(await after).toEqual({
          tick: 1_900,
          value: 3,
          readStartedAt: 2_050,
          readCompletedAt: 2_050,
        });
        expect(sample.latestBefore(5_000)).toBeUndefined();
      } finally {
        monotonic.mockRestore();
      }
    },
  );

  it.skipIf(process.platform !== "linux")(
    "reads the steal of the thread's vCPU when the reading before the stall was held up",
    async () => {
      jest.useFakeTimers();
      const monotonic = spyOn(performance, "now").mockReturnValue(0);
      const vcpu = spyOn(scheduler, "parseThreadVcpu").mockReturnValue(0);
      const recovered = mock<Parameters<typeof startRendererStallMonitor>[1]>();
      try {
        startRendererStallMonitor(() => "none", recovered);
        const tick = async (at: number): Promise<void> => {
          monotonic.mockReturnValue(at);
          jest.advanceTimersByTime(100);
          await Promise.resolve();
        };
        await tick(100);
        // The reading of this tick completes only after the stall began.
        monotonic.mockReturnValue(200);
        jest.advanceTimersByTime(100);
        monotonic.mockReturnValue(2_000);
        await Promise.resolve();
        await tick(2_700);
        expect(recovered).toHaveBeenCalledTimes(1);
        const cpu = await recovered.mock.calls[0]?.[2];
        expect(cpu?.mainThreadVcpuStealMs).toEqual(expect.any(Number));
      } finally {
        resetRendererStallsForTests();
        vcpu.mockRestore();
        monotonic.mockRestore();
        jest.useRealTimers();
      }
    },
  );

  it("keeps the latest eight stalls", () => {
    for (let i = 0; i < 10; i++) {
      recordRendererTick(i * 10_000 + 3_000, 3_000, () => "none");
    }
    const stalls = rendererStallsBetween(0, 1_000_000);
    expect(stalls).toHaveLength(8);
    expect(stalls[0]?.startedAt).toBe(20_100);
  });

  it("sums the collector pauses that overlap a stall and names the longest", () => {
    const events = [
      { endedAt: 500, durationMs: 40, kind: "minor" },
      { endedAt: 5_000, durationMs: 300, kind: "major" },
      { endedAt: 5_800, durationMs: 20, kind: "minor" },
    ];
    expect(summarizeGcBetween(events, 4_000, 6_000)).toEqual({
      gcMs: 320,
      gcCount: 2,
      gcLongest: "major 300 ms",
    });
    expect(summarizeGcBetween(events, 1_000, 2_000)).toEqual({
      gcMs: 0,
      gcCount: 0,
    });
  });

  it("names the open work and its largest request body, without request ids", () => {
    expect(
      stallWorkEvidence(
        "POST v1/chat/completions handler age=6s requestId=f2f54803-d7fa; renderer ingress api requestId=aa-1 requestContentLength=5088944, api requestId=bb-2 requestContentLength=1443393",
      ),
    ).toEqual({
      largestRequestBytes: 5_088_944,
      openWork:
        "POST v1/chat/completions handler age=6s; renderer ingress api requestContentLength=5088944, api requestContentLength=1443393",
    });
    expect(stallWorkEvidence("none")).toEqual({
      largestRequestBytes: 0,
      openWork: "none",
    });
  });
});
