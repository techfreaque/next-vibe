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
 * A short interval timer records every gap of at least
 * {@link RENDERER_STALL_RECORD_MS} with the HTTP work in flight when the loop
 * came back, so rows written during or after a stall can cite it, and a stall
 * of {@link RENDERER_STALL_ERROR_MS} or more once the renderer is listening is
 * its own error row.
 *
 * State lives on globalThis: instrumentation.ts and the middleware/route
 * bundles are separate module graphs in the Next server.
 */

const TICK_MS = 100;
export const RENDERER_STALL_RECORD_MS = 1000;
export const RENDERER_STALL_ERROR_MS = 2000;
const MAX_RECORDED_STALLS = 8;

export interface RendererStall {
  /** Wall clock (ms) of the last tick before the stall. */
  startedAt: number;
  /** Wall clock (ms) of the tick that ended it. */
  endedAt: number;
  stallMs: number;
  /** HTTP work in flight when the loop came back, oldest first. */
  inFlight: string;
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
  previousTickAt: number,
  now: number,
  inFlight: () => string,
): RendererStall | null {
  const stallMs = now - previousTickAt - TICK_MS;
  if (stallMs < RENDERER_STALL_RECORD_MS) {
    return null;
  }
  const stall: RendererStall = {
    startedAt: previousTickAt,
    endedAt: now,
    stallMs: Math.round(stallMs),
    inFlight: inFlight(),
  };
  const { stalls } = state();
  stalls.push(stall);
  if (stalls.length > MAX_RECORDED_STALLS) {
    stalls.shift();
  }
  return stall;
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
  onStall: (stall: RendererStall) => void,
): void {
  const current = state();
  if (current.timer !== null) {
    return;
  }
  let previousTickAt = Date.now();
  current.timer = setInterval(() => {
    const now = Date.now();
    const stall = recordRendererTick(previousTickAt, now, inFlight);
    previousTickAt = now;
    if (stall) {
      onStall(stall);
    }
  }, TICK_MS);
  allowProcessExit(current.timer);
}

function allowProcessExit(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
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
