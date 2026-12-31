import "server-only";

/**
 * Node drain control for drain-based rolling deploys.
 *
 * A deploy takes ONE node out of rotation (Caddy sends new requests to the
 * peer, DNS drops the node), then waits until the work already running on it
 * has finished before the container is recreated. The deploy side lives in
 * `scripts/ha-node-drain.sh`; this module is the app side of that contract.
 *
 * The contract is a handful of files in {@link DRAIN_DIR} (relative to the app
 * cwd, i.e. `/app/.tmp/drain` in the container). Files, not HTTP: the deploy
 * script reaches them with `docker exec`, they need no auth surface, and they
 * vanish with the container, so a recreated node always starts undrained.
 *
 *   request          created by the deploy script: drain this node. Cron
 *                    pulses stop claiming new tasks; every process below
 *                    starts reporting its in-flight work.
 *   ws-close         created by the deploy script once the work is done: the
 *                    WebSocket hub closes every client socket with 1012
 *                    "Service Restart" so browsers reconnect (to the peer).
 *   status-<role>.json
 *                    written every second while `request` exists, one per
 *                    process: `next` (the Next.js child: AI loops) and
 *                    `server` (the vibe start process: WS hub, task runner).
 *                    It reports age, owner heartbeat and time since observed
 *                    progress for AI runs, tasks and HTTP work. The drain
 *                    policy can distinguish a quiet provider from owner loss.
 *
 *   overruled        written by drain-referee.ts with the content of a request
 *                    that must not stop this node: the peer drains too, or no
 *                    release waits that long. The node works as if undrained.
 *
 * Removing `request` (undrain without a recreate) stops the reporting and
 * deletes the status files.
 */
import {
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { activeAiWork } from "../../agent/ai-stream/repository/run-state/active-loops";
import { RunningTaskRegistry } from "../../tasks/watchdog/registry";
import { TEMP_DIR } from "../../working-paths";
import { bodyUploadCount } from "./body-uploads";
import {
  oldestInFlightRequest,
  stalestInFlightRequest,
} from "./in-flight-requests";

/** Drain control directory, relative to the process cwd. */
export const DRAIN_DIR = join(TEMP_DIR, "drain");

export const OVERRULED_FILE = "overruled";

/** Which process writes a status file. */
export type DrainRole = "next" | "server";

/**
 * In-flight work counters of one process. Keys starting with `ws` describe
 * open connections (informational); every other key is work the deploy waits
 * on until it reaches 0.
 */
export type DrainCounts = Record<string, number>;

/** Set by {@link markShuttingDown}: this process is going down (SIGTERM). */
let shuttingDown = false;
declare global {
  /** The shutdown handler and tool routes can be in separate renderer bundles. */
  var __vibeProcessEnding: boolean | undefined;
}
let wsDrainActive = false;

/** The local WS hub has started moving its clients to the serving peer. */
export function isWebSocketDrainActive(): boolean {
  return wsDrainActive;
}

/**
 * True while the deploy script has asked this node to drain, or while this
 * process shuts down. The cron pulse checks it before claiming a task.
 */
export function isDrainRequested(): boolean {
  return shuttingDown || drainRequestedIn(DRAIN_DIR);
}

/**
 * True while this process lets go of work that any process can go on with
 * (media jobs a provider accepted): the node drains or the process ends.
 */
export function isProcessLeaving(): boolean {
  return globalThis.__vibeProcessEnding === true || isDrainRequested();
}

/**
 * The renderer ends without a deploy drain, for example on a plain restart.
 * Apart from {@link markShuttingDown}: turns still finish in its drain window.
 */
export function markProcessEnding(): void {
  globalThis.__vibeProcessEnding = true;
}

/** The request in this control directory, unless it was overruled. */
export function drainRequestedIn(dir: string): boolean {
  const requestFile = join(dir, "request");
  if (!existsSync(requestFile)) {
    return false;
  }
  try {
    return (
      readFileSync(join(dir, OVERRULED_FILE), "utf-8") !==
      readFileSync(requestFile, "utf-8")
    );
  } catch {
    // Nothing overruled it, or it was lifted between the two reads.
    return existsSync(requestFile);
  }
}

/**
 * Mark THIS process as shutting down (SIGTERM path) so its cron pulse stops
 * claiming new work. In-process on purpose: local instances (Atlas, Hermes)
 * share one cwd, and a file would drain all of them.
 */
export function markShuttingDown(): void {
  shuttingDown = true;
}

function statusFile(dir: string, role: DrainRole): string {
  return join(dir, `status-${role}.json`);
}

function writeStatus(
  dir: string,
  role: DrainRole,
  counts: DrainCounts,
  wsClosed: boolean,
): void {
  const file = statusFile(dir, role);
  const tmp = `${file}.${String(process.pid)}.tmp`;
  writeFileSync(
    tmp,
    JSON.stringify({
      role,
      pid: process.pid,
      at: new Date().toISOString(),
      counts,
      ownerHeartbeat: true,
      wsClosed,
      activeAiWork: activeAiWork(),
      tasksDetail: RunningTaskRegistry.describeRunning(),
      oldestHttpRequest: role === "next" ? oldestInFlightRequest() : undefined,
      stalestHttpRequest:
        role === "next" ? stalestInFlightRequest() : undefined,
      stalestHttpProgress:
        role === "next" ? stalestInFlightRequest("work") : undefined,
    }),
  );
  // Atomic replace: the deploy script never reads a half-written file.
  renameSync(tmp, file);
}

/**
 * Report this process's in-flight work while the node is draining, and run
 * `onWsClose` once when the deploy asks for the WebSocket close. Polls every
 * `intervalMs` (an `existsSync` per tick when idle). Returns a stop function.
 */
export function startDrainWatcher(options: {
  role: DrainRole;
  counts: () => DrainCounts;
  /** Close every client WebSocket; returns how many were closed. */
  onWsClose?: () => number;
  /**
   * Runs once when a drain starts. A returned promise holds the status
   * writes until it settles, so the deploy never judges work the app is
   * still sorting out (the "next" role stops runs whose thread claim is gone).
   */
  onDrainStart?: () => void | Promise<void>;
  intervalMs?: number;
  /** Control directory (tests); defaults to {@link DRAIN_DIR}. */
  dir?: string;
}): () => void {
  const { role, counts, onWsClose, onDrainStart } = options;
  const dir = options.dir ?? DRAIN_DIR;
  const requestFile = join(dir, "request");
  const wsCloseFile = join(dir, "ws-close");
  let draining = false;
  let wsClosed = false;
  let startSettled = true;

  const tick = (): void => {
    try {
      if (!existsSync(requestFile)) {
        if (draining) {
          draining = false;
          wsClosed = false;
          if (role === "server") {
            wsDrainActive = false;
          }
          rmSync(statusFile(dir, role), { force: true });
        }
        return;
      }
      if (!draining) {
        draining = true;
        const started = onDrainStart?.();
        if (started) {
          startSettled = false;
          void started
            .catch(() => undefined)
            .finally(() => {
              startSettled = true;
            });
        }
      }
      if (!startSettled) {
        return;
      }
      if (onWsClose && !wsClosed && existsSync(wsCloseFile)) {
        if (role === "server") {
          wsDrainActive = true;
        }
        onWsClose();
        wsClosed = true;
      }
      // The proxy buffers uploads before the renderer sees them: the server
      // process reports them or a recreate cuts a request mid-upload.
      writeStatus(
        dir,
        role,
        role === "server"
          ? { ...counts(), bodyUploads: bodyUploadCount() }
          : counts(),
        wsClosed,
      );
    } catch {
      // A failed tick (disk full, racing rm) must never hurt the app; the
      // deploy script treats a stale status as "unknown" and keeps waiting.
    }
  };

  const timer = setInterval(tick, options.intervalMs ?? 1000);
  return (): void => {
    clearInterval(timer);
    if (role === "server") {
      wsDrainActive = false;
    }
  };
}
