import "server-only";

import { allowProcessExit } from "next-vibe/core/utils/allow-process-exit";
import type { WidgetData } from "next-vibe/core/utils/json";
import { openBackgroundCallCount } from "next-vibe/execute-tool/repository/background-calls";

/**
 * Active-loop registry — process-local set of in-flight {@link StreamLoop}s,
 * used by the graceful-shutdown drain (G1).
 *
 * WHY: a rolling / zero-downtime deploy sends the app SIGTERM. A naive handler
 * kills the process immediately, severing every in-flight AI stream (the user
 * sees a half-written answer vanish and is still billed for the tokens). The
 * drain instead STOPS accepting new streams, lets the live loops finish
 * naturally up to a bounded timeout, and only then exits. The load balancer
 * has already drained this node's new traffic (deregister → SIGTERM in the
 * rolling-deploy script), so no NEW stream should arrive during the window;
 * {@link isDraining} is the belt-and-suspenders guard for the race where one
 * slips in between deregister and SIGTERM.
 *
 * SCOPE: this registry is process-local. StreamLoops execute inside the
 * Next.js server process, so the SIGTERM handler that calls
 * {@link drainActiveLoops} must run in that same process — it is installed
 * from `src/instrumentation.ts` (Next's server-init hook). The `vibe start`
 * supervisor forwards SIGTERM to the Next child and waits for it to exit
 * (bounded) rather than hard-killing it, which is what gives this drain time
 * to run.
 */
import {
  captureRunProgress,
  registerRunHeartbeat,
  type RunHeartbeat,
  withRunProgress,
} from "../../../../core/run-liveness";

export type ActiveLoopPhase =
  | "preparing"
  | "streaming"
  | "tool-persistence"
  | "step-finalization"
  | "speech"
  | "terminal"
  | "settling";
export type ActiveRunPhase =
  | "executing"
  | "finalizing"
  | "reviving"
  | "queued-message"
  | "syncing";

interface ActiveWork<Phase> {
  id: string;
  threadId?: string;
  userId?: string;
  leadId?: string;
  startedAt: number;
  phase: Phase;
  /** The optional fields support active entries made by the previous dev bundle. */
  heartbeat?: RunHeartbeat;
  lastProgressAt?: number;
}

interface ActiveLoop extends ActiveWork<ActiveLoopPhase> {
  abort: (reason: string) => void;
  creditHoldIds?: () => readonly string[];
  /**
   * Names of the tool calls this loop has dispatched and still awaits. A loop
   * blocked in a long tool (inline WAIT on a session) emits no stream parts,
   * so the drain reports the tool instead of calling the loop a leak.
   */
  pendingTools?: (now: number) => readonly {
    label: string;
    phase?: string;
    idleMs?: number;
  }[];
}

interface ActiveRun extends ActiveWork<ActiveRunPhase> {
  kind: "headless" | "interactive" | "media";
  /** The run's abort signal: an aborted run must unwind (see orphans). */
  signal?: AbortSignal;
  /** Where the run is right now (open turn-timing phases), for diagnostics. */
  where?: () => readonly string[];
  /**
   * Whether the run still owns its thread's DB claim. Checked when a drain
   * starts: an executing run whose claim is gone is told to stop.
   */
  claimHeld?: () => Promise<boolean>;
  /** Abort the run because its thread claim belongs to nobody (or another run). */
  abortClaimLost?: () => void;
  /** performance.now() when the signal fired. */
  abortedAt?: number;
}

/**
 * A run that was aborted and never unwound: its execution is still awaiting
 * something that ignores the abort. It no longer counts as work (the deploy
 * drain would wait for it forever); it is listed until it settles.
 */
interface OrphanRun {
  id: string;
  threadId?: string;
  kind: ActiveRun["kind"];
  orphanedAt: number;
  abortedAt: number;
  startedAt: number;
  where: readonly string[];
}

/** What a run's owner learns when the registry gives up on it. */
export interface OrphanRunEvidence {
  id: string;
  threadId?: string;
  kind: ActiveRun["kind"];
  ageMs: number;
  abortedForMs: number;
  /** Turn phases still open: the await that ignored the abort. */
  where: readonly string[];
}

/**
 * How long an aborted run may stay in `executing` before it is an orphan.
 * An abort unwinds the provider request and the loop in well under a second;
 * finalization (credits, streaming state) runs in its own phases afterwards
 * and is not affected. Only a run that was told to stop and never left
 * execution is given up on: live runs are never timed out.
 */
export const ORPHAN_RUN_AFTER_ABORT_MS = 60_000;

export interface ActiveAiWork {
  loops: Array<{
    id: string;
    threadId?: string;
    userId?: string;
    leadId?: string;
    phase: ActiveLoopPhase;
    ageMs: number;
    /** Milliseconds since the loop owner's last heartbeat. */
    idleMs: number;
    progressIdleMs: number;
    creditHoldIds?: readonly string[];
    pendingTools?: readonly string[];
    toolProgress?: ReadonlyArray<{
      label: string;
      phase: string;
      idleMs: number;
    }>;
  }>;
  runs: Array<{
    id: string;
    threadId?: string;
    userId?: string;
    leadId?: string;
    kind: ActiveRun["kind"];
    phase: ActiveRunPhase;
    ageMs: number;
    /** Milliseconds since the run owner's last heartbeat. */
    idleMs: number;
    progressIdleMs: number;
    /** Milliseconds since its abort signal fired, when it did. */
    abortedForMs?: number;
    where?: readonly string[];
  }>;
  /** Aborted runs given up on (not work; listed until their promise settles). */
  orphans: Array<{
    id: string;
    threadId?: string;
    kind: ActiveRun["kind"];
    ageMs: number;
    orphanedForMs: number;
    where: readonly string[];
  }>;
}

interface ActiveState {
  loops: Set<ActiveLoop>;
  runs: Set<ActiveRun>;
  orphans?: Set<OrphanRun>;
  draining: boolean;
}

declare global {
  /**
   * Drain state shared by every copy of this module in the process. The
   * Next.js build inlines it into several bundle layers (route handlers vs
   * instrumentation.ts), each with its own module instance: with module-local
   * sets the drain watcher and the SIGTERM drain in instrumentation.ts saw 0
   * runs while route handlers were streaming (every 11-17 deploy drained with
   * busy=0 and cut live streams). globalThis is the one thing they share.
   */
  var __vibeActiveLoops: ActiveState | undefined;
}

function loopState(): ActiveState {
  globalThis.__vibeActiveLoops ??= {
    loops: new Set(),
    runs: new Set(),
    draining: false,
  };
  return globalThis.__vibeActiveLoops;
}

const activeLoops = loopState().loops;

function orphanRuns(): Set<OrphanRun> {
  const state = loopState();
  state.orphans ??= new Set();
  return state.orphans;
}

/**
 * True once the drain has begun. Stream entrypoints check this and refuse to
 * start a NEW stream while the node is shutting down, so a request that slips
 * past LB deregistration is rejected cleanly instead of being killed mid-flight.
 */
export function isDraining(): boolean {
  return loopState().draining;
}

/** Track the full loop, including preparation and credit settlement. */
export async function trackActiveLoop<Result>(
  loop: Pick<
    ActiveLoop,
    | "id"
    | "abort"
    | "creditHoldIds"
    | "pendingTools"
    | "threadId"
    | "userId"
    | "leadId"
  >,
  execute: (setPhase: (phase: ActiveLoopPhase) => void) => Promise<Result>,
): Promise<Result> {
  const startedAt = performance.now();
  const heartbeat = registerRunHeartbeat(loop.id);
  const entry: ActiveLoop = {
    ...loop,
    phase: "preparing",
    startedAt,
    heartbeat,
  };
  activeLoops.add(entry);
  // Propagate owner identity onto the enclosing run (if already registered) so
  // finalizing/settling drain lines keep thread/user traceability after the loop exits.
  for (const activeRun of activeRuns) {
    if (activeRun.id === loop.id) {
      activeRun.threadId ??= loop.threadId;
      activeRun.userId ??= loop.userId;
      activeRun.leadId ??= loop.leadId;
    }
  }
  try {
    return await withRunProgress(heartbeat.beat, () => {
      const progress = captureRunProgress();
      return execute((phase) => {
        entry.phase = phase;
        progress();
      });
    });
  } finally {
    activeLoops.delete(entry);
    heartbeat.release();
  }
}

/** Current count of in-flight loops (diagnostics / health). */
export function activeLoopCount(): number {
  return activeLoops.size;
}

/**
 * Whole AI runs (the loop PLUS its finalization: credits, streaming-state
 * clear, stream-finished emit, the next queued message). A StreamLoop
 * deregisters before finalization runs, and an interactive run is detached
 * from its HTTP request, so the loop registry alone lets a drain exit while a
 * turn is still settling.
 */
const activeRuns = loopState().runs;

/** Run detached or awaited AI work with identical accounting on every exit. */
export async function trackActiveRun(
  run: Pick<
    ActiveRun,
    | "id"
    | "kind"
    | "threadId"
    | "userId"
    | "leadId"
    | "signal"
    | "where"
    | "claimHeld"
    | "abortClaimLost"
  > & {
    /**
     * Called once if the run is given up on (aborted, still executing after
     * {@link ORPHAN_RUN_AFTER_ABORT_MS}). Release what the run holds outside
     * this registry (local cancel handle, heartbeat claim) and log it.
     */
    onOrphan?: (evidence: OrphanRunEvidence) => void;
    /** Tests only: {@link ORPHAN_RUN_AFTER_ABORT_MS} override. */
    orphanAfterAbortMs?: number;
  },
  execute: (
    setPhase: (phase: ActiveRunPhase) => void,
    /** Progress without a phase change (e.g. each compaction summary part). */
    reportProgress: () => void,
  ) => Promise<void>,
): Promise<void> {
  const { onOrphan, orphanAfterAbortMs, ...tracked } = run;
  const startedAt = performance.now();
  const heartbeat = registerRunHeartbeat(run.id);
  const entry: ActiveRun = {
    ...tracked,
    phase: "executing",
    startedAt,
    heartbeat,
  };
  activeRuns.add(entry);
  const work = new Promise<void>((resolve) => {
    resolve(
      withRunProgress(heartbeat.beat, () => {
        const progress = captureRunProgress();
        return execute((phase) => {
          entry.phase = phase;
          progress();
        }, progress);
      }),
    );
  });
  const { signal } = entry;
  if (!signal) {
    try {
      await work;
    } finally {
      activeRuns.delete(entry);
      heartbeat.release();
    }
    return;
  }

  let orphanTimer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: (() => void) | undefined;
  const orphaned = new Promise<"orphan">((resolve) => {
    const check = (): void => {
      if (entry.phase === "executing") {
        resolve("orphan");
      }
    };
    onAbort = (): void => {
      entry.abortedAt = performance.now();
      orphanTimer = setTimeout(
        check,
        orphanAfterAbortMs ?? ORPHAN_RUN_AFTER_ABORT_MS,
      );
      allowProcessExit(orphanTimer);
    };
    if (signal.aborted) {
      onAbort();
    } else {
      signal.addEventListener("abort", onAbort, { once: true });
    }
  });

  let outcome: "done" | "orphan";
  try {
    outcome = await Promise.race([work.then((): "done" => "done"), orphaned]);
  } finally {
    if (orphanTimer !== undefined) {
      clearTimeout(orphanTimer);
    }
    if (onAbort) {
      signal.removeEventListener("abort", onAbort);
    }
    activeRuns.delete(entry);
    heartbeat.release();
  }
  if (outcome === "done") {
    return;
  }

  const now = performance.now();
  const where = entry.where?.() ?? [];
  const orphan: OrphanRun = {
    id: entry.id,
    ...(entry.threadId ? { threadId: entry.threadId } : {}),
    kind: entry.kind,
    orphanedAt: now,
    abortedAt: entry.abortedAt ?? now,
    startedAt,
    where: [...where],
  };
  orphanRuns().add(orphan);
  // The abandoned execution may still settle later; it is no longer awaited.
  void work
    .catch(() => undefined)
    .finally(() => {
      orphanRuns().delete(orphan);
    });
  try {
    onOrphan?.({
      id: orphan.id,
      ...(orphan.threadId ? { threadId: orphan.threadId } : {}),
      kind: orphan.kind,
      ageMs: Math.round(now - startedAt),
      abortedForMs: Math.round(now - orphan.abortedAt),
      where: orphan.where,
    });
  } catch {
    // Releasing the run's handles is best-effort; the registry already let go.
  }
}

/**
 * Drain start: every run still executing that has lost its thread's DB claim
 * (a cancel reap, the stale-run reaper or a newer turn took the thread) is
 * told to stop. If it then never unwinds it becomes an orphan instead of
 * holding the deploy. Returns how many runs were told to stop.
 */
export async function stopRunsWithoutClaim(): Promise<number> {
  let stopped = 0;
  for (const entry of [...activeRuns]) {
    if (
      entry.phase !== "executing" ||
      !entry.claimHeld ||
      !entry.abortClaimLost ||
      entry.signal?.aborted
    ) {
      continue;
    }
    const held = await entry.claimHeld().catch(() => true);
    if (!held && activeRuns.has(entry) && entry.phase === "executing") {
      entry.abortClaimLost();
      stopped++;
    }
  }
  return stopped;
}

/** Current count of AI runs that have not settled yet. */
export function activeRunCount(): number {
  return activeRuns.size;
}

/** IDs and current phases of the work this process is waiting for. */
export function activeAiWork(): ActiveAiWork {
  const now = performance.now();
  return {
    loops: Array.from(
      activeLoops,
      ({
        id,
        threadId,
        userId,
        leadId,
        phase,
        startedAt,
        heartbeat,
        lastProgressAt,
        creditHoldIds,
        pendingTools,
      }) => {
        const holds = creditHoldIds?.();
        const tools = pendingTools?.(now);
        const toolProgress = tools?.flatMap(
          ({ label, phase: toolPhase, idleMs }) =>
            toolPhase !== undefined && idleMs !== undefined
              ? [{ label, phase: toolPhase, idleMs }]
              : [],
        );
        return {
          id,
          ...(threadId ? { threadId } : {}),
          ...(userId ? { userId } : {}),
          ...(leadId ? { leadId } : {}),
          phase,
          ageMs: Math.round(now - startedAt),
          idleMs:
            heartbeat?.idleMs(now) ??
            Math.round(now - (lastProgressAt ?? startedAt)),
          progressIdleMs:
            heartbeat?.progressIdleMs?.(now) ??
            Math.round(now - (lastProgressAt ?? startedAt)),
          ...(holds?.length ? { creditHoldIds: [...holds] } : {}),
          ...(tools?.length
            ? { pendingTools: tools.map(({ label }) => label) }
            : {}),
          ...(toolProgress?.length ? { toolProgress } : {}),
        };
      },
    ),
    runs: Array.from(
      activeRuns,
      ({
        id,
        threadId,
        userId,
        leadId,
        kind,
        phase,
        startedAt,
        heartbeat,
        lastProgressAt,
        abortedAt,
        where,
      }) => {
        const openPhases = where?.();
        return {
          id,
          ...(threadId ? { threadId } : {}),
          ...(userId ? { userId } : {}),
          ...(leadId ? { leadId } : {}),
          kind,
          phase,
          ageMs: Math.round(now - startedAt),
          idleMs:
            heartbeat?.idleMs(now) ??
            Math.round(now - (lastProgressAt ?? startedAt)),
          progressIdleMs:
            heartbeat?.progressIdleMs?.(now) ??
            Math.round(now - (lastProgressAt ?? startedAt)),
          ...(abortedAt === undefined
            ? {}
            : { abortedForMs: Math.round(now - abortedAt) }),
          ...(openPhases?.length ? { where: [...openPhases] } : {}),
        };
      },
    ),
    orphans: Array.from(
      orphanRuns(),
      ({ id, threadId, kind, startedAt, orphanedAt, where }) => ({
        id,
        ...(threadId ? { threadId } : {}),
        kind,
        ageMs: Math.round(now - startedAt),
        orphanedForMs: Math.round(now - orphanedAt),
        where,
      }),
    ),
  };
}

const POLL_MS = 250;

function nextPoll(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, POLL_MS);
  });
}

/**
 * Resolve once no AI run and no background tool call of this process is left,
 * also those that start while waiting. Without a time limit: an answer takes as
 * long as it takes. A command calls it before it exits, `giveUp` is the
 * person's Ctrl+C.
 */
export async function settleActiveRuns(giveUp: AbortSignal): Promise<void> {
  while (
    activeLoops.size + activeRuns.size + openBackgroundCallCount() > 0 &&
    !giveUp.aborted
  ) {
    await nextPoll();
  }
}

/** How long aborted stragglers get to persist partial content and settle. */
const ABORT_SETTLE_MS = 10_000;

/**
 * Begin draining: flip the flag so new streams are refused, then wait for every
 * in-flight loop and run (plus `extraBusy`, e.g. async tool tasks) to finish,
 * up to `timeoutMs`. On timeout, abort whatever is still running and give the
 * abort handlers up to {@link ABORT_SETTLE_MS} to save partial content, settle
 * credits and clear streaming state before resolving.
 *
 * Returns the busy count when the wait ended (0 = clean).
 * Idempotent: a second call just waits again on whatever remains.
 */
export async function drainActiveLoops(
  timeoutMs: number,
  onProgress?: (remaining: number) => void,
  extraBusy?: () => number,
): Promise<number> {
  loopState().draining = true;

  const busy = (): number =>
    activeLoops.size + activeRuns.size + (extraBusy?.() ?? 0);
  const deadline = Date.now() + Math.max(0, timeoutMs);
  let lastReport = 0;

  while (busy() > 0 && Date.now() < deadline) {
    if (Date.now() - lastReport >= 5000) {
      lastReport = Date.now();
      onProgress?.(busy());
    }
    await nextPoll();
  }

  const remaining = busy();
  if (remaining > 0) {
    // Timed out — abort the stragglers so the process can exit. Their abort
    // handlers persist partial content + settle credits (idempotent), same as
    // a user-initiated stop; wait for them so that work is not cut too.
    for (const loop of activeLoops) {
      try {
        loop.abort("shutdown-drain-timeout");
      } catch {
        // best-effort; we are exiting regardless
      }
    }
    const settleDeadline = Date.now() + ABORT_SETTLE_MS;
    while (
      activeLoops.size + activeRuns.size > 0 &&
      Date.now() < settleDeadline
    ) {
      await nextPoll();
    }
  }
  return remaining;
}

/**
 * Format a pending tool call for drain diagnostics. Unwraps `execute-tool` to
 * include the dispatched target (`execute-tool:<toolName>`) so operators can
 * immediately see which tool is holding the loop open during a deploy drain.
 */
export function formatPendingToolLabel(
  toolName: string,
  args: WidgetData,
): string {
  if (
    toolName === "execute-tool" &&
    args !== null &&
    typeof args === "object" &&
    !Array.isArray(args) &&
    !(args instanceof Date) &&
    Object.hasOwn(args, "toolName")
  ) {
    const target = args.toolName;
    if (typeof target === "string" && target.length > 0) {
      return `${toolName}:${target}`;
    }
  }
  return toolName;
}
