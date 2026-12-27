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
  startRendererStallMonitor,
  summarizeGcBetween,
} from "./renderer-stalls";

describe("renderer stalls", () => {
  afterEach(() => {
    resetRendererStallsForTests();
  });

  it("attributes a stall to the host when estimated steal outweighs renderer CPU", () => {
    expect(
      rendererStallHostSteal(2268, {
        hostCpuStealPct: 40,
        mainThreadCpuMs: 1528,
        cpuUserMs: 2353,
        cpuSystemMs: 409,
      }),
    ).toEqual({
      stallHostCpuStealPct: 40,
      stolenEstimateMs: 907,
      ownCpuEstimateMs: 621,
    });
  });

  it("stores an admitted pause that outlasts the edge readiness probe", () => {
    // Prod S1 2026-12-26 20:04:22: 853 ms, 5% steal, 89% main-thread CPU.
    const busy = {
      hostCpuStealPct: 5,
      mainThreadCpuMs: 760,
      cpuUserMs: 1700,
      cpuSystemMs: 90,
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
    expect(
      rendererStallReport(900, true, { ...busy, hostCpuStealPct: 77 }),
    ).toMatchObject({ kind: "host-steal" });
  });

  it("keeps the deadline equal to the edge probe's own", async () => {
    const probe = await Bun.file(
      `${import.meta.dir}/../../../../ha/edge-lb/readiness.cjs`,
    ).text();
    expect(probe).toContain(`}, ${String(EDGE_READINESS_DEADLINE_MS)});`);
  });

  it("requires strong steal evidence even when the renderer used little CPU", () => {
    const cpu = { mainThreadCpuMs: 550, cpuUserMs: 800, cpuSystemMs: 100 };
    expect(rendererStallHostSteal(2300, cpu)).toBeUndefined();
    expect(
      rendererStallHostSteal(2300, { ...cpu, hostCpuStealPct: 13 }),
    ).toBeUndefined();
  });

  it("keeps the deploy contention stall as an error", () => {
    expect(
      rendererStallHostSteal(9574, {
        hostCpuStealPct: 13,
        mainThreadCpuMs: 4820,
        cpuUserMs: 1,
        cpuSystemMs: 4824,
      }),
    ).toBeUndefined();
  });

  it("uses process CPU without schedstat and keeps CPU-heavy stalls as errors", () => {
    const cpu = { hostCpuStealPct: 30, cpuUserMs: 1000, cpuSystemMs: 200 };
    expect(rendererStallHostSteal(2000, cpu)).toEqual({
      stallHostCpuStealPct: 30,
      stolenEstimateMs: 600,
      ownCpuEstimateMs: 600,
    });
    expect(
      rendererStallHostSteal(2000, { ...cpu, cpuSystemMs: 201 }),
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
});
