/**
 * PGlite host liveness, preference and hand-off.
 *
 * One process hosts the PGlite WASM engine behind the loopback wire proxy
 * (see client.ts). PGlite runs every statement as SYNCHRONOUS WASM on the
 * host's event loop: while a statement runs, the host accepts no connection,
 * runs no timer and handles no signal handler (SIGTERM included). A host that
 * runs a multi-minute statement therefore looks dead to every client.
 * 2026-12-07: a 3-day-old `vibe mcp` won the port, ran heavy lead-stats CTEs
 * (2-7 s each, then one that never returned) and froze every CLI DB call with
 * a growing accept backlog and an ignored SIGTERM.
 *
 * So the host:
 *   - writes a heartbeat file every second from its event loop; a heartbeat
 *     that stops while the pid lives means the loop is blocked (stalled);
 *   - marks whether it is a preferred host (a dev server). Short-lived CLI
 *     and MCP processes may host only until a dev server needs the engine;
 *   - steps down on SIGUSR2: stops accepting, waits for in-flight batches
 *     and open transactions, checkpoints, closes PGlite, frees the port.
 *
 * A preferred host that finds a non-preferred host asks it to step down
 * (healthy) or stops it (stalled), then claims the port. Clients only
 * diagnose; they never stop a host.
 */

import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { z } from "zod";

import { PREFERRED_DB_HOST_ENV } from "../core/utils/process-shutdown";

/** Env flag a dev server sets before its workers start: preferred PGlite host. */
export const PGLITE_PREFERRED_HOST_ENV = PREFERRED_DB_HOST_ENV;

/** The host writes its heartbeat this often. */
export const PGLITE_HEARTBEAT_INTERVAL_MS = 1000;

/**
 * A heartbeat older than this, from a live pid, means the host's event loop
 * is blocked. Well above the slow batches seen in practice (2-7 s).
 */
export const PGLITE_HOST_STALL_MS = 30_000;

/** Signal that asks a host to close PGlite and release the port. */
export const PGLITE_STEP_DOWN_SIGNAL = "SIGUSR2";

const HEARTBEAT_FILE = "pglite-host.json";

/** From a database's port to the one it had before the move (pglite-port.ts). */
export const TO_OLD_PORT = 20_000;

export interface PgliteHostHeartbeat {
  pid: number;
  port: number;
  preferred: boolean;
  /** Process start of the host (ms), so a recycled pid is never trusted. */
  startedAt: number;
  heartbeatAt: number;
}

/** Start data of the dev server's worker-thread host (pglite-host-worker.ts). */
export const pgliteWorkerDataSchema = z.object({
  port: z.number().int().positive(),
  resolvedUrl: z.string(),
  stateDir: z.string(),
  olderStateDir: z.string(),
  selfHeal: z.boolean(),
});

export type PgliteWorkerData = z.infer<typeof pgliteWorkerDataSchema>;

/** Main thread → worker host. */
export const pgliteWorkerCommandSchema = z.object({
  type: z.literal("stop"),
  reason: z.string(),
});

export type PgliteWorkerCommand = z.infer<typeof pgliteWorkerCommandSchema>;

/** Worker host → main thread. `client`: a live host already owns the port. */
export const pgliteWorkerEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ready"), tookOver: z.boolean() }),
  z.object({ type: z.literal("client") }),
  z.object({
    type: z.literal("failed"),
    message: z.string(),
    stack: z.string().optional(),
  }),
  z.object({ type: z.literal("stopped"), elapsedMs: z.number() }),
]);

export type PgliteWorkerEvent = z.infer<typeof pgliteWorkerEventSchema>;

export type PgliteHostDiagnosis =
  | { state: "none" }
  | { state: "unknown"; reason: string }
  | { state: "healthy"; host: PgliteHostHeartbeat; staleMs: number }
  | { state: "stalled"; host: PgliteHostHeartbeat; staleMs: number };

export function isPreferredPgliteHost(
  env: Readonly<Record<string, string | undefined>> = process.env,
): boolean {
  return env[PGLITE_PREFERRED_HOST_ENV] === "1";
}

export function heartbeatPath(stateDir: string): string {
  return join(stateDir, HEARTBEAT_FILE);
}

const heartbeatSchema = z.object({
  pid: z.number().int().positive(),
  port: z.number().int().nonnegative(),
  preferred: z.boolean(),
  startedAt: z.number(),
  heartbeatAt: z.number(),
});

export function readHostHeartbeat(
  stateDir: string,
): PgliteHostHeartbeat | undefined {
  try {
    const parsed = heartbeatSchema.safeParse(
      JSON.parse(readFileSync(heartbeatPath(stateDir), "utf-8")),
    );
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

function writeHeartbeat(stateDir: string, beat: PgliteHostHeartbeat): void {
  mkdirSync(stateDir, { recursive: true });
  const target = heartbeatPath(stateDir);
  const tmp = `${target}.${String(process.pid)}.tmp`;
  writeFileSync(tmp, JSON.stringify(beat), "utf-8");
  renameSync(tmp, target);
}

/** Remove the heartbeat, only if this process wrote it. */
export function clearHostHeartbeat(stateDir: string, pid = process.pid): void {
  if (readHostHeartbeat(stateDir)?.pid !== pid) {
    return;
  }
  try {
    unlinkSync(heartbeatPath(stateDir));
  } catch {
    /* already gone */
  }
}

/**
 * Start writing this process's heartbeat. The interval is unref'd so it never
 * keeps a CLI alive. Returns the stop function (also clears the file).
 */
export function startHostHeartbeat(
  stateDir: string,
  port: number,
  preferred: boolean,
  now: () => number = Date.now,
): () => void {
  const startedAt = now();
  const beat = (): void => {
    try {
      writeHeartbeat(stateDir, {
        pid: process.pid,
        port,
        preferred,
        startedAt,
        heartbeatAt: now(),
      });
    } catch (error) {
      process.stderr.write(
        `[pglite] Could not write the host heartbeat in ${stateDir}: ${error instanceof Error ? error.message : String(error)}\n`,
      );
    }
  };
  beat();
  const timer = setInterval(beat, PGLITE_HEARTBEAT_INTERVAL_MS);
  allowProcessExit(timer);
  const stop = (): void => {
    clearInterval(timer);
    clearHostHeartbeat(stateDir);
    process.removeListener("exit", stop);
  };
  // A CLI host that simply exits leaves no heartbeat behind.
  process.once("exit", stop);
  return stop;
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Wall-clock start of a process (ms) from /proc, or undefined. */
function procStartMs(pid: number): number | undefined {
  try {
    const stat = readFileSync(`/proc/${String(pid)}/stat`, "utf-8");
    const startTicks = Number(
      stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19],
    );
    const bootSeconds = Number(
      readFileSync("/proc/stat", "utf-8")
        .split("\n")
        .find((line) => line.startsWith("btime "))
        ?.slice(6),
    );
    return Number.isFinite(startTicks) && Number.isFinite(bootSeconds)
      ? bootSeconds * 1000 + startTicks * 10
      : undefined;
  } catch {
    return undefined;
  }
}

/** Does the process that wrote the heartbeat still run? A recycled pid does not count. */
function isHostRunning(host: PgliteHostHeartbeat): boolean {
  if (!isAlive(host.pid)) {
    return false;
  }
  const started = procStartMs(host.pid);
  return started === undefined || started <= host.startedAt + 1000;
}

/**
 * The host that runs now. Processes with code from before the state folder
 * moved write to the older one, and a host that died leaves its file behind:
 * so every folder is asked, and a dead entry never hides a living host.
 */
export function findRunningHost(
  stateDirs: readonly string[],
): PgliteHostHeartbeat | undefined {
  return stateDirs
    .map((dir) => readHostHeartbeat(dir))
    .find((host) => host !== undefined && isHostRunning(host));
}

/**
 * Only the process that wrote the heartbeat, in this checkout, is ever
 * signalled (Linux: same cwd, and started before it wrote the heartbeat, so
 * a recycled pid never matches).
 */
function isHeartbeatOwner(host: PgliteHostHeartbeat): boolean {
  if (process.platform !== "linux") {
    return true;
  }
  try {
    if (readlinkSync(`/proc/${String(host.pid)}/cwd`) !== process.cwd()) {
      return false;
    }
  } catch {
    return false;
  }
  const started = procStartMs(host.pid);
  return started !== undefined && started <= host.startedAt + 1000;
}

/** What the heartbeats say about the current host of the database at `port`. */
export function diagnosePgliteHost(
  stateDir: string,
  port: number,
  now = Date.now(),
  olderStateDir?: string,
): PgliteHostDiagnosis {
  const current = diagnoseStateDir(stateDir, port, now);
  if (
    olderStateDir === undefined ||
    current.state === "healthy" ||
    current.state === "stalled"
  ) {
    return current;
  }
  const older = diagnoseStateDir(olderStateDir, port, now);
  return older.state === "none" ? current : older;
}

function diagnoseStateDir(
  stateDir: string,
  port: number,
  now: number,
): PgliteHostDiagnosis {
  if (!existsSync(heartbeatPath(stateDir))) {
    return { state: "none" };
  }
  const host = readHostHeartbeat(stateDir);
  if (!host) {
    return { state: "unknown", reason: "unreadable heartbeat" };
  }
  if (host.port !== port && Math.abs(host.port - port) !== TO_OLD_PORT) {
    return { state: "unknown", reason: "heartbeat names another port" };
  }
  if (host.pid === process.pid) {
    return { state: "healthy", host, staleMs: 0 };
  }
  if (!isHostRunning(host)) {
    return { state: "none" };
  }
  const staleMs = Math.max(0, now - host.heartbeatAt);
  return staleMs >= PGLITE_HOST_STALL_MS
    ? { state: "stalled", host, staleMs }
    : { state: "healthy", host, staleMs };
}

/** Plain-data summary of a diagnosis for log metadata. */
export function describePgliteHost(
  diagnosis: PgliteHostDiagnosis,
): Record<string, string | number | boolean> {
  if (diagnosis.state === "none" || diagnosis.state === "unknown") {
    return {
      hostState: diagnosis.state,
      ...(diagnosis.state === "unknown" ? { reason: diagnosis.reason } : {}),
    };
  }
  return {
    hostState: diagnosis.state,
    hostPid: diagnosis.host.pid,
    hostPreferred: diagnosis.host.preferred,
    heartbeatAgeMs: diagnosis.staleMs,
  };
}

export type HandOffResult =
  | { action: "none"; diagnosis: PgliteHostDiagnosis }
  | { action: "requested-step-down"; pid: number }
  | { action: "stopped-stalled-host"; pid: number; staleMs: number };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function waitForExit(pid: number, ms: number): Promise<boolean> {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (!isAlive(pid)) {
      return true;
    }
    // eslint-disable-next-line no-await-in-loop -- polling one pid
    await sleep(100);
  }
  return !isAlive(pid);
}

/**
 * Called by a preferred host that lost the port election. A healthy
 * non-preferred host is asked to step down; a stalled one (its loop is
 * blocked, so it cannot) is stopped: SIGTERM, then SIGKILL if the blocked
 * loop cannot even run the SIGTERM handler. Postgres replays its WAL on the
 * next open, the same recovery as a crash. Preferred hosts are never touched.
 */
export async function reclaimFromNonPreferredHost(
  stateDir: string,
  port: number,
  termGraceMs = 5000,
  olderStateDir?: string,
): Promise<HandOffResult> {
  const diagnosis = diagnosePgliteHost(
    stateDir,
    port,
    Date.now(),
    olderStateDir,
  );
  if (
    (diagnosis.state !== "healthy" && diagnosis.state !== "stalled") ||
    diagnosis.host.preferred ||
    diagnosis.host.pid === process.pid ||
    !isHeartbeatOwner(diagnosis.host)
  ) {
    return { action: "none", diagnosis };
  }
  const { pid } = diagnosis.host;
  if (diagnosis.state === "healthy") {
    try {
      process.kill(pid, PGLITE_STEP_DOWN_SIGNAL);
    } catch {
      return { action: "none", diagnosis };
    }
    return { action: "requested-step-down", pid };
  }
  try {
    process.kill(pid, "SIGTERM");
  } catch {
    /* already gone */
  }
  if (!(await waitForExit(pid, termGraceMs))) {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      /* already gone */
    }
    await waitForExit(pid, termGraceMs);
  }
  clearHostHeartbeat(stateDir, pid);
  if (olderStateDir !== undefined) {
    clearHostHeartbeat(olderStateDir, pid);
  }
  return { action: "stopped-stalled-host", pid, staleMs: diagnosis.staleMs };
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setInterval overload the active
 * lib picked).
 */
export function allowProcessExit(
  handle: number | { unref?: () => void },
): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
