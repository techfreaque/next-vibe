import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { getVibeDir } from "@/env/paths";

import type { ImportWorkerEvent, ImportWorkerInput } from "./worker-protocol";

/** Acknowledgements keep the worker at most one batch ahead of persistence. */
export async function* readImportWorker(
  input: ImportWorkerInput,
): AsyncGenerator<ImportWorkerEvent> {
  let worker: Worker | undefined;
  try {
    const bytes = "bytes" in input ? input.bytes : undefined;
    const buffer = bytes?.buffer;
    worker = new Worker(
      join(getVibeDir(), "agent/chat/threads/import/parse-worker.ts"),
      {
        workerData: input,
        env: {},
        transferList:
          buffer instanceof ArrayBuffer &&
          bytes?.byteLength === buffer.byteLength
            ? [buffer]
            : [],
      },
    );
    let next = Promise.withResolvers<ImportWorkerEvent>();
    let exited = false;
    const onFailure = (): void => {
      exited = true;
      next.resolve({ type: "worker-failed" });
    };
    worker.once("error", onFailure);
    worker.once("exit", onFailure);
    worker.on("message", (value: ImportWorkerEvent) => next.resolve(value));
    while (true) {
      const event = await next.promise;
      yield event;
      if (
        event.type === "done" ||
        event.type === "worker-failed" ||
        event.type === "invalid-file"
      ) {
        return;
      }
      if (exited) {
        yield { type: "worker-failed" };
        return;
      }
      next = Promise.withResolvers<ImportWorkerEvent>();
      worker.postMessage(null, []);
    }
  } catch {
    yield { type: "worker-failed" };
  } finally {
    await worker?.terminate().catch(() => undefined);
  }
}
