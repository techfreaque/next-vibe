/** Run Office attachment parsers off the renderer in one shared worker. */

import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { getSrcDir } from "@/env/paths";

import type {
  OfficeTextReply,
  OfficeTextRequest,
  SpreadsheetSheetText,
} from "./office-text-protocol";

interface PendingExtraction {
  resolve: (reply: OfficeTextReply) => void;
  reject: (error: Error) => void;
}

interface OfficeWorkerState {
  worker?: Worker;
  nextId: number;
  pending: Map<number, PendingExtraction>;
}

declare global {
  var __vibeOfficeTextWorker: OfficeWorkerState | undefined;
}

const state: OfficeWorkerState = (globalThis.__vibeOfficeTextWorker ??= {
  nextId: 1,
  pending: new Map(),
});

export class OfficeTextWorkerError extends Error {
  constructor(reason: string) {
    super(`Office text worker failed (${reason})`);
    this.name = "OfficeTextWorkerError";
  }
}

function failAll(worker: Worker, reason: string): void {
  if (state.worker !== worker) {
    return;
  }
  state.worker = undefined;
  const pending = [...state.pending.values()];
  state.pending.clear();
  for (const extraction of pending) {
    extraction.reject(new OfficeTextWorkerError(reason));
  }
}

function startWorker(): Worker {
  // The production image copies src/ alongside the server output.
  const worker = new Worker(
    join(
      getSrcDir(),
      "vibe/agent/ai-stream/repository/attachments/office-text.worker.ts",
    ),
    { env: {} },
  );
  worker.on("message", (reply: OfficeTextReply) => {
    const extraction = state.pending.get(reply.id);
    if (!extraction) {
      return;
    }
    state.pending.delete(reply.id);
    if (state.pending.size === 0) {
      // An idle thread must not keep a CLI process alive.
      worker.unref();
    }
    extraction.resolve(reply);
  });
  worker.on("error", (error: Error) => failAll(worker, `error:${error.name}`));
  worker.once("exit", (code: number) => failAll(worker, `exit:${code}`));
  worker.unref();
  return worker;
}

function extractOfficeText(
  kind: OfficeTextRequest["kind"],
  bytes: Uint8Array,
): Promise<OfficeTextReply> {
  let worker: Worker;
  try {
    worker = state.worker ??= startWorker();
  } catch (error) {
    return Promise.reject(
      new OfficeTextWorkerError(
        `start:${error instanceof Error ? error.name : "Error"}`,
      ),
    );
  }
  // Copy into an ArrayBuffer of its own and transfer it, so the main thread
  // does not also pay a structured clone of the whole file.
  const own = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(own).set(bytes);
  const request: OfficeTextRequest = {
    id: state.nextId++,
    kind,
    bytes: new Uint8Array(own),
  };
  return new Promise<OfficeTextReply>((resolve, reject) => {
    state.pending.set(request.id, { resolve, reject });
    worker.ref();
    try {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
      worker.postMessage(request, [own]);
    } catch (error) {
      state.pending.delete(request.id);
      if (state.pending.size === 0) {
        worker.unref();
      }
      reject(
        new OfficeTextWorkerError(
          `post:${error instanceof Error ? error.name : "Error"}`,
        ),
      );
    }
  });
}

function extractionError(reply: OfficeTextReply): Error {
  if (reply.kind !== "error") {
    return new OfficeTextWorkerError(`unexpected reply:${reply.kind}`);
  }
  const error = new Error(reply.message);
  error.name = reply.errorName;
  return error;
}

export async function extractDocxTextInWorker(
  bytes: Uint8Array,
): Promise<string> {
  const reply = await extractOfficeText("docx", bytes);
  return reply.kind === "text"
    ? reply.text
    : Promise.reject(extractionError(reply));
}

export async function extractSpreadsheetSheets(
  bytes: Uint8Array,
): Promise<SpreadsheetSheetText[]> {
  const reply = await extractOfficeText("spreadsheet", bytes);
  return reply.kind === "sheets"
    ? reply.sheets
    : Promise.reject(extractionError(reply));
}

/** Stop the worker thread (tests, process shutdown). */
export async function closeOfficeTextWorker(): Promise<void> {
  const worker = state.worker;
  if (!worker) {
    return;
  }
  failAll(worker, "closed");
  await worker.terminate();
}
