/**
 * PhaseProfiler: a stall inside (or right after) a profiled cron phase must be
 * named by function, so the lag row says what blocked the loop.
 */

import type { SamplingProfile, SamplingProfileStackFrame } from "bun:jsc";
import * as jsc from "bun:jsc";
import { describe, expect, it, jest, mock, spyOn } from "bun:test";

import { coreEnv } from "../../core/env";
import { defaultLocale } from "../../core/i18n/core/config";
import { Environment } from "../../env/env-util";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  describeStallProfile,
  PhaseProfiler,
  stallTimerOccurrence,
  summarizeTimerStall,
} from "./phase-profiler";
import { RunningTaskRegistry } from "./registry";

function blockTheLoopForProfilerTest(ms: number): number {
  const end = performance.now() + ms;
  let acc = 0;
  while (performance.now() < end) {
    acc += Math.sqrt(acc + 1);
  }
  return acc;
}

it("locates a busy frame after idle time using the sampler's monotonic clock", () => {
  const traces: SamplingProfile["stackTraces"]["traces"] = [
    { timestamp: 100.3, frames: [] },
    { timestamp: 100.8, frames: [] },
  ];
  const timer = { startedAt: 1_750, endedAt: 1_850 };
  const start = {
    monotonicMs: 100_000,
    offsetMinMs: -99_000,
    offsetMaxMs: -98_999,
  };
  const end = { ...start, monotonicMs: 101_000 };
  expect(summarizeTimerStall(traces, 1_000, 2_000, timer).samples).toBe(0);
  expect(summarizeTimerStall(traces, 1_000, 2_000, timer, { start, end })).toEqual(
    expect.objectContaining({
      samples: 1,
      possibleSamples: 1,
      alignmentUncertaintyMs: 1,
    }),
  );
  expect(
    summarizeTimerStall(traces, 1_000, 2_000, timer, {
      start: end,
      end,
    }).samples,
  ).toBe(0);
});

it("keeps the application caller beyond native and dependency frames", () => {
  const native: SamplingProfileStackFrame = {
    sourceID: 0,
    name: "stringify",
    location: "",
    line: 1,
    column: 1,
    category: "Baseline",
    flags: 0,
  };
  const dependency = {
    ...native,
    name: "buildQueryFromSourceParams",
    sourceURL: "/app/node_modules/drizzle-orm/sql/sql.js",
  };
  const caller = {
    ...native,
    name: "touchLastSynced",
    sourceURL: "/app/src/vibe/remote-connection/repository.ts",
  };
  const summary = summarizeTimerStall(
    [{
      timestamp: 100,
      frames: [native, dependency, dependency, dependency, dependency, dependency, caller],
    }],
    1_000,
    1_010,
    { startedAt: 1_000, endedAt: 1_010 },
  );
  expect(summary.hotStacks).toContain("touchLastSynced");
});

it("retains a profiler-window timer only when it fits inside the observed stall", () => {
  const frame: SamplingProfileStackFrame = {
    sourceID: 1,
    name: "trace",
    location: "",
    sourceURL: "/app/.next-prod/server/chunks/392970.js",
    line: 1,
    column: 2345,
    category: "Baseline",
    flags: 0,
  };
  const timerStall = summarizeTimerStall(
    [{ timestamp: 100, frames: [frame] }],
    1_000,
    2_000,
    { startedAt: 1_000, endedAt: 2_000, source: "profile-window-timer" },
  );
  const previous = globalThis.__vibeStallProfiles;
  globalThis.__vibeStallProfiles = [{
    sessionStartedAt: 900,
    sessionEndedAt: 2_000,
    timerStall,
    streakMs: 16,
    earliestStreakStartMs: 1_000,
    latestStreakEndMs: 2_000,
    phases: "",
    hotFrames: "",
    hotStacks: "",
    hotNative: "",
    gcSamples: 0,
    totalSamples: 1,
    windowSampleCount: 1,
    sampledSpanMs: 0,
  }];
  try {
    const retained = stallTimerOccurrence(describeStallProfile(1_100, 950));
    expect(retained).toMatchObject({
      timerStallSamples: 1,
      timerStallStartedAt: 1_000,
      timerStallEndedAt: 2_000,
      timerStallSource: "profile-window-timer",
      timerStallHotFrames: "trace /app/.next-prod/server/chunks/392970.js:1:2345 x1",
    });
    expect(describeStallProfile(1_000, 950)?.timerStallSamples).toBeUndefined();
  } finally {
    globalThis.__vibeStallProfiles = previous;
  }
});

function fixtureSampler(streakMs: number, intervalMs = 1): {
  completeAtWindowEnd: () => Promise<void>;
  restore: () => void;
} {
  const result = Promise.withResolvers<SamplingProfile>();
  const sample = spyOn(jsc, "profile").mockReturnValueOnce(result.promise);
  const frame: SamplingProfileStackFrame = {
    sourceID: 1,
    name: blockTheLoopForProfilerTest.name,
    location: "",
    sourceURL: import.meta.path,
    line: 1,
    column: 1,
    category: "Baseline",
    flags: 0,
  };

  return {
    async completeAtWindowEnd(): Promise<void> {
      const [call] = sample.mock.calls;
      expect(call).toBeDefined();
      await call[0]();
      result.resolve({
        functions: "",
        bytecodes: "",
        stackTraces: {
          interval: intervalMs / 1000,
          sources: [{ sourceID: frame.sourceID, url: frame.sourceURL }],
          traces: [
            { timestamp: 0, frames: [] },
            ...Array.from(
              Array<undefined>(Math.ceil(streakMs / intervalMs)).keys(),
              (index) => ({
                timestamp: (50 + index * intervalMs) / 1000,
                frames: [frame],
              }),
            ),
          ],
        },
      });
    },
    restore: (): void => sample.mockRestore(),
  };
}

describe("PhaseProfiler", () => {
  it("waits for the native profile to return before sampling a newly held phase", async () => {
    const emptyProfile: SamplingProfile = {
      functions: "",
      bytecodes: "",
      stackTraces: { interval: 0.001, sources: [], traces: [] },
    };
    const first = Promise.withResolvers<SamplingProfile>();
    const second = Promise.withResolvers<SamplingProfile>();
    const sample = spyOn(jsc, "profile")
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const logger = createEndpointLogger(false, defaultLocale);
    const endFirst = PhaseProfiler.hold("cron:first", logger);
    let endSecond: (() => void) | undefined;
    try {
      await new Promise<void>((resolve) => setImmediate(resolve));
      expect(sample.mock.calls).toHaveLength(1);
      endFirst();
      const firstFlush = PhaseProfiler.flush(Date.now());
      endSecond = PhaseProfiler.hold("cron:second", logger);
      await new Promise<void>((resolve) => setImmediate(resolve));
      expect(sample.mock.calls).toHaveLength(1);
      first.resolve(emptyProfile);
      await firstFlush;
      await new Promise<void>((resolve) => setImmediate(resolve));
      expect(sample.mock.calls).toHaveLength(2);
    } finally {
      endFirst();
      endSecond?.();
      first.resolve(emptyProfile);
      second.resolve(emptyProfile);
      await PhaseProfiler.flush(Date.now());
      sample.mockRestore();
    }
  });

  it("rotates continuous windows during a phase and carries its label through the tail", async () => {
    jest.useFakeTimers();
    const emptyProfile: SamplingProfile = {
      functions: "",
      bytecodes: "",
      stackTraces: { interval: 0.016, sources: [], traces: [] },
    };
    const windows = Array.from({ length: 4 }, () =>
      Promise.withResolvers<SamplingProfile>(),
    );
    const sample = spyOn(jsc, "profile");
    for (const win of windows) {
      sample.mockReturnValueOnce(win.promise);
    }
    const waitForCall = async (count: number): Promise<void> => {
      for (let i = 0; i < 20 && sample.mock.calls.length < count; i++) {
        await Promise.resolve();
      }
      expect(sample.mock.calls.length).toBeGreaterThanOrEqual(count);
    };
    const completeWindow = async (index: number): Promise<void> => {
      const call = sample.mock.calls[index];
      expect(call).toBeDefined();
      await call[0]();
      windows[index]?.resolve(emptyProfile);
    };
    const logger = createEndpointLogger(false, defaultLocale);
    PhaseProfiler.startContinuous(logger);
    const end = PhaseProfiler.hold("cron:slow", logger);
    try {
      await waitForCall(1);
      const activeAt = Date.now() + 1_000;
      jest.advanceTimersByTime(2_000);
      await completeWindow(0);
      await waitForCall(2);
      expect(sample.mock.calls.map((call) => call[1])).toEqual([
        16_000, 16_000,
      ]);
      expect(PhaseProfiler.profileCovering(activeAt)?.phases).toContain(
        "cron:slow",
      );

      jest.advanceTimersByTime(1_900);
      end();
      jest.advanceTimersByTime(100);
      await completeWindow(1);
      await waitForCall(3);
      jest.advanceTimersByTime(1);
      const tailAt = Date.now();
      jest.advanceTimersByTime(2_000);
      await completeWindow(2);
      await waitForCall(4);
      expect(PhaseProfiler.profileCovering(tailAt)?.phases).toContain(
        "cron:slow",
      );
    } finally {
      end();
      PhaseProfiler.stopContinuous();
      const flushPromise = PhaseProfiler.flush(Date.now());
      for (let i = 0; i < windows.length; i++) {
        windows[i]?.resolve(emptyProfile);
      }
      await flushPromise;
      sample.mockRestore();
      jest.useRealTimers();
    }
  });

  it("names the function behind a stall that starts right after the phase", async () => {
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const sampler = fixtureSampler(300);
    try {
      const end = PhaseProfiler.hold("cron-post:test", logger);
      await Bun.sleep(50);
      const sampling = sampler.completeAtWindowEnd();
      end();
      // The fixture's stall comes after the phase ended, inside the real tail.
      const stallAt = Date.now();
      const endWarmup = RunningTaskRegistry.beginPhase(
        "pulse-warmup:fixture-import",
      );
      try {
        await Bun.sleep(300);
      } finally {
        endWarmup();
      }
      const stallEndedAt = Date.now();
      await sampling;
      await PhaseProfiler.flush(stallAt);

      const profile = PhaseProfiler.profileCovering(stallAt);
      expect(profile).toBeDefined();
      expect(profile?.streakMs).toBe(300);
      expect(profile?.hotFrames).toContain("blockTheLoopForProfilerTest");
      expect(profile?.phases).toContain("cron-post:test");
      expect(profile?.sessionEndedAt).toBeGreaterThanOrEqual(stallEndedAt);
      expect(profile?.earliestStreakStartMs).toBeGreaterThanOrEqual(
        profile?.sessionStartedAt ?? 0,
      );
      expect(profile?.earliestStreakStartMs).toBeLessThanOrEqual(stallEndedAt);
      expect(profile?.latestStreakEndMs).toBeGreaterThanOrEqual(stallAt);
      expect(profile?.latestStreakEndMs).toBeLessThanOrEqual(profile?.sessionEndedAt ?? 0);
      expect(profile?.totalSamples).toBeGreaterThan(0);
      expect(profile?.windowSampleCount).toBeGreaterThanOrEqual(profile?.totalSamples ?? 0);
      expect(profile?.gcSamples).toBeLessThanOrEqual(profile?.totalSamples ?? 0);
      if (coreEnv.NODE_ENV !== Environment.DEVELOPMENT && profile) {
        expect(warn).toHaveBeenCalledWith(
          "[EventLoop] Stall profiled in a window with cron bookkeeping",
          expect.objectContaining({
            profileWindowStartedAt: new Date(profile.sessionStartedAt).toISOString(),
            profileWindowEndedAt: new Date(profile.sessionEndedAt).toISOString(),
            stallTaskOverlaps: expect.arrayContaining([
              expect.objectContaining({ label: "pulse-warmup:fixture-import" }),
            ]),
          }),
        );
      }
    } finally {
      sampler.restore();
    }
  });

  it("keeps short sampling windows available without reporting a cron stall", async () => {
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const end = PhaseProfiler.hold("cron-post:idle", logger);
    const idleAt = Date.now();
    await Bun.sleep(100);
    end();
    await Bun.sleep(1800);
    const profile = PhaseProfiler.profileCovering(idleAt);
    expect(profile).toBeDefined();
    expect(profile?.streakMs).toBeLessThan(200);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([
    { busyMs: 300, logsStall: false },
    { busyMs: 900, logsStall: true },
  ])(
    "uses the high lag threshold for dev profile dumps ($busyMs ms busy)",
    async ({ busyMs, logsStall }) => {
      const previousEnv = coreEnv.NODE_ENV;
      coreEnv.NODE_ENV = Environment.DEVELOPMENT;
      const warn = mock<EndpointLogger["warn"]>();
      const logger = { ...createEndpointLogger(false, defaultLocale), warn };
      const sampler = fixtureSampler(busyMs);
      try {
        const end = PhaseProfiler.hold("cron-post:dev", logger);
        await Bun.sleep(50);
        const sampling = sampler.completeAtWindowEnd();
        end();
        const stallAt = Date.now();
        await Bun.sleep(busyMs);
        await PhaseProfiler.flush(stallAt);
        await sampling;

        const profile = PhaseProfiler.profileCovering(stallAt);
        expect(profile?.streakMs).toBe(busyMs);
        expect(profile?.hotFrames).toContain("blockTheLoopForProfilerTest");
        expect(warn).toHaveBeenCalledTimes(logsStall ? 1 : 0);
      } finally {
        sampler.restore();
        coreEnv.NODE_ENV = previousEnv;
      }
    },
  );

  it("names a stall outside any phase in continuous mode", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const sampler = fixtureSampler(304, 16);
    PhaseProfiler.startContinuous(logger);
    try {
      await Bun.sleep(50);
      const sampling = sampler.completeAtWindowEnd();
      const stallAt = Date.now();
      await Bun.sleep(300);
      await PhaseProfiler.flush(stallAt);
      await sampling;

      const profile = PhaseProfiler.profileCovering(stallAt);
      expect(profile).toBeDefined();
      expect(profile?.streakMs).toBe(304);
      expect(profile?.hotFrames).toContain("blockTheLoopForProfilerTest");
      expect(profile?.phases).toBe("");
      expect(PhaseProfiler.isContinuous()).toBe(true);
    } finally {
      PhaseProfiler.stopContinuous();
      sampler.restore();
    }
  });

  it("skips unconfirmed continuous cron streaks when paired with the event-loop ticker", async () => {
    const previousEnv = coreEnv.NODE_ENV;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const sampler = fixtureSampler(256, 16);
    PhaseProfiler.startContinuous(logger, { requireTimerStall: true });
    try {
      const end = PhaseProfiler.hold("cron-prep:boot-burst", logger);
      await Bun.sleep(20);
      const sampling = sampler.completeAtWindowEnd();
      const firstAt = Date.now();
      end();
      await PhaseProfiler.flush(firstAt);
      await sampling;
      expect(PhaseProfiler.profileCovering(firstAt)?.streakMs).toBe(256);
      expect(warn).not.toHaveBeenCalled();
    } finally {
      PhaseProfiler.stopContinuous();
      sampler.restore();
      coreEnv.NODE_ENV = previousEnv;
    }
  });

  it.each([
    { lateMs: 53, reports: 0 },
    { lateMs: 180, reports: 1 },
  ])("a ticker $lateMs ms late inside the streak gives $reports reports", async ({ lateMs, reports }) => {
    const previousEnv = coreEnv.NODE_ENV;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    const warn = mock<EndpointLogger["warn"]>();
    const logger = { ...createEndpointLogger(false, defaultLocale), warn };
    const sampler = fixtureSampler(256, 16);
    PhaseProfiler.startContinuous(logger, { requireTimerStall: true });
    try {
      const end = PhaseProfiler.hold("cron-post:real-stall", logger);
      // The fixture's streak starts 50 ms into the window: stall inside it.
      await Bun.sleep(100);
      const sampling = sampler.completeAtWindowEnd();
      const stallStartedAt = Date.now();
      await Bun.sleep(lateMs);
      const stallEndedAt = stallStartedAt + lateMs;
      PhaseProfiler.recordTimerStall(stallStartedAt, stallEndedAt);
      end();
      await PhaseProfiler.flush(stallStartedAt);
      await sampling;
      expect(warn).toHaveBeenCalledTimes(reports);
      if (reports === 0) {
        return;
      }
      expect(warn).toHaveBeenCalledWith(
        "[EventLoop] Stall profiled in a window with cron bookkeeping",
        expect.objectContaining({
          streakMs: 256,
          timerAlignedStall: expect.objectContaining({
            startedAt: stallStartedAt,
            endedAt: stallEndedAt,
            source: "event-loop-ticker",
            delayMs: lateMs,
            taskOverlaps: [],
          }),
        }),
      );
    } finally {
      PhaseProfiler.stopContinuous();
      sampler.restore();
      coreEnv.NODE_ENV = previousEnv;
    }
  });

  it.each([
    { lateMs: 56, logsStall: false },
    { lateMs: 300, logsStall: true },
  ])(
    "a timer $lateMs ms late before the streak reports a stall: $logsStall",
    async ({ lateMs, logsStall }) => {
      const previousEnv = coreEnv.NODE_ENV;
      coreEnv.NODE_ENV = Environment.PRODUCTION;
      const warn = mock<EndpointLogger["warn"]>();
      const logger = { ...createEndpointLogger(false, defaultLocale), warn };
      const sampler = fixtureSampler(256, 16);
      PhaseProfiler.startContinuous(logger, { requireTimerStall: true });
      try {
        const windowStartedAt = Date.now();
        const end = PhaseProfiler.hold("cron-prep:late-elsewhere", logger);
        // The late timer ends as the window opens, before any sample.
        PhaseProfiler.recordTimerStall(windowStartedAt - lateMs, windowStartedAt);
        await Bun.sleep(700);
        const sampling = sampler.completeAtWindowEnd();
        end();
        await PhaseProfiler.flush(Date.now());
        await sampling;
        expect(PhaseProfiler.profileCovering(windowStartedAt)?.streakMs).toBe(256);
        expect(warn).toHaveBeenCalledTimes(logsStall ? 1 : 0);
      } finally {
        PhaseProfiler.stopContinuous();
        sampler.restore();
        coreEnv.NODE_ENV = previousEnv;
      }
    },
  );

  it("describes a renderer pause with the frame that held the loop", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    PhaseProfiler.startContinuous(logger, { requireTimerStall: true });
    try {
      await Bun.sleep(50);
      const stallStartedAt = Date.now();
      blockTheLoopForProfilerTest(300);
      const stallEndedAt = Date.now();
      await PhaseProfiler.flush(stallStartedAt, stallEndedAt);
      const described = describeStallProfile(
        stallEndedAt - stallStartedAt,
        stallStartedAt,
      );
      expect(described?.profileEvidence).toBe("matching-streak");
      expect(described?.profiledHotFrames).toContain(
        "blockTheLoopForProfilerTest",
      );
      expect(
        describeStallProfile(300, stallStartedAt - 60_000)?.profileEvidence,
      ).toBe("no-covering-sample");
    } finally {
      PhaseProfiler.stopContinuous();
    }
  });

  it("captures the real blocked stack with the Bun sampler", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    PhaseProfiler.startContinuous(logger);
    try {
      await Bun.sleep(50);
      const stallAt = Date.now();
      blockTheLoopForProfilerTest(300);
      await PhaseProfiler.flush(stallAt);
      expect(PhaseProfiler.profileCovering(stallAt)?.hotFrames).toContain(
        "blockTheLoopForProfilerTest",
      );
    } finally {
      PhaseProfiler.stopContinuous();
    }
  });
});

it("names profiler window closes that overlap a stall", () => {
  globalThis.__vibeProfilerCloses = [
    {
      startedAt: 1_000,
      resultAt: 1_070,
      resultThreadCpuMs: 8,
      endedAt: 1_080,
      traces: 9_000,
    },
    { startedAt: 5_000, resultAt: 5_003, endedAt: 5_004, traces: 700 },
  ];
  expect(PhaseProfiler.closesDuring(1_050, 1_200)).toBe(
    `70 ms to profile result (8 ms thread CPU charged), 10 ms to summarize 9000 traces at ${new Date(1_000).toISOString()}`,
  );
  expect(PhaseProfiler.closesDuring(5_000, 5_004)).toBe(
    `3 ms to profile result, 1 ms to summarize 700 traces at ${new Date(5_000).toISOString()}`,
  );
  expect(PhaseProfiler.closesDuring(2_000, 3_000)).toBeUndefined();
  globalThis.__vibeProfilerCloses = undefined;
});
