/**
 * Dev server HMR & restart stability helpers for TanStack Start (Vite + Nitro).
 *
 * Addresses three evidenced 2026-12-06 Atlas dev failure modes:
 * 1. `.env` in-process restart hanging forever inside `server.close()` after
 *    unbinding the internal Vite port (leaving port 3100 ECONNREFUSED for hours).
 * 2. Bursty multi-file agent edits & redundant Nitro `full-reload` messages
 *    flooding the Nitro dev worker with back-to-back reloads.
 * 3. `ViteEnvRunner.waitForEntry()` looping across newly queued reloads while
 *    in-flight HTTP requests starve past the proxy's 30s 504 budget.
 */

import type { EventEmitter } from "node:events";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { parseError } from "../../../core/utils/parse-error";
import {
  DEV_PULSE_BARRIER,
  DEV_PULSE_DRAIN_HEADER,
  DEV_PULSE_PATH,
  DEV_PULSE_TOKEN_ENV,
  DEV_PULSE_TOKEN_HEADER,
} from "../../../tasks/pulse/dev-dispatch";

export interface SsrEvictUpdate {
  scoped: boolean;
  triggeredByFiles: string[];
  displayFile: string;
}

export interface SsrEvictBatch {
  scoped: boolean;
  triggeredByFiles: string[];
  displayFiles: string[];
}

export type NitroReloadPayload =
  | { type: "full-reload"; triggeredBy?: string }
  | {
      type: "custom";
      event: "nitro:batch-reload";
      data: { files: string[] };
    };

/**
 * Build a single Vite HotChannel payload for a coalesced SSR eviction batch:
 * - unscoped -> `{ type: "full-reload" }`
 * - single file -> `{ type: "full-reload", triggeredBy }`
 * - multiple distinct files -> ONE `{ type: "custom", event: "nitro:batch-reload", data: { files } }`
 *   so Nitro's dev worker invalidates all changed files in one atomic reload
 *   instead of risking back-to-back reloads across separate IPC packets.
 */
export function buildNitroReloadPayload(
  batch: SsrEvictBatch,
): NitroReloadPayload {
  if (!batch.scoped || batch.triggeredByFiles.length === 0) {
    return { type: "full-reload" };
  }
  if (batch.triggeredByFiles.length === 1) {
    return { type: "full-reload", triggeredBy: batch.triggeredByFiles[0] };
  }
  return {
    type: "custom",
    event: "nitro:batch-reload",
    data: { files: batch.triggeredByFiles },
  };
}

export interface CoalescedSsrEvictor {
  schedule: (envName: string, update: SsrEvictUpdate) => void;
  flush: (envName?: string) => void;
  dispose: () => void;
}

interface PendingEnvBatch {
  scoped: boolean;
  triggeredByFiles: Set<string>;
  displayFiles: Set<string>;
  debounceTimer?: ReturnType<typeof setTimeout>;
  maxWaitTimer?: ReturnType<typeof setTimeout>;
}

const DEFAULT_DEBOUNCE_MS = 120;
const DEFAULT_MAX_WAIT_MS = 400;

/**
 * Coalesce bursty SSR HMR invalidations per environment into a single reload
 * batch so multi-file saves (e.g. 10 locale files or `vibe gen` meta writes)
 * trigger one Nitro worker reload instead of serializing back-to-back reloads.
 */
export function createCoalescedSsrEvictor(options: {
  debounceMs?: number;
  maxWaitMs?: number;
  onFlush: (envName: string, batch: SsrEvictBatch) => void;
}): CoalescedSsrEvictor {
  const debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
  const maxWaitMs = options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS;
  const pending = new Map<string, PendingEnvBatch>();

  const flushEnv = (envName: string): void => {
    const entry = pending.get(envName);
    if (!entry) {
      return;
    }
    if (entry.debounceTimer !== undefined) {
      clearTimeout(entry.debounceTimer);
    }
    if (entry.maxWaitTimer !== undefined) {
      clearTimeout(entry.maxWaitTimer);
    }
    pending.delete(envName);
    options.onFlush(envName, {
      scoped: entry.scoped,
      triggeredByFiles: entry.scoped ? [...entry.triggeredByFiles] : [],
      displayFiles: [...entry.displayFiles],
    });
  };

  return {
    schedule(envName: string, update: SsrEvictUpdate): void {
      let entry = pending.get(envName);
      if (!entry) {
        entry = {
          scoped: true,
          triggeredByFiles: new Set<string>(),
          displayFiles: new Set<string>(),
        };
        pending.set(envName, entry);
      }

      if (!update.scoped) {
        entry.scoped = false;
        entry.triggeredByFiles.clear();
      } else if (entry.scoped) {
        for (const file of update.triggeredByFiles) {
          entry.triggeredByFiles.add(file);
        }
      }
      entry.displayFiles.add(update.displayFile);

      if (entry.debounceTimer !== undefined) {
        clearTimeout(entry.debounceTimer);
      }
      entry.debounceTimer = setTimeout(() => {
        flushEnv(envName);
      }, debounceMs);

      if (entry.maxWaitTimer === undefined) {
        entry.maxWaitTimer = setTimeout(() => {
          flushEnv(envName);
        }, maxWaitMs);
      }
    },

    flush(envName?: string): void {
      if (envName !== undefined) {
        flushEnv(envName);
        return;
      }
      for (const name of pending.keys()) {
        flushEnv(name);
      }
    },

    dispose(): void {
      for (const entry of pending.values()) {
        if (entry.debounceTimer !== undefined) {
          clearTimeout(entry.debounceTimer);
        }
        if (entry.maxWaitTimer !== undefined) {
          clearTimeout(entry.maxWaitTimer);
        }
      }
      pending.clear();
    },
  };
}

/**
 * Nitro's own `hotUpdate` hook runs before `order: "post"` plugins. When an
 * edit only hits server-only modules, Nitro immediately sends a scoped
 * `full-reload` and returns `[]` (`sharedModules`). Skipping the redundant
 * post-hook send avoids doubling reload IPC traffic per server-only edit.
 */
export function shouldSkipRedundantNitroReload(params: {
  isRunnable: boolean;
  type: "create" | "update" | "delete";
  hookModulesCount: number;
  hasDirectFileModules: boolean;
  scoped: boolean;
}): boolean {
  return (
    !params.isRunnable &&
    params.type === "update" &&
    params.hookModulesCount === 0 &&
    params.hasDirectFileModules &&
    params.scoped
  );
}

/** More changed sources than this at once are generated or merged, not edited. */
const FILE_BATCH_LIMIT = 50;
const FILE_BATCH_QUIET_MS = 50;
const FILE_BATCH_MAX_WAIT_MS = 1000;

/**
 * Vite updates every changed file on its own, with a reload message to all tabs
 * and to the SSR worker for each. A `vibe gen` after a merge changes hundreds,
 * and the reloads they set off kept the dev server from answering. Such a
 * group goes to `onBatch` once; everything smaller still takes Vite's way.
 *
 * Call it before other plugins add their own `change` listeners.
 */
export function batchWatcherChanges(options: {
  watcher: EventEmitter;
  isSource: (file: string) => boolean;
  onBatch: (files: string[]) => Promise<void>;
  onError: (error: Error) => void;
}): void {
  const { watcher } = options;
  const viteListeners = watcher.listeners("change");
  watcher.removeAllListeners("change");

  const pending = new Set<string>();
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  let firstAt = 0;
  let previous = Promise.resolve();

  const flush = async (): Promise<void> => {
    const files = [...pending];
    pending.clear();
    const sources = files.filter(options.isSource);
    const batched = sources.length > FILE_BATCH_LIMIT ? new Set(sources) : null;
    for (const file of files) {
      if (!batched?.has(file)) {
        for (const listener of viteListeners) {
          Reflect.apply(listener, watcher, [file]);
        }
      }
    }
    if (batched) {
      await options.onBatch([...batched]);
    }
  };

  watcher.on("change", (file) => {
    if (pending.size === 0) {
      firstAt = Date.now();
    }
    pending.add(file);
    clearTimeout(quietTimer);
    quietTimer = setTimeout(
      () => {
        previous = previous
          .then(flush)
          .catch((error) => options.onError(parseError(error)));
      },
      Math.min(
        FILE_BATCH_QUIET_MS,
        Math.max(0, firstAt + FILE_BATCH_MAX_WAIT_MS - Date.now()),
      ),
    );
  });
}

export type BoundedRestartStartResult =
  | { success: true; reportReady: () => void }
  | { success: false; message: string };

export type BoundedRestartResult =
  | { status: "restarted"; reportReady: () => void }
  | { status: "aborted" }
  | { status: "failed"; message: string };

const DEFAULT_GRACE_DELAY_MS = 1000;
const DEFAULT_CLOSE_TIMEOUT_MS = 5000;
const DEFAULT_BIND_RETRY_ATTEMPTS = 5;
const DEFAULT_BIND_RETRY_DELAY_MS = 250;

function sleep(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isTransientPortInUseError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("eaddrinuse") || lower.includes("address already in use")
  );
}

/**
 * Run an in-process `.env` restart with a hard deadline on closing the
 * previous Vite/Nitro server and brief retries on transient `EADDRINUSE`,
 * preventing a hung Nitro worker close from stranding the internal port.
 */
export async function runBoundedRestart(options: {
  graceDelayMs?: number;
  closeTimeoutMs?: number;
  bindRetryAttempts?: number;
  bindRetryDelayMs?: number;
  isAborted: () => boolean;
  closePrevious: () => Promise<void>;
  onCloseTimeout?: (timeoutMs: number) => void;
  onCloseError?: (error: Error) => void;
  prepareReplacement: () => void;
  startReplacement: () => Promise<BoundedRestartStartResult>;
}): Promise<BoundedRestartResult> {
  const graceDelayMs = options.graceDelayMs ?? DEFAULT_GRACE_DELAY_MS;
  const closeTimeoutMs = options.closeTimeoutMs ?? DEFAULT_CLOSE_TIMEOUT_MS;
  const bindRetryAttempts =
    options.bindRetryAttempts ?? DEFAULT_BIND_RETRY_ATTEMPTS;
  const bindRetryDelayMs =
    options.bindRetryDelayMs ?? DEFAULT_BIND_RETRY_DELAY_MS;

  if (graceDelayMs > 0) {
    await sleep(graceDelayMs);
  }
  if (options.isAborted()) {
    return { status: "aborted" };
  }

  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let closeTimedOut = false;
  const closeTask = options.closePrevious().catch((error) => {
    options.onCloseError?.(parseError(error));
  });
  const timeoutTask = new Promise<void>((resolve) => {
    closeTimer = setTimeout(() => {
      closeTimedOut = true;
      resolve();
    }, closeTimeoutMs);
  });
  await Promise.race([closeTask, timeoutTask]);
  if (closeTimer !== undefined) {
    clearTimeout(closeTimer);
  }
  if (closeTimedOut) {
    options.onCloseTimeout?.(closeTimeoutMs);
  }

  options.prepareReplacement();

  let lastMessage = "TanStack dev server failed to restart";
  for (let attempt = 1; attempt <= bindRetryAttempts; attempt++) {
    const started = await options.startReplacement();
    if (started.success) {
      return { status: "restarted", reportReady: started.reportReady };
    }
    lastMessage = started.message;
    if (
      attempt < bindRetryAttempts &&
      isTransientPortInUseError(started.message)
    ) {
      await sleep(bindRetryDelayMs);
      continue;
    }
    break;
  }

  return { status: "failed", message: lastMessage };
}

// Keep scheduler admission stricter than browser SSR's last-good-entry fallback.
function patchDevPulseWorker(source: string): string {
  return source
    .replace(
      "    const entry = await this.waitForEntry();",
      `    const privatePulse = typeof process !== "undefined" &&
      new URL(req.url).pathname === ${JSON.stringify(DEV_PULSE_PATH)} &&
      process.env[${JSON.stringify(DEV_PULSE_TOKEN_ENV)}] &&
      req.headers.get(${JSON.stringify(DEV_PULSE_TOKEN_HEADER)}) === process.env[${JSON.stringify(DEV_PULSE_TOKEN_ENV)}];
    const drain = privatePulse && req.headers.get(${JSON.stringify(DEV_PULSE_DRAIN_HEADER)}) === "1";
    const entry = (drain && this.entry) || await this.waitForEntry(Boolean(privatePulse));`,
    )
    .replace(
      "  async waitForEntry() {",
      "  async waitForEntry(strict = false) {",
    )
    .replace(
      "      if (await withTimeout(reloadPromise, deadline - Date.now())) {",
      `      if (await withTimeout(reloadPromise, deadline - Date.now())) {
        if (strict) {
          throw httpError(503, "The scheduler worker has not accepted its reload");
        }`,
    )
    .replace(
      "      if (this.entry && !this.entryError) {",
      `      if (this.entry && !this.entryError) {
        if (strict && reloadPromise !== this.reloadPromise) {
          continue;
        }`,
    )
    .replace(
      '      if (message.event === "nitro:invalidate") {',
      `      if (message.event === ${JSON.stringify(DEV_PULSE_BARRIER)}) {
        const { id } = message.data;
        const reply = (pid) => sendMessage?.({
          type: "custom", event: ${JSON.stringify(DEV_PULSE_BARRIER)}, data: { id, pid },
        });
        const env = envs.nitro;
        if (env) {
          void env.waitForEntry(true).then(() => reply(process.pid), () => reply(null));
        } else {
          reply(null);
        }
        return;
      }
      if (message.event === "nitro:invalidate") {`,
    )
    .replace(
      "// Trap unhandled errors to avoid worker crash",
      `// The CLI owns Ctrl+C; the Bun child stops when its parent closes it.
if (typeof process !== "undefined" && process.env?.[${JSON.stringify(DEV_PULSE_TOKEN_ENV)}]) {
  process.on("SIGINT", () => {});
}

// Trap unhandled errors to avoid worker crash`,
    );
}

const RELOAD_ARRAY_PATCH_MARKER = "if (Array.isArray(file)) {";
const RELOAD_ARRAY_ANCHOR = `    if (file) {
      pending.files.add(file);
    } else {
      pending.all = true;
    }`;
const RELOAD_ARRAY_REPLACEMENT = `    if (Array.isArray(file)) {
      for (const entry of file) {
        pending.files.add(entry);
      }
    } else if (file) {
      pending.files.add(file);
    } else {
      pending.all = true;
    }`;

const WAIT_FOR_ENTRY_PATCH_MARKER = "if (this.entry && !this.entryError) {";
const WAIT_FOR_ENTRY_ANCHOR = `      if (await withTimeout(reloadPromise, deadline - Date.now())) {
        console.warn(
          \`Vite environment "\${this.name}" did not finish reloading within \${reloadWaitTimeout}ms. Set \\\`NITRO_DEV_RELOAD_TIMEOUT\\\` (in ms) to wait longer.\`
        );
        break;
      }
    }`;
const WAIT_FOR_ENTRY_REPLACEMENT = `      if (await withTimeout(reloadPromise, deadline - Date.now())) {
        console.warn(
          \`Vite environment "\${this.name}" did not finish reloading within \${reloadWaitTimeout}ms. Set \\\`NITRO_DEV_RELOAD_TIMEOUT\\\` (in ms) to wait longer.\`
        );
        break;
      }
      // Once a live entry exists, serve the snapshot that includes the reload
      // this request waited on instead of starving behind subsequent edits.
      if (this.entry && !this.entryError) {
        break;
      }
    }`;

/**
 * The runner asks the dev server for modules over local IPC. Vite's transport
 * gives up on an answer after 60 s, but the only thing that delays one is a
 * busy dev server, and a dead one ends this process through `disconnect`.
 */
const TRANSPORT_WAIT_ANCHOR =
  "const transport = createViteTransport((data) => sendMessage?.(data), onMessage, name);";
const TRANSPORT_WAIT_REPLACEMENT = `const transport = {
      ...createViteTransport((data) => sendMessage?.(data), onMessage, name),
      timeout: 0,
    };`;

/**
 * An entry whose module fetch failed (Vite marks those errors `runnerError`)
 * never ran, so its error says nothing about the code. Without an edit nothing
 * reloaded it: every request got the same stored error until a dev restart
 * (2026-12-26). Each request now loads the entry again. Modules that did
 * evaluate are reused, and concurrent requests share one reload.
 */
const ENTRY_RETRY_MARKER = "if (this.entryError?.runnerError) {";
const ENTRY_RETRY_ANCHOR = `    const deadline = Date.now() + reloadWaitTimeout;
    let reloadPromise;`;
const ENTRY_RETRY_REPLACEMENT = `    ${ENTRY_RETRY_MARKER}
      this.entryRetry ??= this.reload([]).finally(() => {
        this.entryRetry = undefined;
      });
    }
${ENTRY_RETRY_ANCHOR}`;

const BATCH_RELOAD_TOP_MARKER =
  "const rawFiles = Array.isArray(payload?.triggeredByFiles)";
const BATCH_RELOAD_TOP_ANCHOR = `    // Vite sends platform paths, the evaluated modules are keyed by posix ones.
    const triggeredBy = payload?.triggeredBy?.replace(/\\\\/g, "/");
    const targets = Object.values(envs).filter(
      (env) => env && (!viteEnv || env.name === viteEnv || env.hasEvaluated(triggeredBy))
    );
    await Promise.all(targets.map((env) => env.reload(triggeredBy)));`;
const BATCH_RELOAD_TOP_REPLACEMENT = `    // Vite sends platform paths, the evaluated modules are keyed by posix ones.
    const rawFiles = Array.isArray(payload?.triggeredByFiles)
      ? payload.triggeredByFiles
      : payload?.triggeredBy
        ? [payload.triggeredBy]
        : [];
    const triggeredByFiles = rawFiles.map((file) => file.replace(/\\\\/g, "/"));
    const targets = Object.values(envs).filter(
      (env) =>
        env &&
        (!viteEnv ||
          env.name === viteEnv ||
          triggeredByFiles.some((file) => env.hasEvaluated(file)))
    );
    await Promise.all(
      targets.map((env) =>
        env.reload(triggeredByFiles.length ? triggeredByFiles : undefined)
      )
    );`;

const BATCH_RELOAD_IPC_MARKER = 'message.event === "nitro:batch-reload"';
const BATCH_RELOAD_IPC_ANCHOR = `        sendMessage?.({ type: "custom", event: "nitro:invalidated", data: { id } });
        return;
      }
    }`;
const BATCH_RELOAD_IPC_REPLACEMENT = `        sendMessage?.({ type: "custom", event: "nitro:invalidated", data: { id } });
        return;
      }
      if (message.event === "nitro:batch-reload") {
        reload({
          viteEnv: message.viteEnv,
          triggeredByFiles: message.data?.files,
        });
        return;
      }
    }`;

const TIMEOUT_WAIT_ANCHOR = `function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise.then(() => false),
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(true), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}`;

const TIMEOUT_WAIT_REPLACEMENT = String.raw`const timedWaits = new WeakMap();
let activeTimedWaiters = 0;
let timedOutWaits = 0;

function withTimeout(promise, ms) {
  let wait = timedWaits.get(promise);
  if (!wait) {
    wait = { listeners: new Set(), result: undefined };
    timedWaits.set(promise, wait);
    const settle = (result) => {
      wait.result = result;
      for (const listener of wait.listeners) listener(result);
      wait.listeners.clear();
    };
    const subscribe = () => {
      promise.then(
        () => settle({ ok: true }),
        (error) => settle({ ok: false, error }),
      );
    };
    // A stuck reload must not root the first request's async context either.
    const snapshot = globalThis.__vibeRootAsyncSnapshot;
    if (snapshot) snapshot(subscribe);
    else subscribe();
  }
  if (wait.result) {
    return wait.result.ok ? Promise.resolve(false) : Promise.reject(wait.result.error);
  }
  return new Promise((resolve, reject) => {
    const listener = (result) => {
      clearTimeout(timer);
      activeTimedWaiters--;
      if (result.ok) resolve(false);
      else reject(result.error);
    };
    const timer = setTimeout(() => {
      wait.listeners.delete(listener);
      activeTimedWaiters--;
      timedOutWaits++;
      resolve(true);
    }, ms);
    wait.listeners.add(listener);
    activeTimedWaiters++;
  });
}`;

const WORKER_MEMORY_DIAGNOSTIC = String.raw`

// The process runner has its own RSS. Skip in-process and thread runners.
if (typeof Bun !== "undefined" &&
    /[/\\]bun-process[/\\]worker\.mjs$/.test(process.argv[1] || "")) {
  const reportWorkerMemory = () => {
    const { rss, heapUsed, heapTotal, external } = process.memoryUsage();
    const mib = (bytes) => Math.round(bytes / 1048576);
    const evaluations = Object.values(envs).filter(Boolean).map(
      (env) => env.name + ":" + env.runner.evaluatedModules.idToModuleMap.size,
    ).join(",") || "none";
    const message = "[nitro-worker-rss] " + new Date().toISOString() +
      " pid=" + process.pid + " ppid=" + process.ppid +
      " uptimeSec=" + Math.round(process.uptime()) +
      " rssMiB=" + mib(rss) + " heapUsedMiB=" + mib(heapUsed) +
      " heapTotalMiB=" + mib(heapTotal) + " externalMiB=" + mib(external) +
      " evaluations=" + evaluations + " reloadWaiters=" + activeTimedWaiters +
      " reloadTimeouts=" + timedOutWaits;
    console.info(message);
    globalThis.__vibeDevWorkerFileLog?.(message);
  };
  reportWorkerMemory();
  setInterval(reportWorkerMemory, 60_000).unref();
}
`;

/**
 * Every Nitro reload retires a generation of evaluated SSR modules. Most of a
 * generation's weight lives outside the JS heap counters (bytecode, JIT code,
 * module source text with its inline source map), so JSC's collection
 * heuristics never see enough pressure to run a full collection: the retired
 * generations pile up as old-space garbage and the Bun worker grows by the
 * size of the re-evaluated graph on every HMR edit (18 GB after a day of agent
 * edits). A full collection once the new generation is live frees them.
 * Coalesced, so an edit burst costs a single collection, and delayed until
 * requests still running on the previous generation have had time to finish.
 */
const RETIRED_GENERATION_GC_MARKER = "collectRetiredGenerations();";
const RETIRED_GENERATION_GC_ANCHOR = `        this.entryError = error;
      }
    });`;
const RETIRED_GENERATION_GC_REPLACEMENT = `        this.entryError = error;
      }
      collectRetiredGenerations();
    });`;
const RETIRED_GENERATION_GC_HEADER =
  "\n\n// The reload above retired the previous module generation.";
const RETIRED_GENERATION_GC = String.raw`

// The reload above retired the previous module generation. See
// dev-hmr-stability.ts (RETIRED_GENERATION_GC) for why it needs a full GC.
var retiredGenerationGcTimer;
function collectRetiredGenerations() {
  if (typeof Bun === "undefined" || typeof Bun.gc !== "function") {
    return;
  }
  clearTimeout(retiredGenerationGcTimer);
  retiredGenerationGcTimer = setTimeout(() => {
    retiredGenerationGcTimer = undefined;
    const rssMiB = Math.round(process.memoryUsage().rss / 1048576);
    const startedAt = performance.now();
    Bun.gc(true);
    // The allocator returns the freed pages shortly after; the next
    // [nitro-worker-rss] line shows the drop.
    const message = "[nitro-worker-gc] retired generation collected in " +
      Math.round(performance.now() - startedAt) + "ms rssMiB=" + rssMiB;
    globalThis.__vibeDevWorkerFileLog?.(message);
  }, 1500);
  retiredGenerationGcTimer.unref?.();
}
`;

/**
 * Patch Nitro's dev worker source:
 * 1. `waitForEntry()` returns once the awaited reload produces a healthy entry,
 *    preventing starvation behind subsequent agent edits.
 * 2. `nitro:batch-reload` invalidates a coalesced multi-file burst in one
 *    atomic worker reload rather than separate per-file IPC messages.
 * 3. Each pending reload or environment registration gets a single promise
 *    reaction. A timed-out request removes its listener and can be collected,
 *    even if the promise it waited on never settles.
 * 4. The Bun process runner reports its memory and reload wait counts.
 * 5. Each reload ends with a coalesced full GC of the retired generation.
 * 6. Module fetches wait for a busy dev server, and an entry whose fetch did
 *    fail is loaded again by the next request.
 */
export function patchNitroWorkerStabilitySource(source: string): string {
  let out = source;
  if (
    !out.includes(RELOAD_ARRAY_PATCH_MARKER) &&
    out.includes(RELOAD_ARRAY_ANCHOR)
  ) {
    out = out.replace(RELOAD_ARRAY_ANCHOR, RELOAD_ARRAY_REPLACEMENT);
  }
  if (
    !out.includes(WAIT_FOR_ENTRY_PATCH_MARKER) &&
    out.includes(WAIT_FOR_ENTRY_ANCHOR)
  ) {
    out = out.replace(WAIT_FOR_ENTRY_ANCHOR, WAIT_FOR_ENTRY_REPLACEMENT);
  }
  out = out.replace(TRANSPORT_WAIT_ANCHOR, () => TRANSPORT_WAIT_REPLACEMENT);
  if (!out.includes(ENTRY_RETRY_MARKER) && out.includes(ENTRY_RETRY_ANCHOR)) {
    out = out.replace(ENTRY_RETRY_ANCHOR, () => ENTRY_RETRY_REPLACEMENT);
  }
  if (
    !out.includes(BATCH_RELOAD_TOP_MARKER) &&
    out.includes(BATCH_RELOAD_TOP_ANCHOR)
  ) {
    out = out.replace(BATCH_RELOAD_TOP_ANCHOR, BATCH_RELOAD_TOP_REPLACEMENT);
  }
  if (
    !out.includes(BATCH_RELOAD_IPC_MARKER) &&
    out.includes(BATCH_RELOAD_IPC_ANCHOR)
  ) {
    out = out.replace(BATCH_RELOAD_IPC_ANCHOR, BATCH_RELOAD_IPC_REPLACEMENT);
  }
  if (out.includes(TIMEOUT_WAIT_ANCHOR)) {
    out = out.replace(
      TIMEOUT_WAIT_ANCHOR,
      () => TIMEOUT_WAIT_REPLACEMENT + WORKER_MEMORY_DIAGNOSTIC,
    );
  }
  if (
    !out.includes(RETIRED_GENERATION_GC_MARKER) &&
    out.includes(RETIRED_GENERATION_GC_ANCHOR)
  ) {
    out =
      out.replace(
        RETIRED_GENERATION_GC_ANCHOR,
        RETIRED_GENERATION_GC_REPLACEMENT,
      ) + RETIRED_GENERATION_GC;
  } else {
    // The helper is always the tail of the file: replace an older revision.
    const helperStart = out.indexOf(RETIRED_GENERATION_GC_HEADER);
    if (helperStart !== -1) {
      out = out.slice(0, helperStart) + RETIRED_GENERATION_GC;
    }
  }
  if (
    !out.includes("const privatePulse =") &&
    out.includes("    const entry = await this.waitForEntry();")
  ) {
    out = patchDevPulseWorker(out);
  }
  return out;
}

/**
 * Idempotently apply the dev-worker stability patches to the installed Nitro
 * dev worker before Nitro imports evaluate it. Uses an atomic temp-file rename
 * so Bun hard-linked package files in other checkouts stay isolated.
 */
export function patchNitroWorkerStability(
  explicitWorkerPath?: string,
): boolean {
  try {
    const workerPath =
      explicitWorkerPath ??
      join(
        dirname(createRequire(import.meta.url).resolve("nitro/package.json")),
        "dist/runtime/internal/vite/dev-worker.mjs",
      );
    const source = readFileSync(workerPath, "utf8");
    const patched = patchNitroWorkerStabilitySource(source);
    if (patched === source) {
      return false;
    }
    const updatedPath = `${workerPath}.${String(process.pid)}.next-vibe`;
    writeFileSync(updatedPath, patched);
    renameSync(updatedPath, workerPath);
    return true;
  } catch {
    // nitro not installed or not resolvable — nothing to patch.
    return false;
  }
}
