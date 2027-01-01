/**
 * Event-loop stalls of the production Next.js renderer.
 *
 * The Bun proxy's lag watchdog (start/repository.ts) measures its own process
 * only. When the renderer freezes, nothing names it: prod 12-11 16:14:36-47
 * (S1) and 16:26:51-56 (S2), minutes after each node went live, the edge's
 * robots.txt probes timed out at 850 ms, the first AI stream POST took 13 s /
 * 8.5 s, and a guest lead's 1.5 s database deadline fired 9.7 s late, after
 * Postgres had already ended the open transaction for idle-in-transaction.
 * The lead row then said "connection error" although the database was fine.
 *
 * A short interval timer records every monotonic overrun of at least
 * {@link RENDERER_STALL_RECORD_MS} with the overlapping HTTP work, so rows
 * written during or after a stall can cite it, and a stall
 * of {@link RENDERER_STALL_ERROR_MS} or more once the renderer is listening is
 * its own row. CPU usage between the timer callbacks helps separate time
 * spent running in the renderer from time spent waiting for the host or I/O.
 *
 * State lives on globalThis: instrumentation.ts and the middleware/route
 * bundles are separate module graphs in the Next server.
 */

import { readFile } from "node:fs/promises";
import { constants, PerformanceObserver } from "node:perf_hooks";

import { allowProcessExit } from "../../core/utils/allow-process-exit";
import {
  hostCpuStealPercent,
  hostCpuWindow,
  parseThreadSchedstat,
  parseThreadVcpu,
  peakVcpuStealMs,
  readHostCpuSample,
  stolenStallMs,
  threadSchedulerDelta,
  vcpuStealMs,
} from "./start/event-loop-scheduler";
import { readProcFile } from "./start/proc-file";
import { rendererRequestsDuring } from "./start/renderer-requests";

export { allowProcessExit };

const TICK_MS = 100;
export const RENDERER_STALL_RECORD_MS = 1000;
export const RENDERER_STALL_ERROR_MS = 2000;
/**
 * Shorter pauses that still miss the edge's 850 ms robots.txt readiness
 * deadline. They are reported to `onStall` (never kept in the ring buffer):
 * prod 2026-12-18 19:49, 20:21 (S2) and 20:30 (S1) readiness misses came
 * with ~0.9-1.2 s of renderer silence, steal 0-16% and 130% renderer CPU,
 * each right after an AI stream started, below the 1 s record floor.
 */
export const RENDERER_STALL_OBSERVE_MS = 700;
/**
 * Deadline of the edge's robots.txt readiness probe (ha/edge-lb/readiness.cjs).
 * An admitted renderer silent for this long takes the node out of rotation.
 */
export const EDGE_READINESS_DEADLINE_MS = 850;
const MAX_RECORDED_STALLS = 8;
const RENDERER_STEAL_MIN_PCT = 30;

export interface RendererStall {
  /** Estimated wall clock (ms) when the delayed tick was due. */
  startedAt: number;
  /** Wall clock (ms) of the tick that ended it. */
  endedAt: number;
  stallMs: number;
  /** HTTP work that overlapped the stall, oldest first. */
  inFlight: string;
  cpu?: RendererCpuSample;
}

interface RendererCpuSample {
  /** Whole renderer process, across the full interval between ticks. */
  cpuUserMs: number;
  cpuSystemMs: number;
  /** CPU and time runnable while waiting for CPU, from Linux schedstat. */
  mainThreadCpuMs?: number;
  mainThreadRunnableMs?: number;
  mainThreadUserCpuMs?: number;
  mainThreadSystemCpuMs?: number;
  hostCpuStealPct?: number;
  /** Bounds on the time covered by the asynchronous host counter reads. */
  hostCpuWindowMs?: number;
  hostCpuMinWindowMs?: number;
  /**
   * Guest CPU busy share (excluding idle, iowait and steal) and the most time
   * stolen from one vCPU in the window. A busy guest with the renderer
   * runnable and few container vCPUs in use points at host processes (prod
   * vF2XySrZjrjP8ifx 2026-12-20: 88% busy during a deploy image load).
   */
  hostGuestBusyPct?: number;
  hostPeakVcpuStealMs?: number;
  /**
   * Time stolen from the vCPU this thread was on before and after the stall.
   * The thread's own CPU time cannot prove a frozen thread, because the kernel
   * books part of the steal as ours; the vCPU's counter is the steal itself.
   * Missing when the thread was seen on two vCPUs.
   */
  mainThreadVcpuStealMs?: number;
  minorFaults: number;
  majorFaults: number;
  fsReads: number;
  rssMb: number;
  rssDeltaMb: number;
  /**
   * Where the resident memory sits right after the stall: JS heap in use,
   * memory outside the heap held by JS objects, and the ArrayBuffer share of
   * it. Tells a heap growth (big parse) from buffers or native allocations
   * (prod 2026-12-18 11:56 mBr5EEO5BRKSvhiW: 2.8 s, RSS +627 MB, 240k minor
   * faults, 2.4 s system CPU, no request in flight, 6.4 min after boot).
   */
  heapUsedMb?: number;
  externalMb?: number;
  arrayBuffersMb?: number;
  /**
   * Host-wide memory reclaim inside the stalled window, from /proc/vmstat:
   * allocations that had to reclaim memory themselves (direct reclaim), the
   * page cache they freed (MB), and direct compactions. A page-fault burst
   * with much more system CPU than zero-filling explains (prod 12-18 11:56
   * and 12:55 on S2: +620 MB in 2.3-2.8 s, 1.5-2.4 s system CPU, ~1 GB free
   * next to 10 GB page cache) points at the kernel reclaiming in the fault
   * path when these are non-zero.
   */
  hostAllocStalls?: number;
  hostDirectReclaimMb?: number;
  hostCompactStalls?: number;
  /**
   * Garbage collection inside the stalled window: total pause, count and the
   * longest kind. Tells a collector pause from synchronous module loading
   * (prod 2026-12-15: two 2.1-2.6 s stalls 5 and 8 minutes after boot, RSS
   * +350 MB, 110k minor faults, no GC evidence either way).
   */
  gcMs?: number;
  gcCount?: number;
  gcLongest?: string;
  /**
   * JS heap in use after the stall minus before it. Bun reports no GC
   * entries, so a large drop is the evidence that a collection ran in the
   * pause; a rise points at synchronous allocation (parse, serialize).
   */
  heapDeltaMb?: number;
}

interface RendererHostSteal {
  stallHostCpuStealPct: number;
  stolenAtLeastMs: number;
  ownThreadCpuMs: number;
}

/**
 * A stall belongs to the host only if its own row shows it: CPU was stolen
 * during the stall, and the renderer thread ran for less than half of it.
 * With either value missing it stays an unexplained stall. The steal window
 * can start before the stall, so only what cannot have fallen outside counts.
 * Guest kernels without paravirtual time accounting book a part of the stolen
 * time as ours (35-40 % on prod, 2026-12-28), so steal measured on the
 * thread's own vCPU counts whatever the thread's CPU time says. Without that
 * measurement such a stall stays unexplained.
 */
export function rendererStallHostSteal(
  stallMs: number,
  cpu: Pick<
    RendererCpuSample,
    | "hostCpuStealPct"
    | "hostCpuWindowMs"
    | "hostCpuMinWindowMs"
    | "mainThreadCpuMs"
    | "mainThreadUserCpuMs"
    | "mainThreadSystemCpuMs"
    | "mainThreadVcpuStealMs"
  >,
): RendererHostSteal | undefined {
  const { hostCpuStealPct, hostCpuWindowMs } = cpu;
  const ownThreadCpuMs =
    cpu.mainThreadCpuMs ??
    (cpu.mainThreadUserCpuMs === undefined ||
    cpu.mainThreadSystemCpuMs === undefined
      ? undefined
      : cpu.mainThreadUserCpuMs + cpu.mainThreadSystemCpuMs);
  if (
    hostCpuStealPct === undefined ||
    hostCpuWindowMs === undefined ||
    ownThreadCpuMs === undefined
  ) {
    return undefined;
  }
  const outsideMs = Math.max(0, hostCpuWindowMs - stallMs);
  const stolenMs = stolenStallMs(cpu.mainThreadVcpuStealMs, outsideMs, stallMs);
  if (stolenMs !== undefined) {
    return {
      stallHostCpuStealPct: hostCpuStealPct,
      stolenAtLeastMs: stolenMs,
      ownThreadCpuMs,
    };
  }
  if (ownThreadCpuMs >= stallMs / 2) {
    return undefined;
  }
  const minWindowMs = cpu.hostCpuMinWindowMs ?? hostCpuWindowMs;
  // The host percentage is rounded, and the interval includes time before
  // the missed tick and any delay while reading the counters after recovery.
  const stolenAtLeastMs = Math.floor(
    (minWindowMs * (hostCpuStealPct - 0.5)) / 100 - outsideMs,
  );
  if (stolenAtLeastMs < (stallMs * RENDERER_STEAL_MIN_PCT) / 100) {
    return undefined;
  }
  return {
    stallHostCpuStealPct: hostCpuStealPct,
    stolenAtLeastMs,
    ownThreadCpuMs,
  };
}

export type RendererStallReport =
  | { kind: "container-log" }
  | { kind: "host-steal"; steal: RendererHostSteal }
  | { kind: "readiness-missed" }
  | { kind: "stalled" }
  | { kind: "stalled-during-boot" };

/**
 * Where a pause is reported. Prod S1 2026-12-26 20:04:22: the readiness row
 * said "renderer unavailable" at 5% steal and 89% main-thread CPU, while the
 * profile naming the code went to the container log only. The failure archive
 * keeps warnings and errors, and the next deploy removes the container, so
 * 192 readiness misses had lost their cause. A pause that can miss the probe
 * is stored with its profile; shorter ones and boot pauses stay in the log.
 */
export function rendererStallReport(
  stallMs: number,
  admitted: boolean,
  cpu: Parameters<typeof rendererStallHostSteal>[1],
): RendererStallReport {
  if (!admitted) {
    return {
      kind:
        stallMs >= RENDERER_STALL_ERROR_MS
          ? "stalled-during-boot"
          : "container-log",
    };
  }
  // The recorded length leaves out the tick interval, so the loop was silent
  // for up to one tick longer than `stallMs`.
  if (stallMs + TICK_MS < EDGE_READINESS_DEADLINE_MS) {
    return { kind: "container-log" };
  }
  const steal = rendererStallHostSteal(stallMs, cpu);
  if (steal) {
    return { kind: "host-steal", steal };
  }
  return {
    kind: stallMs >= RENDERER_STALL_ERROR_MS ? "stalled" : "readiness-missed",
  };
}

/**
 * The work that was open at a pause, for its occurrence evidence: the largest
 * request body and the routes, without request ids. Prod
 * 2026-12-27 14:51: only the container log said that chat requests of 5.1 and
 * 1.4 MB were open while the thread wrote JSON for 1.5 s.
 */
export function stallWorkEvidence(inFlight: string): {
  largestRequestBytes: number;
  openWork: string;
} {
  const sizes = [...inFlight.matchAll(/requestContentLength=(\d+)/g)].map(
    ([, bytes]) => Number(bytes),
  );
  return {
    largestRequestBytes: Math.max(0, ...sizes),
    openWork: inFlight.replaceAll(/ ?requestId=[^\s,;]+/g, ""),
  };
}

interface GcEvent {
  endedAt: number;
  durationMs: number;
  kind: string;
}

const MAX_GC_EVENTS = 64;

function gcKindName(kind: number | undefined): string {
  switch (kind) {
    case constants.NODE_PERFORMANCE_GC_MAJOR:
      return "major";
    case constants.NODE_PERFORMANCE_GC_MINOR:
      return "minor";
    case constants.NODE_PERFORMANCE_GC_INCREMENTAL:
      return "incremental";
    case constants.NODE_PERFORMANCE_GC_WEAKCB:
      return "weak-callbacks";
    default:
      return "unknown";
  }
}

/** Collector pauses overlapping [fromMs, toMs] (wall clock). */
export function summarizeGcBetween(
  events: GcEvent[],
  fromMs: number,
  toMs: number,
): Pick<RendererCpuSample, "gcMs" | "gcCount" | "gcLongest"> {
  const within = events.filter(
    (event) =>
      event.endedAt >= fromMs && event.endedAt - event.durationMs <= toMs,
  );
  if (within.length === 0) {
    return { gcMs: 0, gcCount: 0 };
  }
  const longest = within.reduce((a, b) =>
    b.durationMs > a.durationMs ? b : a,
  );
  return {
    gcMs: Math.round(within.reduce((sum, e) => sum + e.durationMs, 0)),
    gcCount: within.length,
    gcLongest: `${longest.kind} ${String(Math.round(longest.durationMs))} ms`,
  };
}

function observeGc(events: GcEvent[]): (() => void) | undefined {
  // Bun accepts the "gc" entry type but never emits an entry, so every prod
  // stall row read gcMs 0 / gcCount 0 as if no collection ran. Report no
  // collector evidence there instead of a false zero.
  if (process.versions.bun !== undefined) {
    return undefined;
  }
  try {
    const timeOrigin = performance.timeOrigin;
    const record = (list: { getEntries: () => PerformanceEntry[] }): void => {
      for (const entry of list.getEntries()) {
        const detail: { kind?: number } | undefined =
          "detail" in entry && typeof entry.detail === "object"
            ? (entry.detail ?? undefined)
            : undefined;
        events.push({
          endedAt: Math.round(timeOrigin + entry.startTime + entry.duration),
          durationMs: entry.duration,
          kind: gcKindName(detail?.kind),
        });
        if (events.length > MAX_GC_EVENTS) {
          events.shift();
        }
      }
    };
    const observer = new PerformanceObserver((list) => record(list));
    observer.observe({ entryTypes: ["gc"] });
    // The observer's callback is queued behind the stalled loop: take the
    // records on each tick so the stall's own pauses are already in.
    return () => record({ getEntries: () => observer.takeRecords() });
  } catch {
    // Runtimes without gc performance entries report no collector evidence.
    return undefined;
  }
}

function readRendererThread():
  | (NonNullable<ReturnType<typeof parseThreadSchedstat>> & { vcpu?: number })
  | undefined {
  const task = `/proc/self/task/${process.pid}`;
  const schedstat = readProcFile(`${task}/schedstat`);
  const sample =
    schedstat === undefined ? undefined : parseThreadSchedstat(schedstat);
  return (
    sample && {
      ...sample,
      vcpu: parseThreadVcpu(readProcFile(`${task}/stat`) ?? ""),
    }
  );
}

interface HostReclaimCounters {
  allocStalls: number;
  directReclaimPages: number;
  compactStalls: number;
}

/** Direct-reclaim counters from /proc/vmstat text (sums every zone kind). */
export function parseHostReclaim(
  vmstat: string,
): HostReclaimCounters | undefined {
  let allocStalls = 0;
  let directReclaimPages = 0;
  let compactStalls = 0;
  let seen = false;
  for (const line of vmstat.split("\n")) {
    const [key, raw] = line.split(" ");
    if (!key || raw === undefined) {
      continue;
    }
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      continue;
    }
    if (key.startsWith("allocstall_")) {
      allocStalls += value;
      seen = true;
    } else if (key === "pgsteal_direct") {
      directReclaimPages += value;
      seen = true;
    } else if (key === "compact_stall") {
      compactStalls += value;
      seen = true;
    }
  }
  return seen ? { allocStalls, directReclaimPages, compactStalls } : undefined;
}

/** Reclaim between two samples; pages are 4 KiB on our x86_64 hosts. */
export function hostReclaimDelta(
  before: HostReclaimCounters | undefined,
  after: HostReclaimCounters | undefined,
): Pick<
  RendererCpuSample,
  "hostAllocStalls" | "hostDirectReclaimMb" | "hostCompactStalls"
> {
  if (!before || !after) {
    return {};
  }
  return {
    hostAllocStalls: after.allocStalls - before.allocStalls,
    hostDirectReclaimMb: Math.round(
      ((after.directReclaimPages - before.directReclaimPages) * 4096) /
        1_048_576,
    ),
    hostCompactStalls: after.compactStalls - before.compactStalls,
  };
}

const LATEST_BEFORE_MS = 1_000;

interface TickSample<T> {
  tick: number;
  value: T;
  readStartedAt: number;
  readCompletedAt: number;
}

// Keep at most one read outstanding per procfs file. Only a completed
// sample from the previous tick can bracket a stall with the recovery read.
// Exposed for tests.
export function sampleAtTick<T>(
  read: () => Promise<T | undefined> | T | undefined,
): {
  read: (tick: number) => Promise<TickSample<T> | undefined> | undefined;
  /** A reading taken now, also when an older one is still on its way. */
  readAfterPending: (
    tick: number,
  ) => Promise<TickSample<T> | undefined> | undefined;
  completedAt: (tick: number) => T | undefined;
  /** The newest reading that was complete in its own tick, up to 1 s old. */
  latestBefore: (tick: number) => TickSample<T> | undefined;
} {
  let pending: Promise<TickSample<T> | undefined> | undefined;
  let last: TickSample<T> | undefined;
  let inTime: TickSample<T> | undefined;
  const start = (tick: number): Promise<TickSample<T> | undefined> => {
    const readStartedAt = performance.now();
    pending = Promise.resolve(read()).then((value) => {
      const readCompletedAt = performance.now();
      last =
        value === undefined
          ? undefined
          : { tick, value, readStartedAt, readCompletedAt };
      if (last && readCompletedAt <= tick + TICK_MS) {
        inTime = last;
      }
      pending = undefined;
      return last;
    });
    return pending;
  };
  return {
    read(tick) {
      return pending || process.platform !== "linux" ? undefined : start(tick);
    },
    readAfterPending(tick) {
      if (process.platform !== "linux") {
        return undefined;
      }
      return pending ? pending.then(() => pending ?? start(tick)) : start(tick);
    },
    completedAt(tick) {
      return last?.tick === tick && last.readCompletedAt <= tick + TICK_MS
        ? last.value
        : undefined;
    },
    latestBefore(tick) {
      return inTime && tick - inTime.tick <= LATEST_BEFORE_MS
        ? inTime
        : undefined;
    },
  };
}

interface RendererStallState {
  stalls: RendererStall[];
  timer: ReturnType<typeof setInterval> | null;
}

declare global {
  var __vibeRendererStalls: RendererStallState | undefined;
}

function state(): RendererStallState {
  globalThis.__vibeRendererStalls ??= { stalls: [], timer: null };
  return globalThis.__vibeRendererStalls;
}

/**
 * Record a tick gap. Returns the stall when the gap qualifies, else null.
 * Exposed for tests; the monitor calls it on every tick.
 */
export function recordRendererTick(
  endedAt: number,
  elapsedMs: number,
  inFlight: () => string,
): RendererStall | null {
  const stallMs = elapsedMs - TICK_MS;
  if (stallMs < RENDERER_STALL_RECORD_MS) {
    return null;
  }
  const startedAt = endedAt - Math.round(stallMs);
  const routes = rendererRequestsDuring(startedAt, endedAt);
  const handlers = inFlight();
  const stall: RendererStall = {
    startedAt,
    endedAt,
    stallMs: Math.round(stallMs),
    inFlight:
      routes && handlers !== "none"
        ? `${handlers}; renderer ingress ${routes}`
        : routes || handlers,
  };
  const { stalls } = state();
  stalls.push(stall);
  if (stalls.length > MAX_RECORDED_STALLS) {
    stalls.shift();
  }
  return stall;
}

/**
 * A tick gap in [RENDERER_STALL_OBSERVE_MS, RENDERER_STALL_RECORD_MS): reported
 * but not recorded, so rows citing recorded stalls keep their meaning.
 */
export function observeShortRendererTick(
  endedAt: number,
  elapsedMs: number,
  inFlight: () => string,
): RendererStall | null {
  const stallMs = elapsedMs - TICK_MS;
  if (
    stallMs < RENDERER_STALL_OBSERVE_MS ||
    stallMs >= RENDERER_STALL_RECORD_MS
  ) {
    return null;
  }
  const startedAt = endedAt - Math.round(stallMs);
  const routes = rendererRequestsDuring(startedAt, endedAt);
  const handlers = inFlight();
  return {
    startedAt,
    endedAt,
    stallMs: Math.round(stallMs),
    inFlight:
      routes && handlers !== "none"
        ? `${handlers}; renderer ingress ${routes}`
        : routes || handlers,
  };
}

/** Stalls that overlap [fromMs, toMs] (wall clock), for rows that need them. */
export function rendererStallsBetween(
  fromMs: number,
  toMs: number = Date.now(),
): RendererStall[] {
  return state().stalls.filter(
    (stall) => stall.endedAt >= fromMs && stall.startedAt <= toMs,
  );
}

/** Start the monitor once per process. `onStall` gets every recorded stall. */
export function startRendererStallMonitor(
  inFlight: () => string,
  onStall: (
    stall: RendererStall,
    cpu: RendererCpuSample,
    procfs: Promise<RendererCpuSample> | undefined,
  ) => void,
): void {
  const current = state();
  if (current.timer !== null) {
    return;
  }
  let previousTickAt = performance.now();
  let previousUsage = process.resourceUsage();
  let previousRssBytes = process.memoryUsage.rss();
  let previousThreadCpu = process.threadCpuUsage?.();
  const sampleThread = sampleAtTick(readRendererThread);
  const sampleHost = sampleAtTick(() => readHostCpuSample(true));
  const sampleReclaim = sampleAtTick(() =>
    readFile("/proc/vmstat", "utf8").then(parseHostReclaim, () => undefined),
  );
  void sampleThread.read(previousTickAt);
  void sampleHost.read(previousTickAt);
  void sampleReclaim.read(previousTickAt);
  let previousHeapUsed = process.memoryUsage().heapUsed;
  const gcEvents: GcEvent[] = [];
  const flushGc = observeGc(gcEvents);
  current.timer = setInterval(() => {
    const now = performance.now();
    const wallNow = Date.now();
    const usage = process.resourceUsage();
    const usageBefore = previousUsage;
    const rssBytes = process.memoryUsage.rss();
    const rssBefore = previousRssBytes;
    const threadCpu = process.threadCpuUsage?.();
    const threadCpuBefore = previousThreadCpu;
    const threadBefore = sampleThread.completedAt(previousTickAt);
    // Steal also holds up the thread that reads the counters: at a full hour
    // the reading before a stall was late, and five stalls of up to 2 s went
    // out without their steal (prod dAGm0VOEIkoHEcuF, 2026-12-28). The vCPU
    // and the host counters therefore come from the last reading in time; CPU
    // time only from the tick before, so it never covers more than the stall.
    const vcpuBefore = sampleThread.latestBefore(previousTickAt)?.value.vcpu;
    const hostBefore = sampleHost.latestBefore(previousTickAt);
    const reclaimBefore = sampleReclaim.completedAt(previousTickAt);
    const thread = sampleThread.read(now);
    const host = sampleHost.read(now);
    const reclaim = sampleReclaim.read(now);
    const memory = process.memoryUsage();
    const heapBefore = previousHeapUsed;
    previousHeapUsed = memory.heapUsed;
    const elapsedMs = now - previousTickAt;
    previousTickAt = now;
    previousUsage = usage;
    previousRssBytes = rssBytes;
    previousThreadCpu = threadCpu;
    const recorded = recordRendererTick(wallNow, elapsedMs, inFlight);
    const stall =
      recorded ?? observeShortRendererTick(wallNow, elapsedMs, inFlight);
    if (stall) {
      flushGc?.();
      // On kernels without paravirtual time accounting, schedstat can count
      // stolen time as thread CPU. Include the same window's host and thread
      // counters to distinguish steal from system-CPU and page fault activity.
      const cpu: RendererCpuSample = {
        cpuUserMs: Math.round(
          (usage.userCPUTime - usageBefore.userCPUTime) / 1000,
        ),
        cpuSystemMs: Math.round(
          (usage.systemCPUTime - usageBefore.systemCPUTime) / 1000,
        ),
        mainThreadUserCpuMs:
          threadCpu && threadCpuBefore
            ? Math.round((threadCpu.user - threadCpuBefore.user) / 1000)
            : undefined,
        mainThreadSystemCpuMs:
          threadCpu && threadCpuBefore
            ? Math.round((threadCpu.system - threadCpuBefore.system) / 1000)
            : undefined,
        minorFaults: usage.minorPageFault - usageBefore.minorPageFault,
        majorFaults: usage.majorPageFault - usageBefore.majorPageFault,
        fsReads: usage.fsRead - usageBefore.fsRead,
        rssMb: Math.round(rssBytes / 1_048_576),
        rssDeltaMb: Math.round((rssBytes - rssBefore) / 1_048_576),
        ...memoryBreakdownMb(memory),
        heapDeltaMb: Math.round((memory.heapUsed - heapBefore) / 1_048_576),
        ...(flushGc
          ? summarizeGcBetween(gcEvents, stall.startedAt, stall.endedAt)
          : {}),
      };
      if (recorded) {
        recorded.cpu = cpu;
      }
      const threadAtRecovery =
        threadBefore || vcpuBefore !== undefined
          ? (thread ?? sampleThread.readAfterPending(now))
          : undefined;
      const hostAtRecovery = hostBefore
        ? (host ?? sampleHost.readAfterPending(now))
        : undefined;
      const reclaimAtRecovery = reclaimBefore ? reclaim : undefined;
      const procfs =
        threadAtRecovery || hostAtRecovery || reclaimAtRecovery
          ? Promise.all([
              threadAtRecovery,
              hostAtRecovery,
              reclaimAtRecovery,
            ]).then(([threadAfter, hostAfter, reclaimAfter]) => {
              const threadDelta = threadSchedulerDelta(
                threadBefore,
                threadAfter?.value,
              );
              return Object.assign(cpu, {
                mainThreadCpuMs: threadDelta?.stallThreadCpuMs,
                mainThreadRunnableMs: threadDelta?.stallRunQueueMs,
                hostCpuStealPct: hostCpuStealPercent(
                  hostBefore?.value,
                  hostAfter?.value,
                ),
                hostCpuWindowMs:
                  hostBefore && hostAfter
                    ? Math.ceil(
                        hostAfter.readCompletedAt - hostBefore.readStartedAt,
                      )
                    : undefined,
                hostCpuMinWindowMs:
                  hostBefore && hostAfter
                    ? Math.floor(
                        hostAfter.readStartedAt - hostBefore.readCompletedAt,
                      )
                    : undefined,
                hostGuestBusyPct: hostCpuWindow(
                  hostBefore?.value,
                  hostAfter?.value,
                )?.guestBusyPct,
                mainThreadVcpuStealMs:
                  vcpuBefore !== undefined &&
                  vcpuBefore === threadAfter?.value.vcpu
                    ? vcpuStealMs(
                        hostBefore?.value,
                        hostAfter?.value,
                        vcpuBefore,
                      )
                    : undefined,
                hostPeakVcpuStealMs: peakVcpuStealMs(
                  hostBefore?.value,
                  hostAfter?.value,
                ),
                ...hostReclaimDelta(reclaimBefore, reclaimAfter?.value),
              });
            })
          : undefined;
      onStall(stall, cpu, procfs);
    }
  }, TICK_MS);
  allowProcessExit(current.timer);
}

/** Heap and off-heap memory right after the stall. */
function memoryBreakdownMb(
  memory: NodeJS.MemoryUsage,
): Pick<RendererCpuSample, "heapUsedMb" | "externalMb" | "arrayBuffersMb"> {
  return {
    heapUsedMb: Math.round(memory.heapUsed / 1_048_576),
    externalMb: Math.round(memory.external / 1_048_576),
    arrayBuffersMb: Math.round(memory.arrayBuffers / 1_048_576),
  };
}

/** Test hook. */
export function resetRendererStallsForTests(): void {
  const current = state();
  if (current.timer !== null) {
    clearInterval(current.timer);
  }
  current.timer = null;
  current.stalls.length = 0;
}
