import { describe, expect, it } from "bun:test";

import {
  cgroupCpuUsageMs,
  cpuThrottleWindow,
  describeHostContainerCpu,
  describeProcessCpu,
  parseProcessCpu,
  describeHostCpuContention,
  describeHostCpuSteal,
  describeSchedulerEvidence,
  gcThreadCpuMs,
  hostCpuStealPercent,
  hostCpuWindow,
  isHostCpuStealLag,
  isLagBeforeTraffic,
  parseCgroupCpuStat,
  parseHostCpuSample,
  parseThreadVcpu,
  parseVoluntarySwitches,
  peakVcpuStealMs,
  pressureWindow,
  readSchedulerAfterStall,
  readThreadSchedulerSample,
  schedulerReadBeforeStall,
  schedulerReadWindow,
  schedulerStallBounds,
  stolenStallMs,
  threadSchedulerDelta,
  vcpuStealMs,
} from "./event-loop-scheduler";

describe("hostCpuStealPercent", () => {
  it("matches the hourly host capture and excludes already counted guest ticks", () => {
    const before = parseHostCpuSample("cpu  200 0 100 600 0 0 0 100 20 0");
    const after = parseHostCpuSample(
      "cpu  230 0 120 890 30 0 0 730 40 0\ncpu0 0 0 0 0 0 0 0 0",
    );
    expect(hostCpuStealPercent(before, after)).toBe(63);
    expect(
      hostCpuStealPercent(before, { totalTicks: 1100, stealTicks: 100 }),
    ).toBe(0);
  });

  it("omits missing, reset and inconsistent measurements", () => {
    const before = parseHostCpuSample("cpu  200 0 100 600 0 0 0 100");
    expect(parseHostCpuSample("cpu0 1 2 3 4 5 6 7 8")).toBeUndefined();
    expect(parseHostCpuSample("cpu  1 2 3 4 5 6 7")).toBeUndefined();
    expect(parseHostCpuSample("cpu  1 2 3 4 5 6 broken 8")).toBeUndefined();
    expect(hostCpuStealPercent(before, undefined)).toBeUndefined();
    expect(hostCpuStealPercent(before, before)).toBeUndefined();
    expect(
      hostCpuStealPercent(before, { totalTicks: 1100, stealTicks: 99 }),
    ).toBeUndefined();
    expect(
      hostCpuStealPercent(before, { totalTicks: 1100, stealTicks: 201 }),
    ).toBeUndefined();
  });
});

describe("hostCpuWindow", () => {
  it("separates guest utilization from steal and identifies uneven vCPU contention", () => {
    const before = parseHostCpuSample(
      [
        "cpu  20 0 20 120 10 0 0 30 5 0",
        "cpu0 10 0 10 60 5 0 0 15",
        "cpu1 10 0 10 60 5 0 0 15",
      ].join("\n"),
      true,
    );
    const after = parseHostCpuSample(
      [
        "cpu  40 0 40 200 20 0 0 100 10 0",
        "cpu0 20 0 20 75 10 0 0 75",
        "cpu1 20 0 20 125 10 0 0 25",
        "cpu2 5 0 5 60 0 0 0 30",
      ].join("\n"),
      true,
    );
    expect(hostCpuStealPercent(before, after)).toBe(35);
    expect(hostCpuWindow(before, after)).toEqual({
      guestBusyPct: 20,
      idlePct: 40,
      ioWaitPct: 5,
      measuredVcpus: 2,
      peakVcpuStealPct: 60,
    });
  });

  it("omits a breakdown across a counter regression but keeps valid steal evidence", () => {
    const before = parseHostCpuSample("cpu  20 0 20 120 10 0 0 30");
    const after = parseHostCpuSample("cpu  40 0 40 200 9 0 0 100");
    expect(hostCpuStealPercent(before, after)).toBe(37);
    expect(hostCpuWindow(before, after)).toBeUndefined();
  });
});

describe("describeHostCpuSteal", () => {
  it("reports measured percentages for each qualifying interval", () => {
    expect(describeHostCpuSteal(40, 67)).toBe(
      "40% host CPU steal in the lag window, 67% host CPU steal in the scheduler sample bracketing the stall",
    );
    expect(describeHostCpuSteal(30, 42)).toBe(
      "30% host CPU steal in the lag window",
    );
    expect(describeHostCpuSteal(undefined, 50)).toBe(
      "50% host CPU steal in the scheduler sample bracketing the stall",
    );
    expect(describeHostCpuSteal(29, 49)).toBeUndefined();
    expect(describeHostCpuSteal(undefined, undefined)).toBeUndefined();
  });
});

describe("steal while the main thread slept past its timer", () => {
  const stat = (cpu1Steal: number): string =>
    [
      `cpu  1000 0 500 8000 10 0 0 ${String(100 + cpu1Steal)} 0 0`,
      "cpu0 500 0 250 4000 5 0 0 100 0 0",
      `cpu1 500 0 250 4000 5 0 0 ${String(cpu1Steal)} 0 0`,
    ].join("\n");

  it("measures the steal burst on the most affected vCPU", () => {
    const before = parseHostCpuSample(stat(20), true);
    const after = parseHostCpuSample(stat(29), true);
    expect(peakVcpuStealMs(before, after)).toBe(90);
    expect(peakVcpuStealMs(undefined, after)).toBeUndefined();
    expect(vcpuStealMs(before, after, 1)).toBe(90);
    expect(vcpuStealMs(before, after, 0)).toBe(0);
    expect(vcpuStealMs(before, after, 2)).toBeUndefined();
    expect(vcpuStealMs(undefined, after, 1)).toBeUndefined();
  });

  it("reads the vCPU behind a thread name with spaces and brackets", () => {
    const numbers = Array.from({ length: 49 }, (_, i) => String(i + 4));
    expect(parseThreadVcpu(`7 (next (v1) x) S ${numbers.join(" ")}`)).toBe(39);
    expect(parseThreadVcpu("7 (next) S 1 2")).toBeUndefined();
  });

  it("attributes off-CPU time outside the run queue to steal on one vCPU", () => {
    // Prod Vf_xfDoo 12-18 23:27: 108 ms stall, 13 ms CPU, 0 ms run queue,
    // 19-22% VM-wide steal (below the VM-wide thresholds).
    const evidence = describeHostCpuSteal(19, 22, {
      offCpuMs: 95,
      peakVcpuStealMs: 90,
    });
    expect(evidence).toBe(
      "90 ms stolen from one vCPU while the main thread was 95 ms off CPU outside the run queue",
    );
    expect(isHostCpuStealLag(evidence, "outside-cpu-and-runnable-wait")).toBe(
      true,
    );
  });

  it("keeps the lag in the application path when the burst is too small", () => {
    expect(
      describeHostCpuSteal(19, 22, { offCpuMs: 95, peakVcpuStealMs: 40 }),
    ).toBeUndefined();
    expect(
      describeHostCpuSteal(19, 22, {
        offCpuMs: 95,
        peakVcpuStealMs: undefined,
      }),
    ).toBeUndefined();
  });

  it("attributes a stall that only the wait pushed over the threshold to steal", () => {
    // Prod TzPJY0Ys 12-19 01:15 S1: 97 ms stall, 52 ms thread CPU, 25 ms
    // runnable wait, 48% steal in the bracket, 21% in the window, 52% idle.
    const waited = {
      stallMs: 97,
      threadCpuMs: 52,
      lagThresholdMs: 100,
      guestIdlePct: 52,
    };
    const evidence = describeHostCpuSteal(21, 48, undefined, waited);
    expect(evidence).toBe(
      "at least 44 ms of the 97 ms stall passed off CPU or waiting runnable during 48% host CPU steal with 52% of the guest idle; the thread CPU counter stayed below the 100 ms lag threshold",
    );
    expect(isHostCpuStealLag(evidence, "no-dominant-scheduler-counter")).toBe(
      true,
    );
  });

  it("keeps the wait in the application path without steal, idle CPUs or with heavy own CPU", () => {
    const waited = {
      stallMs: 97,
      threadCpuMs: 52,
      lagThresholdMs: 100,
      guestIdlePct: 52,
    };
    expect(describeHostCpuSteal(21, 29, undefined, waited)).toBeUndefined();
    expect(
      describeHostCpuSteal(21, 48, undefined, { ...waited, guestIdlePct: 10 }),
    ).toBeUndefined();
    expect(
      describeHostCpuSteal(21, 48, undefined, {
        ...waited,
        stallMs: 180,
        threadCpuMs: 120,
      }),
    ).toBeUndefined();
    expect(
      describeHostCpuSteal(21, 48, undefined, {
        ...waited,
        guestIdlePct: undefined,
      }),
    ).toBeUndefined();
  });

  it("reports bracketed CPU without inventing off-CPU time", () => {
    const evidence = describeHostCpuSteal(25, 64, undefined, {
      stallMs: 67,
      threadCpuMs: 82,
      lagThresholdMs: 100,
      guestIdlePct: 44,
    });
    expect(evidence).toContain(
      "82 ms of thread CPU was charged in the scheduler sample bracketing the 67 ms stall",
    );
    expect(evidence).not.toContain("passed off CPU");
    expect(isHostCpuStealLag(evidence, "no-dominant-scheduler-counter")).toBe(
      true,
    );
  });
});

describe("host CPU steal attribution", () => {
  it("counts only steal from the thread's own vCPU that fell inside the stall", () => {
    // Prod 5UNrcYvC 2027-01-01 07:55:02: 178 ms, 160 ms stolen from one vCPU.
    expect(stolenStallMs(160, 61, 178)).toBe(99);
    expect(stolenStallMs(140, 61, 178)).toBeUndefined();
    expect(stolenStallMs(undefined, 61, 178)).toBeUndefined();
    expect(stolenStallMs(160, undefined, 178)).toBeUndefined();
  });

  it("keeps a stall dominated by application CPU in the application path", () => {
    const steal = describeHostCpuSteal(38, 58);
    expect(isHostCpuStealLag(steal, "main-thread-cpu")).toBe(false);
    expect(isHostCpuStealLag(undefined, "no-timer-sample")).toBe(false);
    expect(isHostCpuStealLag(steal, "mostly-off-cpu-with-runnable-wait")).toBe(
      true,
    );
    // Application CPU that steal cannot account for stays an app stall.
    expect(
      isHostCpuStealLag(steal, "main-thread-cpu", {
        stallMs: 300,
        stallThreadCpuMs: 290,
        stealPct: 20,
      }),
    ).toBe(false);
  });

  it("counts steal inside the thread's CPU time on kernels without paravirt time accounting", () => {
    // Prod 9IkJ-zjq 12-08 22:50: 193 ms "CPU" in a 190 ms stall, 69% steal.
    const steal = describeHostCpuSteal(43, 69);
    expect(
      isHostCpuStealLag(steal, "main-thread-cpu", {
        stallMs: 190,
        stallThreadCpuMs: 193,
        stealPct: 69,
      }),
    ).toBe(true);
    expect(
      isHostCpuStealLag(undefined, "main-thread-cpu", {
        stallMs: 190,
        stallThreadCpuMs: 193,
        stealPct: 69,
      }),
    ).toBe(false);
  });

  it("attributes thread CPU without any JavaScript sample to steal", () => {
    // Prod CUlIIniy 12-09 14:00: 156 ms "CPU", 162 ms stall, 31% steal.
    const steal = describeHostCpuSteal(31, undefined);
    const stall = { stallMs: 162, stallThreadCpuMs: 156, stealPct: 31 };
    expect(isHostCpuStealLag(steal, "main-thread-cpu", stall)).toBe(false);
    expect(
      isHostCpuStealLag(steal, "main-thread-cpu", {
        ...stall,
        noJsSamples: true,
      }),
    ).toBe(true);
  });
});

describe("describeSchedulerEvidence", () => {
  it("distinguishes main-thread work from runnable scheduler wait", () => {
    expect(describeSchedulerEvidence({ stallThreadCpuMs: 130 }, 135)).toBe(
      "main-thread-cpu",
    );
    expect(
      describeSchedulerEvidence(
        { stallThreadCpuMs: 12, stallRunQueueMs: 174 },
        200,
      ),
    ).toBe("main-thread-runnable-wait");
  });

  it("excludes the scheduled 50 ms from CPU attribution and identifies off-CPU time", () => {
    expect(
      describeSchedulerEvidence(
        { stallThreadCpuMs: 78, stallRunQueueMs: 35 },
        84,
        50,
      ),
    ).toBe("no-dominant-scheduler-counter");
    expect(
      describeSchedulerEvidence(
        { stallThreadCpuMs: 418, stallRunQueueMs: 6 },
        917,
        50,
      ),
    ).toBe("outside-cpu-and-runnable-wait");
  });

  it("names a garbage collection only when the collector's threads explain the wait", () => {
    // Prod lCRQ0fCh2ymRkTSm: 207 ms stall, 4 ms thread CPU, 11 ms run queue.
    const waiting = { stallThreadCpuMs: 4, stallRunQueueMs: 11 };
    expect(
      describeSchedulerEvidence(
        { ...waiting, stallGcThreadCpuMs: 380 },
        207,
        56,
      ),
    ).toBe("garbage-collection");
    expect(
      describeSchedulerEvidence(
        { ...waiting, stallGcThreadCpuMs: 30 },
        207,
        56,
      ),
    ).toBe("outside-cpu-and-runnable-wait");
    // Prod 2kUJ_y6gGsGEaGsz: the main thread ran between the collector's stops.
    expect(
      describeSchedulerEvidence(
        { stallThreadCpuMs: 73, stallRunQueueMs: 39, stallGcThreadCpuMs: 112 },
        108,
        56,
      ),
    ).toBe("garbage-collection");
  });

  it("bounds runnable wait without assigning the whole sampled interval to the stall", () => {
    // 94 ms of timer delay, 144 ms between read starts and 22 ms for the trailing read.
    const counters = { stallThreadCpuMs: 18, stallRunQueueMs: 90 };
    expect(schedulerStallBounds(counters, 94, 72)).toEqual({
      maxOutsideStallMs: 72,
      minOnCpuMs: 0,
      minOffCpuMs: 75,
      minRunnableWaitMs: 17,
      minOffCpuOutsideRunnableWaitMs: 0,
    });
    expect(describeSchedulerEvidence(counters, 94, 72)).toBe(
      "mostly-off-cpu-with-runnable-wait",
    );
    // All 90 ms of runnable wait could have fallen outside a shorter stall.
    expect(describeSchedulerEvidence(counters, 70, 90)).toBe(
      "no-dominant-scheduler-counter",
    );
    expect(schedulerStallBounds(undefined, 94, 72)).toBeUndefined();
  });

  it("keeps ambiguous or unavailable scheduler evidence explicit", () => {
    expect(describeSchedulerEvidence({ stallThreadCpuMs: 12 }, 200)).toBe(
      "no-dominant-scheduler-counter",
    );
    expect(describeSchedulerEvidence(undefined, 200)).toBe(
      "no-scheduler-sample",
    );
  });

  it("reports the measured CPU and off-CPU lower bounds for mixed stalls", () => {
    expect(
      schedulerStallBounds(
        { stallThreadCpuMs: 60, stallRunQueueMs: 31 },
        120,
        50,
      ),
    ).toEqual({
      maxOutsideStallMs: 50,
      minOnCpuMs: 9,
      minOffCpuMs: 59,
      minRunnableWaitMs: 0,
      minOffCpuOutsideRunnableWaitMs: 28,
    });
    expect(
      schedulerStallBounds({ stallThreadCpuMs: 60 }, 120, 50),
    ).toMatchObject({
      minOnCpuMs: 9,
      minOffCpuOutsideRunnableWaitMs: undefined,
    });
  });
});

describe("scheduler sample coverage", () => {
  it("keeps the last complete pre-stall read when a newer read overlaps", () => {
    const preceding = { readStartedAt: 10, readElapsedMs: 8 };
    const overlapping = { readStartedAt: 45, readElapsedMs: 90 };
    const trailing = { readStartedAt: 252, readElapsedMs: 12 };
    const before = schedulerReadBeforeStall(overlapping, preceding, 50);
    expect(before).toBe(preceding);
    expect(schedulerReadWindow(before, trailing, 50, 250)).toEqual({
      coverage: "bracketed",
      outsideStallMs: 54,
    });
    expect(schedulerReadBeforeStall(overlapping, preceding, 135)).toBe(
      overlapping,
    );
    expect(schedulerReadBeforeStall(overlapping, preceding, 17)).toBe(
      overlapping,
    );
  });

  it("starts a trailing read if the ticker shared a read already in flight", async () => {
    const pending = { readStartedAt: 50, readElapsedMs: 221 };
    const trailing = { readStartedAt: 272, readElapsedMs: 6 };
    let additionalReads = 0;
    const read = async (): Promise<typeof trailing> => {
      additionalReads++;
      return trailing;
    };
    expect(
      await readSchedulerAfterStall(Promise.resolve(pending), read, 270),
    ).toBe(trailing);
    expect(
      await readSchedulerAfterStall(Promise.resolve(trailing), read, 270),
    ).toBe(trailing);
    expect(additionalReads).toBe(1);
  });

  it("bounds counters across slow reads that still bracket the delay", () => {
    const before = { readStartedAt: 0, readElapsedMs: 85 };
    const after = { readStartedAt: 252, readElapsedMs: 82 };
    expect(schedulerReadWindow(before, after, 50, 252)).toEqual({
      coverage: "before-read-overlapped-stall",
    });
    expect(schedulerReadWindow(before, after, 90, 252)).toEqual({
      coverage: "bracketed",
      outsideStallMs: 172,
    });
    expect(schedulerReadWindow(undefined, after, 90, 252)).toEqual({
      coverage: "no-before-read",
    });
    expect(schedulerReadWindow(before, after, 90, 270)).toEqual({
      coverage: "after-read-started-during-stall",
    });
  });
});

describe("cpuThrottleWindow", () => {
  it("distinguishes quota throttling from an available zero sample", () => {
    const initial = { periods: 2, microseconds: 20_000 };
    expect(cpuThrottleWindow(initial, initial)).toEqual({
      throttledPeriods: 0,
      throttledMs: 0,
    });
    expect(
      cpuThrottleWindow(initial, { periods: 5, microseconds: 112_500 }),
    ).toEqual({ throttledPeriods: 3, throttledMs: 93 });
    expect(
      cpuThrottleWindow(initial, { periods: 1, microseconds: 19_000 }),
    ).toBeUndefined();
  });
});

describe("cgroupCpuUsageMs", () => {
  it("records used CPU across cores even when there was no quota throttling", () => {
    const before = parseCgroupCpuStat(
      "usage_usec 1234000\nnr_throttled 0\nthrottled_usec 0\n",
    );
    const after = parseCgroupCpuStat(
      "usage_usec 8234000\nnr_throttled 0\nthrottled_usec 0\n",
    );
    expect(cgroupCpuUsageMs(before, after)).toBe(7000);
    expect(cpuThrottleWindow(before?.quota, after?.quota)).toEqual({
      throttledPeriods: 0,
      throttledMs: 0,
    });
  });

  it("keeps missing and reset usage counters distinct from measured zero", () => {
    const usageOnly = parseCgroupCpuStat("usage_usec 1000\n");
    expect(usageOnly?.quota).toBeUndefined();
    expect(cgroupCpuUsageMs(usageOnly, usageOnly)).toBe(0);
    expect(
      cgroupCpuUsageMs(usageOnly, parseCgroupCpuStat("usage_usec 0")),
    ).toBeUndefined();
    expect(
      cgroupCpuUsageMs(usageOnly, parseCgroupCpuStat("usage_usec broken")),
    ).toBeUndefined();
  });
});

describe("threadSchedulerDelta", () => {
  it("reports the loop thread's CPU and runnable wait between ticks", () => {
    expect(
      threadSchedulerDelta(
        { cpuNs: 20_000_000, runQueueNs: 10_000_000 },
        { cpuNs: 32_000_000, runQueueNs: 184_000_000 },
      ),
    ).toEqual({ stallThreadCpuMs: 12, stallRunQueueMs: 174 });
  });

  it("leaves runnable wait absent when the host reports no increase", () => {
    expect(
      threadSchedulerDelta(
        { cpuNs: 20_000_000, runQueueNs: 0 },
        { cpuNs: 102_000_000, runQueueNs: 0 },
      ),
    ).toEqual({ stallThreadCpuMs: 82 });
  });

  it("counts the thread's blocking waits between the samples", () => {
    expect(
      threadSchedulerDelta(
        { cpuNs: 20_000_000, runQueueNs: 0, voluntarySwitches: 400 },
        { cpuNs: 21_000_000, runQueueNs: 0, voluntarySwitches: 403 },
      ),
    ).toEqual({ stallThreadCpuMs: 1, stallVoluntarySwitches: 3 });
    expect(
      parseVoluntarySwitches(
        "Name:\tbun\nvoluntary_ctxt_switches:\t1234\nnonvoluntary_ctxt_switches:\t9\n",
      ),
    ).toBe(1234);
    expect(parseVoluntarySwitches("Name:\tbun\n")).toBeUndefined();
  });

  it("leaves the measurement absent when a sample is unavailable", () => {
    expect(
      threadSchedulerDelta(
        { cpuNs: 20_000_000, runQueueNs: 10_000_000 },
        undefined,
      ),
    ).toBeUndefined();
  });

  it("samples the main thread when Linux exposes schedstat", async () => {
    const before = await readThreadSchedulerSample();
    if (before) {
      const target = performance.now() + 10;
      while (performance.now() < target) {
        // Burn CPU on the calling thread.
      }
      const delta = threadSchedulerDelta(
        before,
        await readThreadSchedulerSample(),
      );
      expect(delta?.stallThreadCpuMs).toBeGreaterThan(0);
    }
  });

  it("sees a full collection that the main thread only waits for", async () => {
    const kept: { index: number; text: string; list: number[] }[] = [];
    for (let index = 0; index < 400_000; index++) {
      kept.push({ index, text: String(index), list: [index] });
    }
    await Bun.sleep(100);
    const before = await readThreadSchedulerSample();
    Bun.gc(true);
    const delta = threadSchedulerDelta(
      before,
      await readThreadSchedulerSample(),
    );
    expect(kept).toHaveLength(400_000);
    if (delta) {
      // How the work is shared with the main thread depends on the free cores.
      // Idle collector threads would report 0.
      expect(delta.stallGcThreadCpuMs).toBeGreaterThan(10);
    }
    // The first window after the start has nothing to compare with.
    expect(gcThreadCpuMs(undefined, before)).toBeUndefined();
  });
});

describe("pressureWindow", () => {
  it("reports host and cgroup contention over the lag window in milliseconds", () => {
    expect(
      pressureWindow({ host: 1000, cgroup: 0 }, { host: 281400, cgroup: 0 }),
    ).toEqual({ hostSomeMs: 280, cgroupSomeMs: 0 });
  });

  it("keeps missing and reset counters distinct from measured zero pressure", () => {
    expect(pressureWindow(undefined, { host: 100 })).toBeUndefined();
    expect(pressureWindow({ cgroup: 2000 }, { cgroup: 0 })).toBeUndefined();
    expect(pressureWindow({ host: 0 }, { host: 23000 })).toEqual({
      hostSomeMs: 23,
      cgroupSomeMs: undefined,
    });
  });
});

describe("describeHostCpuContention", () => {
  const saturated = {
    guestBusyPct: 79,
    idlePct: 1,
    ioWaitPct: 0,
    measuredVcpus: 4,
    peakVcpuStealPct: 22,
  };

  it("names a runnable wait on a host saturated outside the container", () => {
    expect(
      describeHostCpuContention(
        saturated,
        899,
        5007,
        "main-thread-runnable-wait",
      ),
    ).toBe("host 1% idle, this container used 6% of the busy CPU time");
  });

  it("names a short runnable wait inside a partly idle window", () => {
    // Prod K-Mi1h5y 12-11 13:31: 178 ms stall in a 5 s window, 25% idle.
    expect(
      describeHostCpuContention(
        {
          guestBusyPct: 62,
          idlePct: 25,
          ioWaitPct: 0,
          measuredVcpus: 4,
          peakVcpuStealPct: 14,
        },
        777,
        5001,
        "main-thread-runnable-wait",
      ),
    ).toBe("host 25% idle, this container used 6% of the busy CPU time");
  });

  it("leaves the container's own load and idle hosts alone", () => {
    expect(
      describeHostCpuContention(
        saturated,
        12_000,
        5007,
        "main-thread-runnable-wait",
      ),
    ).toBeUndefined();
    expect(
      describeHostCpuContention(
        { ...saturated, guestBusyPct: 9, idlePct: 66 },
        899,
        5007,
        "main-thread-runnable-wait",
      ),
    ).toBeUndefined();
    expect(
      describeHostCpuContention(saturated, 899, 5007, "main-thread-cpu"),
    ).toBeUndefined();
  });
});

describe("isLagBeforeTraffic", () => {
  it("counts a stall before the proxy bound, with nothing in flight, as boot lag", () => {
    // prod 21226b10 12-11 16:24: 2.1 s cron warm-up stall at uptime 13 s
    expect(
      isLagBeforeTraffic({
        webProxyBound: false,
        inFlightRequestsAtRecovery: "none",
      }),
    ).toBe(true);
  });

  it("keeps lag rows once traffic can wait", () => {
    expect(
      isLagBeforeTraffic({
        webProxyBound: true,
        inFlightRequestsAtRecovery: "none",
      }),
    ).toBe(false);
    expect(
      isLagBeforeTraffic({
        webProxyBound: false,
        inFlightRequestsAtRecovery: "GET /api x1",
      }),
    ).toBe(false);
    expect(isLagBeforeTraffic(null)).toBe(false);
    expect(isLagBeforeTraffic(undefined)).toBe(false);
  });
});

describe("describeHostContainerCpu", () => {
  const at = Date.UTC(2026, 11, 19, 17, 4, 5);
  const raw = JSON.stringify({
    samples: [
      {
        at: at / 1000 - 60,
        busyPct: 20,
        stealPct: 1,
        containers: { caddy: 0.1 },
      },
      {
        at: at / 1000,
        busyPct: 68,
        stealPct: 7,
        containers: { "prod-postgres": 1.2, "next-vibe-app": 0.8 },
      },
    ],
  });

  it("names the containers that held the CPUs around the lag window", () => {
    expect(describeHostContainerCpu(raw, at - 1000, at + 500)).toBe(
      "17:04:05 busy 68% steal 7%, scheduler-charged vCPUs: prod-postgres 1.2, next-vibe-app 0.8",
    );
  });

  it("returns nothing for samples outside the window or a broken file", () => {
    expect(describeHostContainerCpu(raw, at + 60_000, at + 61_000)).toBe(
      undefined,
    );
    expect(describeHostContainerCpu("{", at, at)).toBe(undefined);
    expect(describeHostContainerCpu('{"samples":[{"at":"x"}]}', at, at)).toBe(
      undefined,
    );
  });
});

describe("process CPU of a lag window", () => {
  it("reads name and CPU time from a stat line whose name holds spaces", () => {
    const stat =
      "42 (next-server (v1) R 1 42 42 0 -1 4194304 5 0 0 0 900 20 0 0 20 0 9 0 1";
    expect(parseProcessCpu(stat)).toEqual({
      name: "next-server (v1",
      cpuMs: 9200,
    });
  });

  it("names who used the CPU, this process marked, idle ones left out", () => {
    const before = new Map([
      ["7", { name: "bun", cpuMs: 1000 }],
      ["42", { name: "next-server", cpuMs: 5000 }],
      ["50", { name: "sleep", cpuMs: 10 }],
    ]);
    const after = new Map([
      ["7", { name: "bun", cpuMs: 1560 }],
      ["42", { name: "next-server", cpuMs: 14200 }],
      ["50", { name: "sleep", cpuMs: 10 }],
    ]);
    expect(describeProcessCpu(before, after, 7)).toBe(
      "next-server 9200 ms, bun (this process) 560 ms",
    );
  });
});
