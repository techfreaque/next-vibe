import "server-only";

/**
 * Python sandbox process pool.
 *
 * Every run gets a fresh Node process running sandbox/runner.ts under the
 * Node permission model (no network, no child processes, no host writes,
 * reads limited to the Pyodide runtime and the verified wheels) with an
 * empty environment. One process is kept booted ("warm": interpreter and the
 * data stack already loaded) so a run starts in well under a second; after
 * its single run a process exits and a new warm one boots in the background.
 * While runs wait in line, one is booted per waiting run
 * (RUN_CODE_CAPACITY.standbyWhileQueued at most). A warm process exits after
 * WARM_IDLE_MS without work.
 *
 * Resource bounds per run (RUN_CODE_LIMITS): the pool samples the process's
 * CPU time and resident memory from /proc and kills it past the CPU or
 * memory limit; a wall clock covers code that only waits. These bound one
 * sandbox process, never an AI turn.
 */
import { type ChildProcess, execFile, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { constants, setPriority } from "node:os";
import { delimiter, join } from "node:path";
import { clearTimeout, setImmediate, setTimeout } from "node:timers";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { LineFrameBuffer } from "next-vibe/core/utils/line-frame-buffer";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { beginPhase } from "next-vibe/tasks/watchdog/phase-tracker";
import { z } from "zod";

import { RUN_CODE_CAPACITY, RUN_CODE_LIMITS } from "../constants";
import { ensureSandboxAssets, type SandboxAssets } from "./assets";

/**
 * The sandbox's whole environment: no secrets, proxies or paths from the
 * server. NODE_ENV is the one key Node's typed environment requires.
 */
const SANDBOX_ENV: NodeJS.ProcessEnv = { NODE_ENV: "production" };

const WARM_IDLE_MS = 10 * 60 * 1000;
const BOOT_DEADLINE_MS = 60_000;
const SAMPLE_INTERVAL_MS = 200;
/** Linux USER_HZ: /proc/<pid>/stat counts CPU time in these ticks. */
const CLOCK_TICKS_PER_SECOND = 100;
/** Protocol buffer cap: base64 output files plus streams and slack. */
const MAX_PROTOCOL_BYTES =
  Math.ceil(RUN_CODE_LIMITS.outputTotalBytes * 1.4) + 4 * 1024 * 1024;
/**
 * Chunk size for streaming files over stdio NDJSON (divisible by 3 so
 * concatenated base64 chunks never carry mid-stream padding). Keeps each
 * stringify/parse/write step under ~260 KiB so large inputs never stall
 * the renderer event loop (prod 33ENdeJQdlZWolrV 2026-12-21: 2,545 ms).
 */
const IPC_FILE_CHUNK_BYTES = 192 * 1024;

const readyMessageSchema = z.object({
  type: z.literal("ready"),
  bootMs: z.number(),
});

/** Progress line: the phase the run entered and the packages it loaded. */
const phaseMessageSchema = z.object({
  type: z.literal("phase"),
  phase: z.enum(["files", "packages", "code", "collect"]),
  packages: z.array(z.string()).max(200),
  cpuMs: z.number().nonnegative().optional(),
});

const printedMessageSchema = z.object({
  type: z.literal("printed"),
  tail: z.string().max(4000),
});

type SandboxRunPhase = z.infer<typeof phaseMessageSchema>["phase"];

/** Streamed output file chunk emitted before the final result frame. */
const outputFileChunkSchema = z.object({
  type: z.literal("output-file-chunk"),
  path: z.string(),
  data: z.string().max((IPC_FILE_CHUNK_BYTES / 3) * 4),
  size: z.number().int().min(0).max(RUN_CODE_LIMITS.outputFileBytes),
  created: z.boolean(),
  done: z.boolean(),
});

const resultMessageSchema = z.object({
  type: z.literal("result"),
  ok: z.boolean(),
  stdout: z.string(),
  stderr: z.string(),
  stdoutTruncated: z.boolean(),
  stderrTruncated: z.boolean(),
  error: z.string().nullable(),
  skipped: z.array(
    z.object({
      path: z.string(),
      size: z.number(),
      reason: z.enum(["too-large", "total-too-large", "too-many"]),
    }),
  ),
  discarded: z.array(z.string()),
  packages: z.array(z.string()),
  runMs: z.number(),
});

interface SandboxOutputFile {
  path: string;
  bytes: Buffer<ArrayBuffer>;
  created: boolean;
}

export type SandboxResultMessage = z.output<typeof resultMessageSchema> & {
  files: SandboxOutputFile[];
};

export interface SandboxInputFile {
  /** Absolute path inside the sandbox. */
  path: string;
  bytes: Uint8Array;
}

export interface SandboxRunRequest {
  code: string;
  cwd: string;
  files: SandboxInputFile[];
  writableRoots: readonly string[];
  /**
   * Epoch ms by which the run must have answered (queue wait included). Set
   * for a direct HTTP call: the app server closes a connection that waits
   * 255 s for response headers, the edge then answers the user 503 (prod
   * 2026-12-15: two run-code calls cut at 254 s). Absent: only the wall limit.
   */
  answerBy?: number;
  /**
   * Epoch ms the interpreter's wall clock reads for the whole run. Set only
   * for fixture runs: writers stamp the current time into their files (an
   * xlsx's docProps/core.xml created/modified), which changed the compressed
   * size run to run and with it the content-addressed embedding recording.
   */
  fixedClockMs?: number;
}

/** Why a run ended without a result from the interpreter. */
export type SandboxFailureKind =
  | "unavailable"
  | "cpu-limit"
  | "memory-limit"
  | "wall-limit"
  | "output-limit"
  | "crashed"
  /** The caller left (HTTP client closed, AI turn stopped). */
  | "cancelled";

type SandboxExecutionOutcome =
  | {
      ok: true;
      result: SandboxResultMessage;
      cpuSeconds: number;
      peakMemoryMb: number;
      wallMs: number;
      warmStart: boolean;
    }
  | {
      ok: false;
      kind: SandboxFailureKind;
      detail: string;
      cpuSeconds: number;
      peakMemoryMb: number;
      wallMs: number;
      /** Last phase the runner reported; null before the first one. */
      runnerPhase?: SandboxRunPhase | null;
      /** CPU checkpoints since dispatch, measured inside the runner. */
      cpuAtPhaseStartMs?: Partial<Record<SandboxRunPhase, number>>;
      /** Pyodide packages loaded before the stop (empty while loading). */
      loadedPackages?: string[];
      /** The end of what the program printed before the stop. */
      printedTail?: string;
    };

export type SandboxRunOutcome = SandboxExecutionOutcome & {
  timing: { assetsMs?: number; slotWaitMs?: number; bootMs?: number };
};

interface SandboxProcess {
  child: ChildProcess;
  ready: Promise<boolean>;
  readyAt: number | null;
  /** Newline-delimited protocol frames from stdout (O(N) chunked framing). */
  frames: LineFrameBuffer;
  stderrTail: string;
  exited: boolean;
  idleTimer: ReturnType<typeof setTimeout> | null;
}

interface PoolState {
  /** Booting or booted processes that have not run anything yet. */
  standby: SandboxProcess[];
  running: number;
  waiters: (() => void)[];
  nodeBinary: Promise<string | null> | undefined;
}

declare global {
  var __vibeRunCodeSandboxes: PoolState | undefined;
}

globalThis.__vibeRunCodeSandboxes ??= {
  standby: [],
  running: 0,
  waiters: [],
  nodeBinary: undefined,
};
const pool: PoolState = globalThis.__vibeRunCodeSandboxes;

/**
 * A real Node.js (not Bun's `node` shim) with the permission model. Prod
 * images keep Alpine's node in /usr/bin; Bun's fallback shim also answers
 * to `node` on PATH, so every candidate is probed.
 */
export function resolveNodeBinary(): Promise<string | null> {
  // A search that found nothing, say without memory for a probe, runs again.
  return (pool.nodeBinary ??= findNodeBinary().then((binary) => {
    if (binary === null) {
      pool.nodeBinary = undefined;
    }
    return binary;
  }));
}

async function findNodeBinary(): Promise<string | null> {
  const candidates = [
    "/usr/bin/node",
    "/usr/local/bin/node",
    ...(process.env.PATH ?? "")
      .split(delimiter)
      .filter(Boolean)
      .map((dir) => join(dir, "node")),
  ];
  for (const candidate of new Set(candidates)) {
    if (existsSync(candidate) && (await isSandboxNode(candidate))) {
      return candidate;
    }
  }
  return null;
}

/**
 * Asks the binary itself, off the serving loop: the synchronous probe held
 * every request of the node for its whole start (prod DEMDnNvSKtj3DE7q
 * 2026-12-26: 114 ms on the first run after a deploy). No time limit: on a
 * busy host a slow start read as "no Node.js here".
 */
function isSandboxNode(candidate: string): Promise<boolean> {
  return new Promise((resolve) => {
    execFile(
      candidate,
      [
        "-e",
        "process.stdout.write(typeof Bun + ':' + process.versions.node + ':' + process.allowedNodeEnvironmentFlags.has('--permission'))",
      ],
      { encoding: "utf8", env: SANDBOX_ENV },
      (error, stdout) => {
        const [runtime, version, permission] = stdout.split(":");
        const major = Number(version?.split(".")[0]);
        resolve(
          error === null &&
            runtime === "undefined" &&
            major >= 22 &&
            permission === "true",
        );
      },
    );
  });
}

/** CPU seconds (user + system) and resident MB of a process, from /proc. */
function sampleProcess(
  pid: number,
): { cpuSeconds: number; rssMb: number } | null {
  try {
    const stat = readFileSync(`/proc/${String(pid)}/stat`, "utf8");
    // Fields after the parenthesised command name; utime/stime are 14/15.
    const fields = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
    const ticks = Number(fields[11]) + Number(fields[12]);
    const status = readFileSync(`/proc/${String(pid)}/status`, "utf8");
    const rssKb = Number(/VmRSS:\s+(\d+)/.exec(status)?.[1] ?? 0);
    return {
      cpuSeconds: ticks / CLOCK_TICKS_PER_SECOND,
      rssMb: rssKb / 1024,
    };
  } catch {
    return null;
  }
}

function spawnSandbox(
  assets: SandboxAssets,
  nodeBinary: string,
  logger: EndpointLogger,
): SandboxProcess {
  const child = spawn(
    nodeBinary,
    [
      "--permission",
      `--allow-fs-read=${assets.pyodideDir}`,
      `--allow-fs-read=${assets.cacheDir}`,
      `--allow-fs-read=${assets.runnerPath}`,
      "--disallow-code-generation-from-strings",
      "--disable-warning=ExperimentalWarning",
      "--max-old-space-size=512",
      assets.runnerPath,
      assets.pyodideDir,
      assets.cacheDir,
    ],
    {
      // No secrets, no proxies, nothing from the server's environment.
      env: SANDBOX_ENV,
      stdio: ["pipe", "pipe", "pipe"],
      cwd: assets.cacheDir,
    },
  );
  if (child.pid !== undefined) {
    // A script computes for up to two minutes and must not slow down the pages
    // and answers of everyone else on a busy host. Its threads inherit this.
    try {
      setPriority(child.pid, constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (error) {
      logger.warn("[RunCode] Sandbox keeps the priority of the server", {
        error: parseError(error).message,
      });
    }
  }
  const sandbox: SandboxProcess = {
    child,
    ready: Promise.resolve(false),
    readyAt: null,
    frames: new LineFrameBuffer(),
    stderrTail: "",
    exited: false,
    idleTimer: null,
  };
  child.stderr?.setEncoding("utf8");
  child.stderr?.on("data", (chunk: string) => {
    sandbox.stderrTail = (sandbox.stderrTail + chunk).slice(-4000);
  });
  child.stdout?.setEncoding("utf8");
  sandbox.ready = new Promise<boolean>((resolve) => {
    let settled = false;
    const settle = (value: boolean): void => {
      if (!settled) {
        settled = true;
        clearTimeout(deadline);
        resolve(value);
      }
    };
    const deadline = setTimeout(() => {
      logger.error("[RunCode] Sandbox did not boot in time", {
        deadlineMs: BOOT_DEADLINE_MS,
        stderr: sandbox.stderrTail.slice(-1000),
      });
      child.kill("SIGKILL");
      settle(false);
    }, BOOT_DEADLINE_MS);
    const onData = (chunk: string): void => {
      sandbox.frames.push(chunk);
      if (settled) {
        return;
      }
      const line = sandbox.frames.shiftLine();
      if (line === undefined) {
        return;
      }
      const parsed = readyMessageSchema.safeParse(safeJson(line));
      if (parsed.success) {
        sandbox.readyAt = Date.now();
        settle(true);
      } else {
        logger.error("[RunCode] Sandbox sent an unexpected boot line", {
          line: line.slice(0, 200),
        });
        child.kill("SIGKILL");
        settle(false);
      }
    };
    child.stdout?.on("data", onData);
    child.once("exit", () => {
      sandbox.exited = true;
    });
    child.once("close", (code, signal) => {
      if (!settled) {
        logger.error("[RunCode] Sandbox exited while booting", {
          code,
          signal,
          stderr: sandbox.stderrTail.slice(-1000),
        });
      }
      settle(false);
    });
    child.on("error", (error) => {
      logger.error("[RunCode] Sandbox process failed to start", {
        error: parseError(error).message,
      });
      settle(false);
    });
  });
  return sandbox;
}

function safeJson(line: string): JsonValue {
  try {
    return parseJsonData(line);
  } catch {
    return null;
  }
}

function retire(sandbox: SandboxProcess): void {
  pool.standby = pool.standby.filter((entry) => entry !== sandbox);
  if (sandbox.idleTimer) {
    clearTimeout(sandbox.idleTimer);
  }
  if (!sandbox.exited) {
    sandbox.child.kill("SIGKILL");
  }
}

/**
 * Keep an interpreter booting for the next run, and more while several runs
 * wait. With a single standby every waiting run paid a full boot:
 * four calls of one answer took 2.3, 8.0, 13.1 and 17.8 s, each about 0.2 s
 * of Python after a 5 s boot (prod 2026-12-27 IXMP6GBHdmyhXxK6).
 */
function bootStandby(
  assets: SandboxAssets,
  nodeBinary: string,
  logger: EndpointLogger,
): void {
  pool.standby = pool.standby.filter((entry) => !entry.exited);
  const wanted = Math.max(
    1,
    Math.min(pool.waiters.length, RUN_CODE_CAPACITY.standbyWhileQueued),
  );
  while (pool.standby.length < wanted) {
    const sandbox = spawnSandbox(assets, nodeBinary, logger);
    sandbox.child.unref();
    sandbox.idleTimer = setTimeout(() => {
      retire(sandbox);
    }, WARM_IDLE_MS);
    allowProcessExit(sandbox.idleTimer);
    pool.standby.push(sandbox);
  }
}

function allowProcessExit(timer: number | NodeJS.Timeout): void {
  if (typeof timer !== "number") {
    timer.unref();
  }
}

/**
 * Take a run slot, or wait in line for one. `onQueued` hears the caller's
 * place in line once, when it has to wait. A queued AI run waits for the runs
 * ahead of it unless its caller leaves. A direct HTTP run also passes its
 * existing answer deadline here, so an expired request gives up its place.
 */
async function acquireSlot(
  onQueued: ((position: number) => void) | undefined,
  signal: AbortSignal | undefined,
): Promise<boolean> {
  if (signal?.aborted) {
    return false;
  }
  if (pool.running < RUN_CODE_CAPACITY.concurrentRuns) {
    pool.running++;
    return true;
  }
  let onAbort: (() => void) | undefined;
  const admitted = await new Promise<boolean>((resolve) => {
    const waiter = (): void => {
      resolve(true);
    };
    pool.waiters.push(waiter);
    onAbort = (): void => {
      const index = pool.waiters.indexOf(waiter);
      if (index !== -1) {
        pool.waiters.splice(index, 1);
        resolve(false);
      }
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    onQueued?.(pool.waiters.length);
  });
  if (onAbort) {
    signal?.removeEventListener("abort", onAbort);
  }
  return admitted;
}

function releaseSlot(): void {
  const next = pool.waiters.shift();
  if (next) {
    // Transfer the occupied slot before the waiter resumes. A new arrival
    // must not see the slot as free during that promise handoff.
    next();
  } else {
    pool.running--;
  }
}

/**
 * Run Python once in a fresh sandbox. Never rejects: every failure comes
 * back as an outcome the caller can report. `signal` is the caller's
 * lifetime: when it aborts, a queued run leaves the line and a running one
 * is killed at once, freeing its slot (kind "cancelled", with the CPU used).
 */
export async function runInSandbox(
  request: SandboxRunRequest,
  logger: EndpointLogger,
  onQueued?: (position: number) => void,
  signal?: AbortSignal,
): Promise<SandboxRunOutcome> {
  const started = Date.now();
  const timing: SandboxRunOutcome["timing"] = {};
  const unavailable = (detail: string): SandboxRunOutcome => ({
    ok: false,
    kind: "unavailable",
    detail,
    cpuSeconds: 0,
    peakMemoryMb: 0,
    wallMs: Date.now() - started,
    timing,
  });

  const nodeBinary = await resolveNodeBinary();
  if (!nodeBinary) {
    logger.error("[RunCode] No Node.js with the permission model found", {
      path: process.env.PATH ?? "",
    });
    return unavailable("node-missing");
  }
  const assetsStartedAt = performance.now();
  const prepared = await ensureSandboxAssets(logger);
  timing.assetsMs = Math.round(performance.now() - assetsStartedAt);
  if (!prepared.ok) {
    return unavailable(prepared.reason);
  }
  const { assets } = prepared;

  const cancelled = (): SandboxRunOutcome => ({
    ok: false,
    kind: "cancelled",
    detail: "caller left before the run started",
    cpuSeconds: 0,
    peakMemoryMb: 0,
    wallMs: Date.now() - started,
    timing,
  });
  const answerExpired = (): SandboxRunOutcome => ({
    ok: false,
    kind: "wall-limit",
    detail: "direct HTTP answer deadline expired before execution",
    cpuSeconds: 0,
    peakMemoryMb: 0,
    wallMs: Date.now() - started,
    timing,
  });
  const remainingAnswerMs =
    request.answerBy === undefined ? undefined : request.answerBy - Date.now();
  if (remainingAnswerMs !== undefined && remainingAnswerMs <= 0) {
    return signal?.aborted ? cancelled() : answerExpired();
  }
  const answerDeadline =
    remainingAnswerMs === undefined
      ? undefined
      : AbortSignal.timeout(remainingAnswerMs);
  const admissionSignal =
    signal && answerDeadline
      ? combineAbortSignals([signal, answerDeadline])
      : (signal ?? answerDeadline);
  const queueStartedAt = performance.now();
  const acquired = await acquireSlot((position) => {
    bootStandby(assets, nodeBinary, logger);
    onQueued?.(position);
  }, admissionSignal);
  timing.slotWaitMs = Math.round(performance.now() - queueStartedAt);
  if (!acquired) {
    return signal?.aborted ? cancelled() : answerExpired();
  }
  try {
    if (signal?.aborted) {
      return cancelled();
    }
    if (request.answerBy !== undefined && request.answerBy <= Date.now()) {
      return answerExpired();
    }
    const bootStartedAt = performance.now();
    let sandbox = pool.standby.shift();
    let warmStart = true;
    if (sandbox?.idleTimer) {
      clearTimeout(sandbox.idleTimer);
    }
    if (!sandbox || sandbox.exited) {
      sandbox = spawnSandbox(assets, nodeBinary, logger);
      warmStart = false;
    }
    if (pool.waiters.length > 0) {
      // This run may just have taken the interpreter meant for a waiting one.
      bootStandby(assets, nodeBinary, logger);
    }
    const booted = await sandbox.ready;
    if (!booted || sandbox.exited) {
      // A stale warm process (killed, crashed): one cold retry.
      sandbox = spawnSandbox(assets, nodeBinary, logger);
      warmStart = false;
      const retryBooted = await sandbox.ready;
      timing.bootMs = Math.round(performance.now() - bootStartedAt);
      if (!retryBooted) {
        return unavailable(sandbox.stderrTail.slice(-500) || "boot-failed");
      }
    }
    timing.bootMs ??= Math.round(performance.now() - bootStartedAt);
    // The next caller finds a booted interpreter.
    bootStandby(assets, nodeBinary, logger);
    if (signal?.aborted) {
      // Left while the interpreter booted: drop this process unused.
      sandbox.child.kill("SIGKILL");
      return cancelled();
    }
    if (request.answerBy !== undefined && request.answerBy <= Date.now()) {
      sandbox.child.kill("SIGKILL");
      return answerExpired();
    }
    const outcome = await executeOnce(
      sandbox,
      request,
      warmStart,
      logger,
      signal,
    );
    return { ...outcome, timing };
  } finally {
    releaseSlot();
  }
}

function executeOnce(
  sandbox: SandboxProcess,
  request: SandboxRunRequest,
  warmStart: boolean,
  logger: EndpointLogger,
  signal: AbortSignal | undefined,
): Promise<SandboxExecutionOutcome> {
  const { child } = sandbox;
  const pid = child.pid;
  const startedAt = Date.now();
  const baseline = pid ? sampleProcess(pid) : null;
  const baselineCpu = baseline?.cpuSeconds ?? 0;
  let cpuSeconds = 0;
  let peakMemoryMb = baseline?.rssMb ?? 0;
  let runnerPhase: SandboxRunPhase | null = null;
  const cpuAtPhaseStartMs: Partial<Record<SandboxRunPhase, number>> = {};
  let loadedPackages: string[] = [];
  let printedTail = "";

  return new Promise<SandboxExecutionOutcome>((resolve) => {
    let settled = false;
    let cancelPendingWrite: (() => void) | null = null;
    const finish = (outcome: SandboxExecutionOutcome): void => {
      if (settled) {
        return;
      }
      settled = true;
      cancelPendingWrite?.();
      cancelPendingWrite = null;
      clearInterval(sampler);
      clearTimeout(wallTimer);
      signal?.removeEventListener("abort", onAbort);
      if (!sandbox.exited) {
        child.kill("SIGKILL");
      }
      resolve(outcome);
    };
    const fail = (kind: SandboxFailureKind, detail: string): void => {
      finish({
        ok: false,
        kind,
        detail,
        cpuSeconds,
        peakMemoryMb: Math.round(peakMemoryMb),
        wallMs: Date.now() - startedAt,
        runnerPhase,
        cpuAtPhaseStartMs,
        loadedPackages,
        printedTail,
      });
    };

    const sampler = setInterval(() => {
      if (!pid) {
        return;
      }
      const sample = sampleProcess(pid);
      if (!sample) {
        return;
      }
      cpuSeconds = Math.max(0, sample.cpuSeconds - baselineCpu);
      peakMemoryMb = Math.max(peakMemoryMb, sample.rssMb);
      if (cpuSeconds > RUN_CODE_LIMITS.cpuSeconds) {
        fail("cpu-limit", `${String(RUN_CODE_LIMITS.cpuSeconds)} CPU seconds`);
      } else if (sample.rssMb > RUN_CODE_LIMITS.memoryMb) {
        fail("memory-limit", `${String(RUN_CODE_LIMITS.memoryMb)} MB`);
      }
    }, SAMPLE_INTERVAL_MS);
    const wallMs = Math.min(
      RUN_CODE_LIMITS.wallSeconds * 1000,
      request.answerBy === undefined
        ? Number.POSITIVE_INFINITY
        : Math.max(0, request.answerBy - Date.now()),
    );
    const wallTimer = setTimeout(() => {
      fail("wall-limit", `${String(Math.round(wallMs / 1000))} s`);
    }, wallMs);
    // The caller left: stop now, with the CPU measured so far, and free the
    // slot for the next run instead of holding it until a limit.
    const onAbort = (): void => {
      const last = pid ? sampleProcess(pid) : null;
      if (last) {
        cpuSeconds = Math.max(0, last.cpuSeconds - baselineCpu);
        peakMemoryMb = Math.max(peakMemoryMb, last.rssMb);
      }
      fail("cancelled", "caller left");
    };
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });

    const streamedFiles: SandboxOutputFile[] = [];
    let pendingOutput: (SandboxOutputFile & { offset: number }) | undefined;
    let totalOutputBytes = 0;
    let totalReceivedProtocolBytes = 0;

    const tryParse = (): void => {
      if (settled) {
        return;
      }
      for (
        let line = sandbox.frames.shiftLine();
        line !== undefined;
        line = sandbox.frames.shiftLine()
      ) {
        const lineBytes = Buffer.byteLength(line);
        totalReceivedProtocolBytes += lineBytes;
        if (totalReceivedProtocolBytes > MAX_PROTOCOL_BYTES) {
          fail("output-limit", `${String(MAX_PROTOCOL_BYTES)} bytes`);
          return;
        }
        const json = safeJson(line);
        // Phase lines come before the result: record them and read on.
        const phase = phaseMessageSchema.safeParse(json);
        if (phase.success) {
          runnerPhase = phase.data.phase;
          loadedPackages = phase.data.packages;
          if (baseline && phase.data.cpuMs !== undefined) {
            cpuAtPhaseStartMs[runnerPhase] = Math.max(
              0,
              Math.round(phase.data.cpuMs - baselineCpu * 1000),
            );
          }
          continue;
        }
        const printed = printedMessageSchema.safeParse(json);
        if (printed.success) {
          printedTail = printed.data.tail;
          continue;
        }
        // Decode into the final buffer as each bounded frame arrives.
        const fileChunk = outputFileChunkSchema.safeParse(json);
        if (fileChunk.success) {
          const { path, data, size, created, done } = fileChunk.data;
          if (!pendingOutput) {
            if (
              streamedFiles.length >= RUN_CODE_LIMITS.outputFiles ||
              totalOutputBytes + size > RUN_CODE_LIMITS.outputTotalBytes
            ) {
              fail("output-limit", "file output budget exceeded");
              return;
            }
            totalOutputBytes += size;
            pendingOutput = {
              path,
              bytes: Buffer.alloc(size),
              created,
              offset: 0,
            };
          }
          const file = pendingOutput;
          const remaining = file.bytes.length - file.offset;
          const chunkBytes = Math.min(IPC_FILE_CHUNK_BYTES, remaining);
          if (
            file.path !== path ||
            file.created !== created ||
            file.bytes.length !== size ||
            done !== remaining <= IPC_FILE_CHUNK_BYTES ||
            data.length !== Math.ceil(chunkBytes / 3) * 4 ||
            file.bytes.write(data, file.offset, chunkBytes, "base64") !==
              chunkBytes
          ) {
            fail("crashed", "inconsistent output file chunk");
            return;
          }
          file.offset += chunkBytes;
          if (done) {
            streamedFiles.push({ path, bytes: file.bytes, created });
            pendingOutput = undefined;
          }
          continue;
        }
        if (pendingOutput) {
          fail("crashed", "incomplete output file");
          return;
        }
        const parsed = resultMessageSchema.safeParse(json);
        if (!parsed.success) {
          logger.error("[RunCode] Sandbox result did not parse", {
            issues: parsed.error.issues.slice(0, 3).map((i) => i.message),
            bytes: line.length,
          });
          fail("crashed", "unreadable result");
          return;
        }
        const final = pid ? sampleProcess(pid) : null;
        if (final) {
          cpuSeconds = Math.max(0, final.cpuSeconds - baselineCpu);
          peakMemoryMb = Math.max(peakMemoryMb, final.rssMb);
        }
        finish({
          ok: true,
          result: { ...parsed.data, files: streamedFiles },
          cpuSeconds,
          peakMemoryMb: Math.round(peakMemoryMb),
          wallMs: Date.now() - startedAt,
          warmStart,
        });
        return;
      }
      if (
        totalReceivedProtocolBytes + sandbox.frames.bufferedBytes >
        MAX_PROTOCOL_BYTES
      ) {
        fail("output-limit", `${String(MAX_PROTOCOL_BYTES)} bytes`);
      }
    };

    let stdoutCharsSinceYield = 0;
    child.stdout?.on("data", (chunk: string) => {
      tryParse();
      stdoutCharsSinceYield += chunk.length;
      if (!settled && stdoutCharsSinceYield >= 1024 * 1024) {
        // A continuously readable pipe can otherwise keep framing and decoding
        // file output on the renderer while readiness requests are waiting.
        stdoutCharsSinceYield = 0;
        child.stdout?.pause();
        void yieldToEventLoop().then(() => child.stdout?.resume());
      }
    });
    // The child can exit before the final stdout and stderr chunks arrive.
    // Read the complete result or crash receipt once both pipes are closed.
    child.once("close", (code, exitSignal) => {
      if (!settled) {
        // A result line may still sit in the buffer.
        tryParse();
      }
      if (!settled) {
        const detail = sandbox.stderrTail.slice(-500);
        logger.warn("[RunCode] Sandbox exited without a result", {
          code,
          signal: exitSignal,
          stderr: detail,
        });
        fail("crashed", detail || `exit ${String(code ?? exitSignal)}`);
      }
    });

    const stdin = child.stdin;
    // Ignore write errors (e.g. EPIPE) when the child exits mid-stream; the
    // child close handler reports the crash receipt.
    stdin?.on("error", () => undefined);

    const writeLine = (line: string): Promise<boolean> =>
      writeSandboxLine(
        stdin,
        line,
        () => settled,
        (cancel) => {
          cancelPendingWrite = cancel;
        },
        () => cancelPendingWrite,
      );

    void (async (): Promise<void> => {
      for (const file of request.files) {
        for (
          let offset = 0;
          offset < file.bytes.byteLength || offset === 0;
          offset += IPC_FILE_CHUNK_BYTES
        ) {
          if (settled) {
            return;
          }
          const end = Math.min(
            offset + IPC_FILE_CHUNK_BYTES,
            file.bytes.byteLength,
          );
          const slice = file.bytes.subarray(offset, end);
          // Measure synchronous encoding separately from async pipe backpressure.
          const endEncoding = beginPhase("run-code:encode-input-file", 50);
          let line: string;
          try {
            const frame = {
              type: "input-file-chunk",
              path: file.path,
              data: Buffer.from(
                slice.buffer,
                slice.byteOffset,
                slice.byteLength,
              ).toString("base64"),
              done: end >= file.bytes.byteLength,
            };
            line = `${JSON.stringify(frame)}\n`;
          } finally {
            endEncoding();
          }
          const ok = await writeLine(line);
          if (!ok) {
            return;
          }
          // A writable pipe can settle immediately. Let timers and sockets
          // run before encoding the next chunk even without backpressure.
          await yieldToEventLoop();
          if (end >= file.bytes.byteLength) {
            break;
          }
        }
      }
      if (settled) {
        return;
      }
      const payload = {
        type: "run",
        code: request.code,
        cwd: request.cwd,
        files: [],
        writableRoots: request.writableRoots,
        maxStreamChars: RUN_CODE_LIMITS.streamChars,
        maxOutputFileBytes: RUN_CODE_LIMITS.outputFileBytes,
        maxOutputTotalBytes: RUN_CODE_LIMITS.outputTotalBytes,
        maxOutputFiles: RUN_CODE_LIMITS.outputFiles,
        ...(request.fixedClockMs !== undefined && {
          fixedClockMs: request.fixedClockMs,
        }),
      };
      await writeLine(`${JSON.stringify(payload)}\n`);
    })();
  });
}

function writeSandboxLine(
  stdin: ChildProcess["stdin"],
  line: string,
  isSettled: () => boolean,
  setCancel: (cancel: (() => void) | null) => void,
  getCancel: () => (() => void) | null,
): Promise<boolean> {
  if (isSettled() || !stdin || stdin.destroyed || stdin.writableEnded) {
    return Promise.resolve(false);
  }
  if (stdin.write(line)) {
    return new Promise<boolean>((resolve) => {
      const onCancel = (): void => {
        setCancel(null);
        resolve(false);
      };
      setCancel(onCancel);
      setImmediate(() => {
        if (getCancel() === onCancel) {
          setCancel(null);
          resolve(!isSettled());
        }
      });
    });
  }
  return new Promise<boolean>((resolve) => {
    const done = (ok: boolean): void => {
      stdin.off("drain", onDrain);
      stdin.off("close", onClose);
      stdin.off("error", onClose);
      if (getCancel() === onClose) {
        setCancel(null);
      }
      resolve(ok);
    };
    const onDrain = (): void => done(!isSettled());
    const onClose = (): void => done(false);
    setCancel(onClose);
    stdin.once("drain", onDrain);
    stdin.once("close", onClose);
    stdin.once("error", onClose);
  });
}

/** Stop the warm process (tests, shutdown). */
export function shutdownSandboxPool(): void {
  for (const sandbox of pool.standby) {
    retire(sandbox);
  }
}
