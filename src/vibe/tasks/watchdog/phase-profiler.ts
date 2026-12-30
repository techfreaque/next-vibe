/**
 * Phase Profiler
 *
 * Samples the JS thread (JavaScriptCore's sampling profiler, bun:jsc) while a
 * pulse bookkeeping phase (cron-prep / cron-post) runs, plus a short tail, and
 * names the code behind any event-loop stall in that window.
 *
 * Why: the lag monitor learns about a stall only after it ended, so it can say
 * WHEN and WHAT WAS RUNNING, never which function blocked. Prod 2026-11-16 had
 * 0.3-1.2 s stalls (~40 MB heap jump, ~0.9 s system CPU) starting 8-18 ms after
 * every first `cron:ai-run` of a process returned, with no local repro. The
 * sampler runs on its own thread, so it records the blocked stack DURING the
 * stall. It only records while JS runs (idle time costs no samples), and a
 * session is bounded (phase + tail, hard cap), so the overhead stays tiny.
 *
 * Bun only: elsewhere (Next.js on Node, CLI under tsx) every call is a no-op.
 */

import "server-only";

import type * as BunJscModule from "bun:jsc";
import type { SamplingProfile, SamplingProfileStackFrame } from "bun:jsc";

import { coreEnv } from "../../core/env";
import { Environment } from "../../env/env-util";
import type { EndpointLogger } from "../../logger/types";
import { loadProfilerClock, type ProfilerClockReading } from "./profiler-clock";
import { RunningTaskRegistry } from "./registry";

/** Keep sampling this long after the last phase ended (stall shows up after). */
const TAIL_MS = 1500;
/** Hard cap per session: a phase that never ends must not profile forever. */
const MAX_SESSION_MS = 60_000;
/**
 * The native sampler materializes all traces on the app thread when it stops.
 * Budget about 125 continuous samples per 2-second window (6+ samples per
 * 100 ms stall): 8 ms cadence still closed 68 traces in 110 ms under host
 * contention in production.
 */
const CONTINUOUS_WINDOW_MS = 2_000;
const CONTINUOUS_SAMPLE_INTERVAL_US = 16_000;
/**
 * Minimum continuous window-timer overrun (ms) that confirms the event loop
 * actually stalled across a window cut before the external ticker fired.
 */
const WINDOW_TIMER_STALL_MS = 50;
/** The server's event-loop ticker fires this often. */
export const EVENT_LOOP_TICK_MS = 50;
/** Sample explicit phase-only captures at JSC's default rate. */
const SAMPLE_INTERVAL_US = 1000;
/** Baseline gap threshold between samples in a busy streak. */
const STREAK_GAP_S = 0.005;
/** Log a profiled cron phase stall as its own row from this long. */
const STALL_REPORT_MS = 200;
/** Dev startup and lazy imports can cause short streaks. Dump only high lag. */
const DEV_STALL_REPORT_MS = 500;
/** Completed sampling windows kept for the lag row, including idle ones. */
const RECENT_RING_SIZE = 10;
/** The lag row waits at most this long for the covering session's summary. */
const FLUSH_WAIT_MS = 2000;

interface PhaseWindow {
  label: string;
  startedAt: number;
  endedAt: number | null;
}

interface TimerStall {
  startedAt: number;
  endedAt: number;
  source?: "event-loop-ticker" | "profile-window-timer";
}

interface ProfileSession {
  timerStall?: TimerStall;
  /** Set once the sampling window closed (tail, window or hard cap) */
  released: boolean;
  /** Wall clock of the release, to time the close (materialize + summarize) */
  releasedAt?: number;
  releasedThreadCpu?: ReturnType<typeof process.threadCpuUsage>;
  /** Phases that overlapped the session (open ones are carried over) */
  phases: PhaseWindow[];
  startedAt: number;
  release: () => void;
  tailTimer: ReturnType<typeof setTimeout> | null;
  /** Resolves once the session is summarized (ring updated) */
  done: Promise<void>;
}

export interface StallProfile {
  timerStall?: ReturnType<typeof summarizeTimerStall>;
  /** Wall clock of the profiled session (ms) */
  sessionStartedAt: number;
  sessionEndedAt: number;
  /** Longest uninterrupted JS-busy stretch in the session */
  streakMs: number;
  /** Bounds on the sampled streak's wall-clock position from the enclosing session. */
  earliestStreakStartMs: number | null;
  latestStreakEndMs: number | null;
  /** "label start..end" of every phase in the session ("" outside phases) */
  phases: string;
  /** Most sampled innermost app frames in the streak: "fn file:line xN" */
  hotFrames: string;
  /** Most sampled app call chains, including the caller outside the innermost dependency */
  hotStacks: string;
  /** Most sampled innermost frames incl. native / builtin ones (GC, JSON, regex) */
  hotNative: string;
  gcSamples: number;
  totalSamples: number;
  /** All JS samples, including those outside the longest uninterrupted streak. */
  windowSampleCount: number;
  /** First-to-last sample span. The start and end are on a monotonic clock. */
  sampledSpanMs: number;
}

declare global {
  var __vibePhaseProfiler: ProfileSession | null | undefined;
  var __vibeStallProfiles: StallProfile[] | undefined;
  /** Phases still running, carried into the next session on a cut */
  var __vibeOpenPhases: Set<PhaseWindow> | undefined;
  /** Set once continuous sampling runs (the server's lag monitor turns it on) */
  var __vibeProfilerContinuous: EndpointLogger | null | undefined;
  /** True when the server's event-loop ticker confirms stalls for continuous reports. */
  var __vibeProfilerRequireTimerStall: boolean | undefined;
  /** Summary of the most recently released session */
  var __vibeProfilerPending: Promise<void> | undefined;
  /** Recent window closes (profile materialization + summarize), newest last */
  var __vibeProfilerCloses: ProfilerClose[] | undefined;
}

interface ProfilerClose {
  startedAt: number;
  resultAt: number;
  resultThreadCpuMs?: number;
  endedAt: number;
  traces: number;
}

type BunJsc = typeof BunJscModule;
let jscModule: Promise<BunJsc | null> | null = null;

function loadJsc(): Promise<BunJsc | null> {
  jscModule ??= (async (): Promise<BunJsc | null> => {
    if (typeof Bun === "undefined") {
      return null;
    }
    try {
      return await import("bun:jsc");
    } catch {
      return null;
    }
  })();
  return jscModule;
}

function openPhases(): Set<PhaseWindow> {
  globalThis.__vibeOpenPhases ??= new Set();
  return globalThis.__vibeOpenPhases;
}

function recent(): StallProfile[] {
  globalThis.__vibeStallProfiles ??= [];
  return globalThis.__vibeStallProfiles;
}

const NATIVE_SOURCE_ID = 4294967295;

function shortPath(url: string): string {
  const srcIndex = url.lastIndexOf("/src/");
  if (srcIndex >= 0) {
    return url.slice(srcIndex + 1);
  }
  const nmIndex = url.lastIndexOf("/node_modules/");
  if (nmIndex >= 0) {
    return url.slice(nmIndex + 1);
  }
  return url;
}

function frameKey(frame: SamplingProfileStackFrame): string {
  const name = frame.name || "(anonymous)";
  if (!frame.sourceURL) {
    return `${name} [${frame.category}]`;
  }
  const line = frame.line === NATIVE_SOURCE_ID ? "?" : String(frame.line);
  // Production Next.js chunks put many unrelated functions on one line.
  const column =
    frame.sourceURL.includes("/.next-prod/") &&
    frame.column !== NATIVE_SOURCE_ID
      ? `:${String(frame.column)}`
      : "";
  return `${name} ${shortPath(frame.sourceURL)}:${line}${column}`;
}

function isAppFrame(frame: SamplingProfileStackFrame): boolean {
  return frame.flags === 0 && Boolean(frame.sourceURL);
}

function dependencyFamily(sourceURL = ""): string | undefined {
  // A builtin with no source URL is a frame to show, but it does not
  // identify the calling application. Keep walking past it and its SDK.
  if (
    !sourceURL ||
    sourceURL.startsWith("node:") ||
    sourceURL.startsWith("internal:")
  ) {
    return "native";
  }
  const marker = "/node_modules/";
  const start = sourceURL.lastIndexOf(marker);
  if (start >= 0) {
    const [scopeOrPackage, packageName] = sourceURL
      .slice(start + marker.length)
      .split("/", 2);
    if (
      packageName &&
      scopeOrPackage.startsWith("@") &&
      scopeOrPackage !== "@babel"
    ) {
      return `${scopeOrPackage}/${packageName}`;
    }
    return scopeOrPackage;
  }
  return undefined;
}

function stackKey(frames: SamplingProfileStackFrame[]): string {
  const head = frames.slice(0, 5);
  const parts = head.map(frameKey);
  const families = new Set(
    head.map((frame) => dependencyFamily(frame.sourceURL)),
  );
  if (families.has(undefined)) {
    return parts.join(" < ");
  }

  // Keep compiler callers beyond Babel and its dead-code pass.
  let previousIndex = head.length - 1;
  for (
    let index = head.length;
    index < frames.length && parts.length < 8;
    index++
  ) {
    const frame = frames[index];
    const family = dependencyFamily(frame.sourceURL);
    if (families.has(family)) {
      continue;
    }
    const gap = index > previousIndex + 1 ? "… < " : "";
    parts.push(`${gap}${frameKey(frame)}`);
    if (family === undefined) {
      break;
    }
    families.add(family);
    previousIndex = index;
  }
  return parts.join(" < ");
}

function topCounts(counts: Map<string, number>, limit: number): string {
  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => `${key} x${count}`)
    .join("; ");
}

function bump(counts: Map<string, number>, key: string): void {
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

/** Longest run of samples with no gap > STREAK_GAP_S, as [start, endExclusive). */
function longestStreak(
  traces: SamplingProfile["stackTraces"]["traces"],
  sampleInterval: number,
): [number, number] {
  // Keep the existing gap for fine-grained phase sampling and account for
  // a missed sample with the wider continuous cadence.
  const maximumGap = Math.max(STREAK_GAP_S, sampleInterval * 2);
  let bestStart = 0;
  let bestEnd = 0;
  let runStart = 0;
  for (let i = 1; i <= traces.length; i++) {
    const broken =
      i === traces.length ||
      traces[i].timestamp - traces[i - 1].timestamp > maximumGap;
    if (broken) {
      const spanStart = traces[runStart]?.timestamp ?? 0;
      const spanEnd = traces[i - 1]?.timestamp ?? 0;
      const bestSpan =
        bestEnd > bestStart
          ? traces[bestEnd - 1].timestamp - traces[bestStart].timestamp
          : -1;
      if (spanEnd - spanStart > bestSpan) {
        bestStart = runStart;
        bestEnd = i;
      }
      runStart = i;
    }
  }
  return [bestStart, bestEnd];
}

/** Keep stack attribution to samples that must fall within the timer delay. */
export function summarizeTimerStall(
  traces: SamplingProfile["stackTraces"]["traces"],
  sessionStart: number,
  sessionEnd: number,
  timer: TimerStall,
  clock?: { start: ProfilerClockReading; end: ProfilerClockReading },
): TimerStall & {
  samples: number;
  possibleSamples: number;
  alignmentUncertaintyMs?: number;
  hotStacks: string;
  hotFrames: string;
  gcSamples: number;
  possibleHotStacks?: string;
} {
  const stacks = new Map<string, number>();
  const frames = new Map<string, number>();
  const possibleStacks = new Map<string, number>();
  const first = traces[0]?.timestamp ?? 0;
  const last = traces.at(-1)?.timestamp ?? 0;
  // Verify the runtime's clock contract before using it. Other Bun builds
  // may expose a different timestamp origin, and the relative bounds still
  // work when the native clock cannot be loaded.
  const aligned =
    clock &&
    first * 1000 >= clock.start.monotonicMs &&
    last * 1000 <= clock.end.monotonicMs
      ? {
          min: Math.min(clock.start.offsetMinMs, clock.end.offsetMinMs),
          max: Math.max(clock.start.offsetMaxMs, clock.end.offsetMaxMs),
        }
      : undefined;
  let samples = 0;
  let gcSamples = 0;
  let possibleSamples = 0;
  for (const trace of traces) {
    const earliest = aligned
      ? trace.timestamp * 1000 + aligned.min
      : sessionStart + Math.floor((trace.timestamp - first) * 1000);
    const latest = aligned
      ? trace.timestamp * 1000 + aligned.max
      : sessionEnd - Math.floor((last - trace.timestamp) * 1000);
    if (
      earliest > latest ||
      earliest > timer.endedAt ||
      latest < timer.startedAt
    ) {
      continue;
    }
    possibleSamples++;
    if (earliest < timer.startedAt || latest > timer.endedAt) {
      // An aligned sample does not settle what the unsampled part of the
      // delay was doing. Keep these candidates separate from exact stacks.
      if (trace.frames.length > 0) {
        bump(possibleStacks, stackKey(trace.frames));
      }
      continue;
    }
    samples++;
    if (trace.frames.length > 0) {
      bump(stacks, stackKey(trace.frames));
      bump(frames, frameKey(trace.frames[0]));
      if (/\bgc\b|garbage\s*collect/i.test(trace.frames[0].name)) {
        gcSamples++;
      }
    }
  }
  return {
    ...timer,
    samples,
    possibleSamples,
    alignmentUncertaintyMs: aligned
      ? Math.ceil(aligned.max - aligned.min)
      : traces.length
        ? Math.max(
            0,
            sessionEnd - sessionStart - Math.floor((last - first) * 1000),
          )
        : undefined,
    hotStacks: topCounts(stacks, 3),
    hotFrames: topCounts(frames, 5),
    gcSamples,
    ...(possibleStacks.size > 0
      ? { possibleHotStacks: topCounts(possibleStacks, 3) }
      : {}),
  };
}

/**
 * Did the event loop stall where the sampled streak says it did? A late timer
 * elsewhere in the window proves nothing about the streak: prod kG3F6T
 * 2026-12-27 01:44:18 reported a 466 ms stall 71 s after a boot whose only
 * late timer was 56 ms, 620 ms after the streak had ended. A timer that is
 * itself late past the threshold is a stall wherever it falls.
 * The ticker also limits what is possible: the session keeps its longest
 * delay, so no turn lasted longer than that delay plus one tick. A longer
 * streak is then several short turns read as one.
 */
function timerStallConfirms(
  stall: StallProfile,
  reportThresholdMs: number,
): boolean {
  const { timerStall, earliestStreakStartMs, latestStreakEndMs } = stall;
  if (!timerStall) {
    return false;
  }
  const delayMs = timerStall.endedAt - timerStall.startedAt;
  if (
    timerStall.source === "event-loop-ticker" &&
    delayMs + EVENT_LOOP_TICK_MS < reportThresholdMs
  ) {
    return false;
  }
  return (
    delayMs >= reportThresholdMs ||
    (earliestStreakStartMs !== null &&
      latestStreakEndMs !== null &&
      timerStall.startedAt <= latestStreakEndMs &&
      timerStall.endedAt >= earliestStreakStartMs)
  );
}

function summarize(
  result: SamplingProfile,
  session: ProfileSession,
  samplingStartedAt: number,
  endedAt: number,
  clock?: { start: ProfilerClockReading; end: ProfilerClockReading },
): StallProfile {
  const { traces, interval } = result.stackTraces;
  const [start, end] = longestStreak(traces, interval);
  const streakMs =
    end > start
      ? Math.round(
          (traces[end - 1].timestamp - traces[start].timestamp) * 1000 +
            interval * 1000,
        )
      : 0;

  const hotFrames = new Map<string, number>();
  const hotStacks = new Map<string, number>();
  const hotNative = new Map<string, number>();
  let gcSamples = 0;
  for (let i = start; i < end; i++) {
    const frames = traces[i].frames;
    if (frames.length > 0) {
      bump(hotNative, frameKey(frames[0]));
      if (/\bgc\b|garbage\s*collect/i.test(frames[0].name)) {
        gcSamples++;
      }
    }
    const appFrames = frames.filter(isAppFrame);
    const [innermost] = appFrames;
    if (innermost) {
      bump(hotFrames, frameKey(innermost));
      bump(hotStacks, stackKey(appFrames));
    }
  }

  return {
    timerStall: session.timerStall
      ? summarizeTimerStall(
          traces,
          samplingStartedAt,
          endedAt,
          session.timerStall,
          clock,
        )
      : undefined,
    sessionStartedAt: session.startedAt,
    sessionEndedAt: endedAt,
    streakMs,
    // JSC timestamps use a separate monotonic clock. Time between samples
    // places bounds on the streak even when the sampler was idle at either end.
    earliestStreakStartMs:
      end > start
        ? samplingStartedAt +
          Math.floor((traces[start].timestamp - traces[0].timestamp) * 1000)
        : null,
    latestStreakEndMs:
      end > start
        ? endedAt -
          Math.floor(
            (traces[traces.length - 1].timestamp - traces[end - 1].timestamp) *
              1000,
          )
        : null,
    phases: session.phases
      .map(
        (phase) =>
          `${phase.label} ${new Date(phase.startedAt).toISOString()}..${
            phase.endedAt === null
              ? "open"
              : new Date(phase.endedAt).toISOString()
          }`,
      )
      .join("; "),
    hotFrames: topCounts(hotFrames, 6),
    hotStacks: topCounts(hotStacks, 3),
    hotNative: topCounts(hotNative, 4),
    gcSamples,
    totalSamples: end - start,
    windowSampleCount: traces.length,
    sampledSpanMs: Math.round(
      ((traces.at(-1)?.timestamp ?? 0) - (traces[0]?.timestamp ?? 0)) * 1000,
    ),
  };
}

function noop(): void {
  // replaced by the window's resolver
}

function startSession(
  logger: EndpointLogger,
  previousPhases: readonly PhaseWindow[] = [],
): ProfileSession {
  const previousSession = globalThis.__vibePhaseProfiler;
  let resolveWindow: () => void = noop;
  const sessionWindow = new Promise<void>((resolve) => {
    resolveWindow = resolve;
  });
  let resolveDone: () => void = noop;
  const done = new Promise<void>((resolve) => {
    resolveDone = resolve;
  });
  const startedAt = Date.now();
  const windowStartedPerf = performance.now();
  const continuous = Boolean(globalThis.__vibeProfilerContinuous);
  const requireTimerStall =
    continuous && Boolean(globalThis.__vibeProfilerRequireTimerStall);
  const session: ProfileSession = {
    released: false,
    // Keep an active phase across windows and keep its label during the tail.
    phases: [
      ...openPhases(),
      ...previousPhases.filter(
        (phase) =>
          phase.endedAt !== null && startedAt - phase.endedAt < TAIL_MS,
      ),
    ],
    startedAt,
    release: (): void => {
      if (session.released) {
        return;
      }
      session.released = true;
      session.releasedAt = Date.now();
      session.releasedThreadCpu = process.threadCpuUsage?.();
      globalThis.__vibeProfilerPending = done;
      resolveWindow();
    },
    tailTimer: null,
    done,
  };
  const hardStop = setTimeout(session.release, MAX_SESSION_MS);
  const windowTimer = continuous
    ? setTimeout(() => {
        const overrunMs =
          performance.now() - (windowStartedPerf + CONTINUOUS_WINDOW_MS);
        if (!session.timerStall && overrunMs >= WINDOW_TIMER_STALL_MS) {
          const endedAt = Date.now();
          session.timerStall = {
            startedAt: Math.max(startedAt, Math.round(endedAt - overrunMs)),
            endedAt,
            source: "profile-window-timer",
          };
        }
        session.release();
      }, CONTINUOUS_WINDOW_MS)
    : null;

  void (async (): Promise<void> => {
    try {
      const [jsc, readClock] = await Promise.all([
        loadJsc(),
        loadProfilerClock(),
      ]);
      if (!jsc) {
        return;
      }
      if (previousSession?.released) {
        // Bun uses one native sampler. A phase can start after release but
        // before the old profile has returned its samples.
        await previousSession.done;
        if (session.released) {
          return;
        }
      }
      const samplingStartedAt = Date.now();
      const start = readClock?.();
      const result = await jsc.profile(
        () => sessionWindow,
        continuous ? CONTINUOUS_SAMPLE_INTERVAL_US : SAMPLE_INTERVAL_US,
      );
      const resultAt = Date.now();
      const resultThreadCpu = session.releasedThreadCpu
        ? process.threadCpuUsage?.(session.releasedThreadCpu)
        : undefined;
      const end = readClock?.();
      const stall = summarize(
        result,
        session,
        samplingStartedAt,
        resultAt,
        start && end ? { start, end } : undefined,
      );
      // The profiler's own close is main-thread work too. Record it so a lag
      // row that overlaps it says so (prod watchdog-self rows at 0 % steal
      // named only the ticker and PhaseProfiler.flush).
      if (session.releasedAt !== undefined) {
        const closes = (globalThis.__vibeProfilerCloses ??= []);
        closes.push({
          startedAt: session.releasedAt,
          resultAt,
          // This interval can include descheduling and other main-thread work.
          resultThreadCpuMs: resultThreadCpu
            ? Math.round((resultThreadCpu.user + resultThreadCpu.system) / 1000)
            : undefined,
          endedAt: Date.now(),
          traces: result.stackTraces.traces.length,
        });
        if (closes.length > RECENT_RING_SIZE) {
          closes.splice(0, closes.length - RECENT_RING_SIZE);
        }
      }
      const ring = recent();
      ring.push(stall);
      if (ring.length > RECENT_RING_SIZE) {
        ring.splice(0, ring.length - RECENT_RING_SIZE);
      }
      const reportThresholdMs =
        coreEnv.NODE_ENV === Environment.DEVELOPMENT
          ? DEV_STALL_REPORT_MS
          : STALL_REPORT_MS;
      // Coarse continuous sampling (16 ms cadence -> 32 ms streak gap) can
      // stitch consecutive short async turns separated by fast I/O or timer
      // yields into a synthetic >= 200 ms streak with no event-loop block.
      // When paired with the server's event-loop ticker, require a real timer
      // stall before logging a cron-bookkeeping stall.
      const confirmedStall =
        !requireTimerStall || timerStallConfirms(stall, reportThresholdMs);
      if (
        session.phases.length > 0 &&
        stall.streakMs >= reportThresholdMs &&
        confirmedStall
      ) {
        const { earliestStreakStartMs, latestStreakEndMs } = stall;
        // The profiler's phase list covers its entire window. Match the
        // streak bounds against the task registry too, including startup
        // imports that finished before cron-specific profiling began.
        const stallTaskOverlaps =
          earliestStreakStartMs !== null && latestStreakEndMs !== null
            ? RunningTaskRegistry.describeWindow(
                earliestStreakStartMs,
                latestStreakEndMs,
              ).overlaps
            : undefined;
        const timerStall = stall.timerStall;
        // A stitched sample streak can cover multiple async tasks while the
        // actual late timer falls outside their work. Keep both windows.
        const timerStallTaskOverlaps = timerStall
          ? RunningTaskRegistry.describeWindow(
              timerStall.startedAt,
              timerStall.endedAt,
            ).overlaps
          : undefined;
        // Static message: the fingerprint groups on it; details in metadata.
        logger.warn(
          "[EventLoop] Stall profiled in a window with cron bookkeeping",
          {
            streakMs: stall.streakMs,
            earliestStreakStartMs,
            latestStreakEndMs,
            profileWindowStartedAt: new Date(
              stall.sessionStartedAt,
            ).toISOString(),
            profileWindowEndedAt: new Date(stall.sessionEndedAt).toISOString(),
            phases: stall.phases,
            stallTaskOverlaps,
            timerAlignedStall: timerStall && {
              ...timerStall,
              delayMs: Math.round(timerStall.endedAt - timerStall.startedAt),
              taskOverlaps: timerStallTaskOverlaps,
            },
            hotFrames: stall.hotFrames,
            hotStacks: stall.hotStacks,
            hotNative: stall.hotNative,
            gcSamples: stall.gcSamples,
            totalSamples: stall.totalSamples,
            windowSampleCount: stall.windowSampleCount,
            sampledSpanMs: stall.sampledSpanMs,
            // Seconds since process start: a boot-time stall (runtime-env
            // patch before Next.js serves, prod 2026-11-26 14:17 at ~10 s)
            // reads apart from one under traffic.
            uptimeS: Math.floor(process.uptime()),
          },
        );
      }
    } catch {
      // Diagnostics only: a profiler failure must never touch the pulse.
    } finally {
      clearTimeout(hardStop);
      if (windowTimer !== null) {
        clearTimeout(windowTimer);
      }
      if (session.tailTimer !== null) {
        clearTimeout(session.tailTimer);
      }
      session.released = true;
      if (globalThis.__vibePhaseProfiler === session) {
        globalThis.__vibePhaseProfiler = null;
      }
      resolveDone();
      // Continuous: the next window starts right away (no unsampled gap
      // beyond the summarizing above).
      const continuousLogger = globalThis.__vibeProfilerContinuous;
      if (continuousLogger && !globalThis.__vibePhaseProfiler) {
        globalThis.__vibePhaseProfiler = startSession(
          continuousLogger,
          session.phases,
        );
      }
    }
  })();
  return session;
}

function currentSession(logger: EndpointLogger): ProfileSession {
  const current = globalThis.__vibePhaseProfiler;
  const session = current && !current.released ? current : startSession(logger);
  globalThis.__vibePhaseProfiler = session;
  return session;
}

export class PhaseProfiler {
  /**
   * Sample the JS thread while this phase runs and for TAIL_MS after it ends.
   * Overlapping phases share one session. Returns an idempotent end function.
   */
  static hold(label: string, logger: EndpointLogger): () => void {
    if (typeof Bun === "undefined") {
      return (): void => undefined;
    }
    const session = currentSession(logger);
    if (session.tailTimer !== null) {
      clearTimeout(session.tailTimer);
      session.tailTimer = null;
    }
    const phase: PhaseWindow = { label, startedAt: Date.now(), endedAt: null };
    session.phases.push(phase);
    openPhases().add(phase);

    let ended = false;
    return (): void => {
      if (ended) {
        return;
      }
      ended = true;
      phase.endedAt = Date.now();
      openPhases().delete(phase);
      // Continuous sessions close on their window timer (which honours the
      // tail); a phase-only session closes TAIL_MS after its last phase.
      const live = globalThis.__vibePhaseProfiler;
      if (
        live &&
        !live.released &&
        openPhases().size === 0 &&
        !globalThis.__vibeProfilerContinuous
      ) {
        if (live.tailTimer !== null) {
          clearTimeout(live.tailTimer);
        }
        live.tailTimer = setTimeout(live.release, TAIL_MS);
      }
    };
  }

  /**
   * Sample the JS thread all the time, in back-to-back windows, so every lag
   * row can carry the stack that blocked the loop, not only stalls inside a
   * cron phase. Prod 2026-11-15..18: ~80% of lag rows had no task running and
   * no request in flight, so nothing named their cause. Idempotent.
   */
  static startContinuous(
    logger: EndpointLogger,
    options?: { requireTimerStall?: boolean },
  ): void {
    if (typeof Bun === "undefined" || globalThis.__vibeProfilerContinuous) {
      return;
    }
    globalThis.__vibeProfilerContinuous = logger;
    globalThis.__vibeProfilerRequireTimerStall =
      options?.requireTimerStall ?? false;
    const current = globalThis.__vibePhaseProfiler;
    if (!current || current.released) {
      globalThis.__vibePhaseProfiler = startSession(logger);
    }
  }

  /** Stop continuous sampling (tests); phase sessions keep working. */
  static stopContinuous(): void {
    globalThis.__vibeProfilerContinuous = null;
    globalThis.__vibeProfilerRequireTimerStall = false;
    const current = globalThis.__vibePhaseProfiler;
    if (current && !current.released && openPhases().size === 0) {
      current.release();
    }
  }

  /**
   * Record an observed event-loop timer stall on the active session without
   * forcing a flush (keeps cron-stall confirmation accurate even when a
   * larger stall already won the current lag-monitor window).
   */
  static recordTimerStall(startedAt: number, endedAt: number): void {
    const current = globalThis.__vibePhaseProfiler;
    if (current && !current.released && current.startedAt <= endedAt) {
      const existing = current.timerStall;
      if (
        !existing ||
        endedAt - startedAt > existing.endedAt - existing.startedAt
      ) {
        current.timerStall = {
          startedAt,
          endedAt,
          source: "event-loop-ticker",
        };
      }
    }
  }

  /**
   * Close the session that covers `at` now and wait (bounded) for its
   * summary, so profileCovering(at) can answer. The lag monitor calls this
   * right after it measured a stall. No-op without a session.
   */
  static async flush(at: number, stallEndedAt?: number): Promise<void> {
    const current = globalThis.__vibePhaseProfiler;
    if (
      current &&
      !current.released &&
      current.startedAt <= (stallEndedAt ?? at)
    ) {
      if (stallEndedAt !== undefined) {
        PhaseProfiler.recordTimerStall(at, stallEndedAt);
      }
      current.release();
    }
    const pending = globalThis.__vibeProfilerPending;
    if (!pending) {
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      pending,
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, FLUSH_WAIT_MS);
      }),
    ]);
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }

  /**
   * Profiler window closes that overlapped [from, to], as
   * Separate the wall time to obtain the native profile from JS summarization.
   */
  static closesDuring(from: number, to: number): string | undefined {
    const hits = (globalThis.__vibeProfilerCloses ?? []).filter(
      (close) => close.startedAt <= to && close.endedAt >= from,
    );
    return hits.length > 0
      ? hits
          .map((close) => {
            const cpu =
              close.resultThreadCpuMs === undefined
                ? ""
                : ` (${String(close.resultThreadCpuMs)} ms thread CPU charged)`;
            return `${String(close.resultAt - close.startedAt)} ms to profile result${cpu}, ${String(close.endedAt - close.resultAt)} ms to summarize ${String(close.traces)} traces at ${new Date(close.startedAt).toISOString()}`;
          })
          .join("; ")
      : undefined;
  }

  /** True while continuous sampling is enabled. */
  static isContinuous(): boolean {
    return Boolean(globalThis.__vibeProfilerContinuous);
  }

  /** Stall profile whose session covered this wall-clock instant, if any. */
  static profileCovering(at: number): StallProfile | undefined {
    return recent().findLast(
      (profile) =>
        profile.sessionStartedAt <= at && at <= profile.sessionEndedAt,
    );
  }
}

/**
 * Sampled stack for a lag row. A low-activity sample and a missing profile
 * provide different evidence, so report which one the profiler returned.
 */
export function describeStallProfile(
  stallMs: number,
  stallStartedAt: number,
):
  | {
      profiledHotFrames: string;
      hotStacks?: string;
      hotNative?: string;
      gcSamples?: number;
      totalSamples?: number;
      windowSampleCount?: number;
      sampledSpanMs?: number;
      phases?: string;
      streakMs?: number;
      earliestStreakStartMs?: number | null;
      latestStreakEndMs?: number | null;
      profileEvidence:
        | "streak-outside-stall"
        | "matching-streak"
        | "short-streak"
        | "no-js-samples"
        | "no-covering-sample";
      timerStallSamples?: number;
      timerStallHotStacks?: string;
      timerStallAlignment?: {
        startedAt: number;
        endedAt: number;
        source?: TimerStall["source"];
        possibleSamples: number;
        uncertaintyMs?: number;
        possibleHotStacks?: string;
        hotFrames?: string;
        gcSamples: number;
      };
      profileWindowStartedAt?: string;
      profileWindowEndedAt?: string;
    }
  | undefined {
  const profile = PhaseProfiler.profileCovering(stallStartedAt);
  if (!profile) {
    return PhaseProfiler.isContinuous()
      ? {
          profileEvidence: "no-covering-sample",
          profiledHotFrames:
            "no completed profiler sample covered the start of the stall",
        }
      : undefined;
  }
  const sampledTimer = profile.timerStall;
  // The window timer can fire first and close the sampler before the stall
  // ticker runs. Its aligned samples are still evidence if its entire
  // measured delay fits inside the ticker's delay.
  const timer =
    sampledTimer &&
    (sampledTimer.startedAt === stallStartedAt ||
      (sampledTimer.source === "profile-window-timer" &&
        sampledTimer.startedAt >= stallStartedAt &&
        sampledTimer.endedAt <= stallStartedAt + stallMs))
      ? sampledTimer
      : undefined;
  return {
    timerStallSamples: timer?.samples,
    timerStallHotStacks: timer?.hotStacks || undefined,
    timerStallAlignment: timer && {
      startedAt: timer.startedAt,
      endedAt: timer.endedAt,
      source: timer.source,
      possibleSamples: timer.possibleSamples,
      uncertaintyMs: timer.alignmentUncertaintyMs,
      possibleHotStacks: timer.possibleHotStacks,
      hotFrames: timer.hotFrames || undefined,
      gcSamples: timer.gcSamples,
    },
    profileEvidence:
      profile.totalSamples === 0
        ? "no-js-samples"
        : (profile.latestStreakEndMs !== null &&
              profile.latestStreakEndMs < stallStartedAt) ||
            (profile.earliestStreakStartMs !== null &&
              profile.earliestStreakStartMs > stallStartedAt + stallMs)
          ? "streak-outside-stall"
          : profile.streakMs >= stallMs / 2
            ? "matching-streak"
            : "short-streak",
    profileWindowStartedAt: new Date(profile.sessionStartedAt).toISOString(),
    profileWindowEndedAt: new Date(profile.sessionEndedAt).toISOString(),
    profiledHotFrames: profile.hotFrames || "(no app frames)",
    hotStacks: profile.hotStacks || undefined,
    hotNative: profile.hotNative || undefined,
    gcSamples: profile.gcSamples,
    totalSamples: profile.totalSamples,
    windowSampleCount: profile.windowSampleCount,
    sampledSpanMs: profile.sampledSpanMs,
    phases: profile.phases || undefined,
    streakMs: profile.streakMs,
    earliestStreakStartMs: profile.earliestStreakStartMs,
    latestStreakEndMs: profile.latestStreakEndMs,
  };
}

/** Flat fields survive the error monitor's per-occurrence evidence storage. */
export function stallTimerOccurrence(
  profile: ReturnType<typeof describeStallProfile>,
): {
  timerStallSamples?: number;
  timerStallStartedAt?: number;
  timerStallEndedAt?: number;
  timerStallSource?: TimerStall["source"];
  timerStallHotStacks?: string;
  timerStallHotFrames?: string;
} {
  return {
    timerStallSamples: profile?.timerStallSamples,
    timerStallStartedAt: profile?.timerStallAlignment?.startedAt,
    timerStallEndedAt: profile?.timerStallAlignment?.endedAt,
    timerStallSource: profile?.timerStallAlignment?.source,
    timerStallHotStacks: profile?.timerStallHotStacks,
    timerStallHotFrames: profile?.timerStallAlignment?.hotFrames,
  };
}
