import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import type { JsonValue } from "next-vibe/core/utils/json";

import { getVibeDir } from "@/env/paths";

import type { ProviderJsonJob } from "./provider-request-json.worker";

// Small requests can avoid two trips through the worker's message queue.
export const MAX_INLINE_PROVIDER_JSON_CHARS = 1024 * 1024;

interface ProviderJsonWorkerState {
  worker?: Worker;
  queue: Promise<void>;
}

declare global {
  var __vibeProviderJsonWorker: ProviderJsonWorkerState | undefined;
}

const state: ProviderJsonWorkerState = (globalThis.__vibeProviderJsonWorker ??=
  {
    queue: Promise.resolve(),
  });

function borrowWorker(): Worker {
  if (state.worker) {
    return state.worker;
  }
  const started = new Worker(
    join(
      getVibeDir(),
      "agent/ai-stream/providers/shared/provider-request-json.worker.ts",
    ),
    { env: {} },
  );
  const clear = (): void => {
    if (state.worker === started) {
      state.worker = undefined;
    }
  };
  started.on("error", clear);
  started.once("exit", clear);
  state.worker = started;
  return started;
}

async function runProviderJsonJob(
  job: ProviderJsonJob,
  signal: AbortSignal | null | undefined,
): Promise<JsonValue | undefined> {
  if (signal?.aborted) {
    return Promise.reject(signal.reason);
  }
  const active = borrowWorker();
  active.ref();
  try {
    return await new Promise<JsonValue | undefined>((resolve, reject) => {
      const detach = (): void => {
        active.off("message", onMessage);
        active.off("messageerror", onError);
        active.off("error", onError);
        active.off("exit", onExit);
      };
      const onMessage = (reply: JsonValue | undefined): void => {
        detach();
        resolve(reply);
      };
      const onError = (error: Error): void => {
        detach();
        reject(error);
      };
      const onExit = (code: number): void => {
        onError(
          new Error(`Provider JSON worker exited with code ${String(code)}`),
        );
      };
      active.once("message", onMessage);
      active.once("messageerror", onError);
      active.once("error", onError);
      active.once("exit", onExit);
      try {
        // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
        active.postMessage(job);
      } catch (error) {
        detach();
        reject(error);
      }
    });
  } finally {
    active.unref();
  }
}

/** Reuse one codec thread and avoid cloning several large requests at once. */
export function processProviderJsonOffThread(
  job: ProviderJsonJob,
  signal: AbortSignal | null | undefined,
): Promise<JsonValue | undefined> {
  const result = state.queue.then(() => runProviderJsonJob(job, signal));
  state.queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
