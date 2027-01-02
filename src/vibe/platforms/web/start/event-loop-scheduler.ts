import { readdir, readFile } from "node:fs/promises";

import { z } from "zod";

import { readProcFile, releaseProcFile } from "./proc-file";

interface HostCpuTicks {
  totalTicks: number;
  stealTicks: number;
  idleTicks: number;
  ioWaitTicks: number;
}

export interface HostCpuSample extends HostCpuTicks {
  vcpus?: ReadonlyMap<string, HostCpuTicks>;
}

function parseHostCpuTicks(line?: string): HostCpuTicks | undefined {
  const ticks = line?.trim().split(/\s+/).slice(0, 8).map(Number);
  const idleTicks = ticks?.[3];
  const ioWaitTicks = ticks?.[4];
  const stealTicks = ticks?.[7];
  if (
    !ticks ||
    idleTicks === undefined ||
    ioWaitTicks === undefined ||
    stealTicks === undefined ||
    ticks.some((value) => !Number.isSafeInteger(value) || value < 0)
  ) {
    return undefined;
  }
  // Guest and guest_nice are already included in user and nice.
  return {
    totalTicks: ticks.reduce((total, value) => total + value, 0),
    stealTicks,
    idleTicks,
    ioWaitTicks,
  };
}

export function parseHostCpuSample(
  stat: string,
  includeVcpus = false,
): HostCpuSample | undefined {
  const aggregate = parseHostCpuTicks(/^cpu[ \t]+([^\n]+)/m.exec(stat)?.[1]);
  if (!aggregate || !includeVcpus) {
    return aggregate;
  }
  const vcpus = new Map<string, HostCpuTicks>();
  for (const [, cpu, line] of stat.matchAll(/^(cpu\d+)[ \t]+([^\n]+)/gm)) {
    const ticks = parseHostCpuTicks(line);
    if (cpu && ticks) {
      vcpus.set(cpu, ticks);
    }
  }
  return { ...aggregate, vcpus };
}

export function readHostCpuSample(
  includeVcpus = false,
): HostCpuSample | undefined {
  const stat = readProcFile("/proc/stat");
  return stat === undefined
    ? undefined
    : parseHostCpuSample(stat, includeVcpus);
}

export function hostCpuStealPercent(
  before: Pick<HostCpuTicks, "totalTicks" | "stealTicks"> | undefined,
  after: Pick<HostCpuTicks, "totalTicks" | "stealTicks"> | undefined,
): number | undefined {
  if (!before || !after) {
    return undefined;
  }
  const total = after.totalTicks - before.totalTicks;
  const steal = after.stealTicks - before.stealTicks;
  return total > 0 && steal >= 0 && steal <= total
    ? Math.round((100 * steal) / total)
    : undefined;
}

/** VM-wide CPU accounting for the lag window, with separate guest and hypervisor time. */
export function hostCpuWindow(
  before: HostCpuSample | undefined,
  after: HostCpuSample | undefined,
):
  | {
      guestBusyPct: number;
      idlePct: number;
      ioWaitPct: number;
      measuredVcpus: number;
      peakVcpuStealPct?: number;
    }
  | undefined {
  if (!before || !after) {
    return undefined;
  }
  const total = after.totalTicks - before.totalTicks;
  const idle = after.idleTicks - before.idleTicks;
  const ioWait = after.ioWaitTicks - before.ioWaitTicks;
  const steal = after.stealTicks - before.stealTicks;
  const busy = total - idle - ioWait - steal;
  if (total <= 0 || idle < 0 || ioWait < 0 || steal < 0 || busy < 0) {
    return undefined;
  }
  let measuredVcpus = 0;
  let peakVcpuStealPct: number | undefined;
  for (const [cpu, current] of after.vcpus ?? []) {
    const pct = hostCpuStealPercent(before.vcpus?.get(cpu), current);
    if (pct !== undefined) {
      measuredVcpus++;
      peakVcpuStealPct = Math.max(peakVcpuStealPct ?? 0, pct);
    }
  }
  return {
    guestBusyPct: Math.round((100 * busy) / total),
    idlePct: Math.round((100 * idle) / total),
    ioWaitPct: Math.round((100 * ioWait) / total),
    measuredVcpus,
    peakVcpuStealPct,
  };
}

/** Summarize the /proc/stat intervals that crossed the lag attribution thresholds. */
/** /proc/stat counts in USER_HZ, which the kernel always exports as 100. */
const PROC_STAT_TICK_MS = 10;

/**
 * Most time the hypervisor stole from any single vCPU between two samples.
 * The VM-wide percentage spreads a burst on one vCPU over all of them.
 */
export function peakVcpuStealMs(
  before: HostCpuSample | undefined,
  after: HostCpuSample | undefined,
): number | undefined {
  let peak: number | undefined;
  for (const [cpu, current] of after?.vcpus ?? []) {
    const previous = before?.vcpus?.get(cpu);
    if (!previous) {
      continue;
    }
    const stolen = current.stealTicks - previous.stealTicks;
    if (stolen >= 0) {
      peak = Math.max(peak ?? 0, stolen * PROC_STAT_TICK_MS);
    }
  }
  return peak;
}

/** Time the hypervisor stole from one vCPU between two samples. */
export function vcpuStealMs(
  before: HostCpuSample | undefined,
  after: HostCpuSample | undefined,
  vcpu: number,
): number | undefined {
  const previous = before?.vcpus?.get(`cpu${String(vcpu)}`);
  const current = after?.vcpus?.get(`cpu${String(vcpu)}`);
  const stolen =
    previous && current ? current.stealTicks - previous.stealTicks : -1;
  return stolen >= 0 ? stolen * PROC_STAT_TICK_MS : undefined;
}

/**
 * Time a stalled thread lost for certain because the hypervisor held its own
 * vCPU, if that was at least half of the stall. Steal outside the stall is
 * taken off. The thread's CPU time cannot show this: guest kernels without
 * paravirtual time accounting book the stolen time as the thread's own.
 */
export function stolenStallMs(
  ownVcpuStealMs: number | undefined,
  outsideStallMs: number | undefined,
  stallMs: number,
): number | undefined {
  if (ownVcpuStealMs === undefined || outsideStallMs === undefined) {
    return undefined;
  }
  const stolenMs = Math.floor(ownVcpuStealMs - outsideStallMs);
  return stallMs > 0 && stolenMs >= stallMs / 2 ? stolenMs : undefined;
}

/** The vCPU a thread last ran on, from /proc/self/task/<tid>/stat. */
export function parseThreadVcpu(stat: string): number | undefined {
  // The thread name can hold spaces and brackets; "processor" is field 39.
  const field = stat
    .slice(stat.lastIndexOf(")") + 2)
    .split(" ")
    .at(36);
  return field !== undefined && /^\d+$/.test(field) ? Number(field) : undefined;
}

export function describeHostCpuSteal(
  windowPct: number | undefined,
  bracketedStallPct: number | undefined,
  sleptPastTimer?: {
    /** The main thread was neither on CPU nor waiting runnable this long. */
    offCpuMs: number;
    /** Most steal on one vCPU in the scheduler sample bracketing the stall. */
    peakVcpuStealMs: number | undefined;
  },
  waitedUnderSteal?: {
    stallMs: number;
    /** CPU time the main thread got during the stall. */
    threadCpuMs: number;
    /** The lag a stall must reach to be reported at all. */
    lagThresholdMs: number;
    /** Idle share of the guest's CPUs in the lag window. */
    guestIdlePct: number | undefined;
  },
): string | undefined {
  const evidence: string[] = [];
  // The thread's own CPU time stayed below the reporting threshold, so the
  // reported lag exists only because of time it spent waiting. With the guest's own
  // CPUs largely idle that wait cannot be our load: the hypervisor held the
  // vCPU (prod TzPJY0Ys 12-19 01:15 S1: 97 ms stall, 52 ms thread CPU, 25 ms
  // runnable wait, 48% steal in the bracket, 52% guest idle).
  if (
    waitedUnderSteal !== undefined &&
    bracketedStallPct !== undefined &&
    bracketedStallPct >= 30 &&
    waitedUnderSteal.threadCpuMs < waitedUnderSteal.lagThresholdMs &&
    waitedUnderSteal.guestIdlePct !== undefined &&
    waitedUnderSteal.guestIdlePct >= 25
  ) {
    const stallMs = Math.round(waitedUnderSteal.stallMs);
    const threadCpuMs = Math.round(waitedUnderSteal.threadCpuMs);
    // The scheduler sample also includes time around the stall. Subtraction
    // can give a lower bound on wait, but a negative result measures no wait.
    const minWaitMs = Math.floor(
      waitedUnderSteal.stallMs - waitedUnderSteal.threadCpuMs - 0.5,
    );
    const timing =
      minWaitMs > 0
        ? `at least ${String(minWaitMs)} ms of the ${String(stallMs)} ms stall passed off CPU or waiting runnable`
        : `${String(threadCpuMs)} ms of thread CPU was charged in the scheduler sample bracketing the ${String(stallMs)} ms stall`;
    evidence.push(
      `${timing} during ${String(bracketedStallPct)}% host CPU steal with ${String(waitedUnderSteal.guestIdlePct)}% of the guest idle; the thread CPU counter stayed below the ${String(waitedUnderSteal.lagThresholdMs)} ms lag threshold`,
    );
  }
  // A thread asleep in epoll wakes only when its vCPU runs. While the
  // hypervisor holds that vCPU the guest counts neither CPU time nor run
  // queue wait, so the stall shows as off-CPU time outside the run queue
  // (prod Vf_xfDoo 12-18 23:27 S1: 108 ms stall, 13 ms thread CPU, 0 ms run
  // queue, VM-wide steal only 19-22%, below the thresholds below).
  if (
    sleptPastTimer?.peakVcpuStealMs !== undefined &&
    sleptPastTimer.offCpuMs > 0 &&
    sleptPastTimer.peakVcpuStealMs >= sleptPastTimer.offCpuMs / 2
  ) {
    evidence.push(
      `${String(sleptPastTimer.peakVcpuStealMs)} ms stolen from one vCPU while the main thread was ${String(Math.round(sleptPastTimer.offCpuMs))} ms off CPU outside the run queue`,
    );
  }
  if (windowPct !== undefined && windowPct >= 30) {
    evidence.push(`${String(windowPct)}% host CPU steal in the lag window`);
  }
  if (bracketedStallPct !== undefined && bracketedStallPct >= 50) {
    evidence.push(
      `${String(bracketedStallPct)}% host CPU steal in the scheduler sample bracketing the stall`,
    );
  }
  return evidence.length > 0 ? evidence.join(", ") : undefined;
}

/**
 * The main thread waited runnable while the guest's CPUs were saturated by
 * work outside this container (prod Woji4Py9 12-11 10:50: 637 ms+ runnable
 * wait, host 1% idle, the container used 0.9 s of ~20 s busy CPU time).
 *
 * The runnable wait itself proves no CPU was free for the thread during the
 * stall; the 5 s window's idle share does not, because the stall covers only
 * part of it (prod K-Mi1h5y 12-11 13:31: 178 ms runnable wait, window 25%
 * idle, container 6% of the busy CPU while a deploy staged assets on the
 * host). So the window only has to show the guest mostly busy.
 */
export function describeHostCpuContention(
  windowHostCpu: ReturnType<typeof hostCpuWindow>,
  windowCgroupCpuMs: number | undefined,
  windowMs: number,
  schedulerEvidence: string,
): string | undefined {
  if (
    schedulerEvidence !== "main-thread-runnable-wait" ||
    !windowHostCpu ||
    windowHostCpu.measuredVcpus <= 0 ||
    windowHostCpu.guestBusyPct < 30 ||
    windowCgroupCpuMs === undefined ||
    windowMs <= 0
  ) {
    return undefined;
  }
  const busyHostCpuMs =
    (windowMs * windowHostCpu.measuredVcpus * windowHostCpu.guestBusyPct) / 100;
  if (busyHostCpuMs <= 0 || windowCgroupCpuMs > busyHostCpuMs / 4) {
    return undefined;
  }
  return `host ${String(windowHostCpu.idlePct)}% idle, this container used ${String(Math.round((100 * windowCgroupCpuMs) / busyHostCpuMs))}% of the busy CPU time`;
}

/**
 * Host contention alone does not explain stalls dominated by application CPU.
 *
 * Exception: the prod guest kernels run without
 * CONFIG_PARAVIRT_TIME_ACCOUNTING, so the thread's schedstat CPU time also
 * counts time the hypervisor stole while the thread was current. A
 * "main-thread-cpu" stall under heavy steal is then mostly stolen time: when
 * the CPU left after removing the measured steal share is under half the
 * stall, steal explains the stall (prod 9IkJ-zjq 12-08 22:50: 193 ms
 * "CPU" in a 190 ms stall at 69% steal; mHYMrlsI 12-11 01:10: 141 ms at 63%).
 */
export function isHostCpuStealLag(
  hostCpuStealEvidence: string | undefined,
  schedulerEvidence: string,
  stolenCpu?: {
    stallMs: number;
    stallThreadCpuMs: number | undefined;
    stealPct: number | undefined;
    /**
     * The sampling profiler caught no JavaScript frame during the stall. The
     * CPU schedstat attributes to the thread then did not run our code: under
     * measured steal it is hypervisor time (prod CUlIIniy 12-09 14:00: 156 ms
     * "CPU" in a 162 ms stall, 31% steal, zero JS samples, zero GC samples).
     */
    noJsSamples?: boolean;
  },
): boolean {
  if (hostCpuStealEvidence === undefined) {
    return false;
  }
  if (schedulerEvidence !== "main-thread-cpu") {
    return true;
  }
  if (
    !stolenCpu ||
    stolenCpu.stallThreadCpuMs === undefined ||
    stolenCpu.stealPct === undefined ||
    stolenCpu.stallMs <= 0
  ) {
    return false;
  }
  if (stolenCpu.noJsSamples === true && stolenCpu.stealPct > 0) {
    return true;
  }
  const ownCpuMs =
    (stolenCpu.stallThreadCpuMs * (100 - stolenCpu.stealPct)) / 100;
  return ownCpuMs < stolenCpu.stallMs / 2;
}

interface ThreadSchedulerSample {
  cpuNs: number;
  runQueueNs: number;
  /** Times the thread gave up the CPU to wait (syscall, futex, sleep). */
  voluntarySwitches?: number;
  /** CPU time of the garbage collector's own threads, by thread id. */
  gcCpuNs?: ReadonlyMap<string, number>;
  /** The vCPU the thread was on. */
  vcpu?: number;
}

/**
 * JavaScriptCore collects on its own threads while the main thread sleeps, so a
 * full collection looks like an unexplained wait: 120 ms with 6 ms of main
 * thread CPU and no profiler sample. The kernel keeps 15 characters of a name,
 * "JSC Heap Collector Thread" loses its start.
 */
const GC_THREAD_NAMES = new Set(["HeapHelper", "ollector Thread"]);

/** Thread id to "is a garbage collector thread". Ids live as long as the thread. */
const gcThreadById = new Map<string, boolean>();
/** The collector keeps its threads, so a new one may be found this much later. */
const THREAD_LIST_MS = 1_000;
let threadsListedAt = -Infinity;

function gcThreadStat(id: string): string {
  return `/proc/self/task/${id}/schedstat`;
}

async function listGcThreads(): Promise<void> {
  const live = new Set(await readdir("/proc/self/task"));
  for (const id of gcThreadById.keys()) {
    if (!live.has(id)) {
      gcThreadById.delete(id);
      releaseProcFile(gcThreadStat(id));
    }
  }
  await Promise.all(
    [...live].map(async (id) => {
      if (gcThreadById.has(id)) {
        return;
      }
      try {
        const name = await readFile(`/proc/self/task/${id}/comm`, "utf8");
        gcThreadById.set(id, GC_THREAD_NAMES.has(name.trim()));
      } catch {
        // The thread ended between the listing and the read.
      }
    }),
  );
}

async function readGcThreadCpu(): Promise<
  ReadonlyMap<string, number> | undefined
> {
  try {
    const now = performance.now();
    if (now - threadsListedAt >= THREAD_LIST_MS) {
      threadsListedAt = now;
      await listGcThreads();
    }
    const cpu = new Map<string, number>();
    for (const [id, isGc] of gcThreadById) {
      const stat = isGc ? readProcFile(gcThreadStat(id)) : undefined;
      const sample =
        stat === undefined ? undefined : parseThreadSchedstat(stat);
      if (sample) {
        cpu.set(id, sample.cpuNs);
      }
    }
    return cpu;
  } catch {
    // Some hosts hide procfs.
    return undefined;
  }
}

/** CPU time the collector's threads used between two samples, over all cores. */
export function gcThreadCpuMs(
  before: ThreadSchedulerSample | undefined,
  after: ThreadSchedulerSample | undefined,
): number | undefined {
  if (!before?.gcCpuNs || !after?.gcCpuNs) {
    return undefined;
  }
  let usedNs = 0;
  for (const [id, cpuNs] of after.gcCpuNs) {
    usedNs += Math.max(0, cpuNs - (before.gcCpuNs.get(id) ?? 0));
  }
  return Math.round(usedNs / 1e6);
}

/** voluntary_ctxt_switches from /proc/<pid>/task/<tid>/status. */
export function parseVoluntarySwitches(status: string): number | undefined {
  const value = /^voluntary_ctxt_switches:\s*(\d+)$/m.exec(status)?.[1];
  const count = value === undefined ? Number.NaN : Number(value);
  return Number.isSafeInteger(count) ? count : undefined;
}

export function parseThreadSchedstat(
  stat: string,
): ThreadSchedulerSample | undefined {
  const [cpuNs, runQueueNs, timeslices] = stat.trim().split(/\s+/).map(Number);
  if (
    cpuNs !== undefined &&
    Number.isSafeInteger(cpuNs) &&
    cpuNs >= 0 &&
    runQueueNs !== undefined &&
    Number.isSafeInteger(runQueueNs) &&
    runQueueNs >= 0 &&
    timeslices !== undefined &&
    Number.isSafeInteger(timeslices) &&
    timeslices > 0
  ) {
    return { cpuNs, runQueueNs };
  }
  return undefined;
}

export async function readThreadSchedulerSample(): Promise<
  ThreadSchedulerSample | undefined
> {
  // Pin the read to the main thread regardless of which thread does the I/O.
  // Prod lag rows with the thread neither on CPU nor runnable for most of
  // the stall (Vf_xfDoo, lCRQ0fCh: 65-136 ms) could not tell a blocking
  // wait from anything else; the voluntary switch count can.
  const task = `/proc/self/task/${process.pid}`;
  const stat = readProcFile(`${task}/schedstat`);
  const sample = stat === undefined ? undefined : parseThreadSchedstat(stat);
  return (
    sample && {
      ...sample,
      voluntarySwitches: parseVoluntarySwitches(
        readProcFile(`${task}/status`) ?? "",
      ),
      vcpu: parseThreadVcpu(readProcFile(`${task}/stat`) ?? ""),
      gcCpuNs: await readGcThreadCpu(),
    }
  );
}

export function threadSchedulerDelta(
  before: ThreadSchedulerSample | undefined,
  after: ThreadSchedulerSample | undefined,
):
  | {
      stallThreadCpuMs: number;
      stallRunQueueMs?: number;
      stallVoluntarySwitches?: number;
      stallGcThreadCpuMs?: number;
    }
  | undefined {
  if (!before || !after || after.cpuNs < before.cpuNs) {
    return undefined;
  }
  const voluntary =
    before.voluntarySwitches !== undefined &&
    after.voluntarySwitches !== undefined &&
    after.voluntarySwitches >= before.voluntarySwitches
      ? after.voluntarySwitches - before.voluntarySwitches
      : undefined;
  const gcMs = gcThreadCpuMs(before, after);
  return {
    stallThreadCpuMs: Math.round((after.cpuNs - before.cpuNs) / 1e6),
    // A zero counter can mean scheduler delay accounting is disabled.
    stallRunQueueMs:
      after.runQueueNs > before.runQueueNs
        ? Math.round((after.runQueueNs - before.runQueueNs) / 1e6)
        : undefined,
    ...(voluntary === undefined ? {} : { stallVoluntarySwitches: voluntary }),
    ...(gcMs === undefined ? {} : { stallGcThreadCpuMs: gcMs }),
  };
}

interface SchedulerReadTiming {
  readStartedAt: number;
  readElapsedMs: number;
}

/** Use the preceding read if the latest one completed inside the stall. */
export function schedulerReadBeforeStall<T extends SchedulerReadTiming>(
  latest: T | undefined,
  preceding: T | undefined,
  stallStartedAt: number,
): T | undefined {
  return latest &&
    latest.readStartedAt + latest.readElapsedMs > stallStartedAt &&
    preceding &&
    preceding.readStartedAt + preceding.readElapsedMs <= stallStartedAt
    ? preceding
    : latest;
}

/** The ticker may share a pending read that started before the stall ended. */
export async function readSchedulerAfterStall<T extends SchedulerReadTiming>(
  pending: Promise<T>,
  read: () => Promise<T>,
  stallEndedAt: number,
): Promise<T> {
  const sample = await pending;
  return sample.readStartedAt >= stallEndedAt ? sample : read();
}

/** File reads can be slow. Bounds use the actual read interval in that case. */
export function schedulerReadWindow(
  before: SchedulerReadTiming | undefined,
  after: SchedulerReadTiming,
  stallStartedAt: number,
  stallEndedAt: number,
): {
  coverage:
    | "bracketed"
    | "no-before-read"
    | "before-read-overlapped-stall"
    | "after-read-started-during-stall";
  outsideStallMs?: number;
} {
  if (!before) {
    return { coverage: "no-before-read" };
  }
  if (before.readStartedAt + before.readElapsedMs > stallStartedAt) {
    return { coverage: "before-read-overlapped-stall" };
  }
  if (after.readStartedAt < stallEndedAt) {
    return { coverage: "after-read-started-during-stall" };
  }
  return {
    coverage: "bracketed",
    outsideStallMs: Math.ceil(
      stallStartedAt -
        before.readStartedAt +
        (after.readStartedAt - stallEndedAt) +
        after.readElapsedMs,
    ),
  };
}

/** The kernel reads complete asynchronously and counters are rounded to milliseconds. */
export function schedulerStallBounds(
  scheduler: ReturnType<typeof threadSchedulerDelta>,
  stallMs: number,
  outsideStallMs: number,
):
  | {
      maxOutsideStallMs: number;
      minOnCpuMs: number;
      minOffCpuMs: number;
      minRunnableWaitMs?: number;
      minOffCpuOutsideRunnableWaitMs?: number;
    }
  | undefined {
  if (!scheduler) {
    return undefined;
  }
  return {
    maxOutsideStallMs: outsideStallMs,
    minOnCpuMs: Math.max(
      0,
      Math.floor(scheduler.stallThreadCpuMs - outsideStallMs - 0.5),
    ),
    minOffCpuMs: Math.max(
      0,
      Math.floor(stallMs - scheduler.stallThreadCpuMs - 0.5),
    ),
    minRunnableWaitMs:
      scheduler.stallRunQueueMs === undefined
        ? undefined
        : Math.max(
            0,
            Math.floor(scheduler.stallRunQueueMs - outsideStallMs - 0.5),
          ),
    minOffCpuOutsideRunnableWaitMs:
      scheduler.stallRunQueueMs === undefined
        ? undefined
        : Math.max(
            0,
            Math.floor(
              stallMs -
                scheduler.stallThreadCpuMs -
                scheduler.stallRunQueueMs -
                1,
            ),
          ),
  };
}

/** Attribute elapsed time using only the counters the kernel actually reported. */
export function describeSchedulerEvidence(
  scheduler: ReturnType<typeof threadSchedulerDelta>,
  stallMs: number,
  outsideStallMs = 0,
): string {
  if (!scheduler) {
    return "no-scheduler-sample";
  }
  const cpuMs = scheduler.stallThreadCpuMs;
  const waitMs = scheduler.stallRunQueueMs ?? 0;
  // A sample covers the normal tick and time spent reading after the stall.
  if (cpuMs - 0.5 - outsideStallMs >= stallMs / 2 && cpuMs > waitMs) {
    return "main-thread-cpu";
  }
  if (waitMs - 0.5 - outsideStallMs >= stallMs / 2 && waitMs > cpuMs) {
    return "main-thread-runnable-wait";
  }
  // The collector works on several cores, so its CPU time reaches the length
  // of a stall it caused. Time around the stall is taken off first. The main
  // thread helps it or runs between its stops, so it can be on CPU meanwhile
  // (prod 2kUJ_y6gGsGEaGsz: 73 of 108 ms, read as the JSON it was parsing).
  const collectorHeldIt =
    (scheduler.stallGcThreadCpuMs ?? 0) - outsideStallMs >= stallMs / 2;
  // Even if the entire scheduled interval was idle, at least this much
  // of the delay elapsed off CPU and outside the measured runnable wait.
  if (
    scheduler.stallRunQueueMs !== undefined &&
    stallMs - cpuMs - waitMs - 1 > stallMs / 2
  ) {
    return collectorHeldIt
      ? "garbage-collection"
      : "outside-cpu-and-runnable-wait";
  }
  const bounds = schedulerStallBounds(scheduler, stallMs, outsideStallMs);
  if (
    bounds &&
    bounds.minOffCpuMs > stallMs / 2 &&
    (bounds.minRunnableWaitMs ?? 0) > 0
  ) {
    return "mostly-off-cpu-with-runnable-wait";
  }
  return collectorHeldIt
    ? "garbage-collection"
    : "no-dominant-scheduler-counter";
}

/** PSI is optional on older kernels and isolated hosts. */
function readPressureTotal(path: string): number | undefined {
  const total = /^some [^\n]*\btotal=(\d+)/m.exec(
    readProcFile(path) ?? "",
  )?.[1];
  return total !== undefined && Number.isSafeInteger(Number(total))
    ? Number(total)
    : undefined;
}

export function readPressureSample(resource: "cpu" | "io"):
  | {
      host?: number;
      cgroup?: number;
    }
  | undefined {
  const host = readPressureTotal(`/proc/pressure/${resource}`);
  const cgroup = readPressureTotal(`/sys/fs/cgroup/${resource}.pressure`);
  return host === undefined && cgroup === undefined
    ? undefined
    : { host, cgroup };
}

function counterDeltaMs(before?: number, after?: number): number | undefined {
  return before !== undefined && after !== undefined && after >= before
    ? Math.round((after - before) / 1_000)
    : undefined;
}

/** Time in the lag window with at least one task waiting on the resource. */
export function pressureWindow(
  before: ReturnType<typeof readPressureSample>,
  after: ReturnType<typeof readPressureSample>,
): { hostSomeMs?: number; cgroupSomeMs?: number } | undefined {
  const hostSomeMs = counterDeltaMs(before?.host, after?.host);
  const cgroupSomeMs = counterDeltaMs(before?.cgroup, after?.cgroup);
  return hostSomeMs === undefined && cgroupSomeMs === undefined
    ? undefined
    : { hostSomeMs, cgroupSomeMs };
}

interface CpuThrottleSample {
  periods: number;
  microseconds: number;
}

interface CgroupCpuSample {
  usageMicroseconds?: number;
  quota?: CpuThrottleSample;
}

function parseCpuCounter(match: string | undefined): number | undefined {
  const value = Number(match);
  return Number.isSafeInteger(value) ? value : undefined;
}

export function parseCgroupCpuStat(stat: string): CgroupCpuSample | undefined {
  const usageMicroseconds = parseCpuCounter(
    /^usage_usec (\d+)$/m.exec(stat)?.[1],
  );
  const periods = parseCpuCounter(/^nr_throttled (\d+)$/m.exec(stat)?.[1]);
  const microseconds = parseCpuCounter(
    /^throttled_usec (\d+)$/m.exec(stat)?.[1],
  );
  const quota =
    periods !== undefined && microseconds !== undefined
      ? { periods, microseconds }
      : undefined;
  return usageMicroseconds !== undefined || quota
    ? { usageMicroseconds, quota }
    : undefined;
}

/** Read cgroup v2 CPU usage and quota counters when Docker exposes them. */
export function readCgroupCpuSample(): CgroupCpuSample | undefined {
  const stat = readProcFile("/sys/fs/cgroup/cpu.stat");
  return stat === undefined ? undefined : parseCgroupCpuStat(stat);
}

/** CPU time of all container processes over the lag window, summed across cores. */
export function cgroupCpuUsageMs(
  before: CgroupCpuSample | undefined,
  after: CgroupCpuSample | undefined,
): number | undefined {
  return counterDeltaMs(before?.usageMicroseconds, after?.usageMicroseconds);
}

/** CPU time each process of the container has used since it started. */
export type ProcessCpuSample = ReadonlyMap<
  string,
  { name: string; cpuMs: number }
>;

/** utime and stime are fields 14 and 15 of /proc/<pid>/stat, in USER_HZ. */
export function parseProcessCpu(
  stat: string,
): { name: string; cpuMs: number } | undefined {
  const nameEnd = stat.lastIndexOf(")");
  const fields = stat.slice(nameEnd + 2).split(" ");
  const ticks = Number(fields[11]) + Number(fields[12]);
  const name = stat.slice(stat.indexOf("(") + 1, nameEnd);
  return name && Number.isSafeInteger(ticks)
    ? { name, cpuMs: ticks * 10 }
    : undefined;
}

export async function readProcessCpuSample(): Promise<ProcessCpuSample> {
  const sample = new Map<string, { name: string; cpuMs: number }>();
  if (process.platform !== "linux") {
    return sample;
  }
  const entries = await readdir("/proc").catch((): string[] => []);
  await Promise.all(
    entries
      .filter((entry) => /^\d+$/.test(entry))
      .map(async (pid) => {
        // A process can exit between the listing and the read.
        const stat = await readFile(`/proc/${pid}/stat`, "utf8").catch(
          () => "",
        );
        const parsed = parseProcessCpu(stat);
        if (parsed) {
          sample.set(pid, parsed);
        }
      }),
  );
  return sample;
}

/**
 * Who used the container's CPU in the lag window. The process's own counters
 * miss its children, such as the Next.js server (vZfnyiEM: 10.3 s container
 * CPU in 5 s, 0.57 s of it ours).
 */
export function describeProcessCpu(
  before: ProcessCpuSample,
  after: ProcessCpuSample,
  ownPid: number,
): string | undefined {
  const used = [...after]
    .map(([pid, { name, cpuMs }]) => ({
      label: Number(pid) === ownPid ? `${name} (this process)` : name,
      cpuMs: cpuMs - (before.get(pid)?.cpuMs ?? 0),
    }))
    .filter(({ cpuMs }) => cpuMs >= 100)
    .toSorted((a, b) => b.cpuMs - a.cpuMs)
    .slice(0, 5);
  return used.length > 0
    ? used.map(({ label, cpuMs }) => `${label} ${String(cpuMs)} ms`).join(", ")
    : undefined;
}

export function cpuThrottleWindow(
  before: CpuThrottleSample | undefined,
  after: CpuThrottleSample | undefined,
): { throttledPeriods: number; throttledMs: number } | undefined {
  if (!before || !after || after.periods < before.periods) {
    return undefined;
  }
  const throttledMs = counterDeltaMs(before.microseconds, after.microseconds);
  return throttledMs === undefined
    ? undefined
    : { throttledPeriods: after.periods - before.periods, throttledMs };
}

/**
 * A stall that ended before the web proxy bound its port, with no request in
 * flight, could not delay anyone: the edge keeps a booting node's traffic on
 * the peer until its warm-up finishes. That is boot cost, not user-facing lag.
 */
export function isLagBeforeTraffic(
  stall:
    | { webProxyBound: boolean; inFlightRequestsAtRecovery: string }
    | null
    | undefined,
): boolean {
  return (
    stall?.webProxyBound === false &&
    stall.inFlightRequestsAtRecovery === "none"
  );
}

/**
 * Host-written ring of per-container CPU (ha/edge-lb/steal-shed.py, every
 * 5 s, bind-mounted read-only). Shows scheduler charges alongside measured
 * guest busy and steal when investigating lag.
 */
export const HOST_CONTAINER_CPU_FILE = "/run/ha-host-cpu/host-cpu.json";

const hostContainerCpuSchema = z.object({
  samples: z.array(
    z.object({
      at: z.number(),
      busyPct: z.number(),
      stealPct: z.number(),
      containers: z.record(z.string(), z.number()),
    }),
  ),
});

/** Samples overlapping [fromMs - 5 s, toMs + 5 s]. Container scheduler charges can include steal. */
export function describeHostContainerCpu(
  raw: string,
  fromMs: number,
  toMs: number,
): string | undefined {
  let parsed: ReturnType<typeof hostContainerCpuSchema.safeParse>;
  try {
    parsed = hostContainerCpuSchema.safeParse(JSON.parse(raw));
  } catch {
    return undefined;
  }
  if (!parsed.success) {
    return undefined;
  }
  const lines = parsed.data.samples
    .filter(
      (sample) =>
        sample.at * 1000 >= fromMs - 5000 && sample.at * 1000 <= toMs + 5000,
    )
    .map((sample) => {
      const time = new Date(sample.at * 1000).toISOString().slice(11, 19);
      const containers = Object.entries(sample.containers)
        .map(([name, vcpus]) => `${name} ${String(vcpus)}`)
        .join(", ");
      return `${time} busy ${String(sample.busyPct)}% steal ${String(sample.stealPct)}%, scheduler-charged vCPUs: ${containers}`;
    });
  return lines.length > 0 ? lines.join("; ") : undefined;
}

export async function readHostContainerCpu(
  fromMs: number,
  toMs: number,
): Promise<string | undefined> {
  if (process.platform !== "linux") {
    return undefined;
  }
  try {
    return describeHostContainerCpu(
      await readFile(HOST_CONTAINER_CPU_FILE, "utf8"),
      fromMs,
      toMs,
    );
  } catch {
    // Not mounted (dev, a host without the HA scripts).
    return undefined;
  }
}
