/**
 * Turn an uploaded spreadsheet into per-sheet CSV text in a shared worker
 * thread. SheetJS parses and serializes synchronously; on the main thread a
 * large workbook stalled the server for 10 s at a time (prod [Renderer]
 * i9ZAW5Iv + _OI4Lg0R 12-19 06:06) and the node dropped out of DNS.
 */

import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { getSrcDir } from "@/env/paths";

import type {
  SpreadsheetSheetText,
  SpreadsheetTextReply,
  SpreadsheetTextRequest,
} from "./spreadsheet-text-protocol";

export type { SpreadsheetSheetText } from "./spreadsheet-text-protocol";

interface PendingExtraction {
  resolve: (reply: SpreadsheetTextReply) => void;
  reject: (error: Error) => void;
}

interface SpreadsheetWorkerState {
  worker?: Worker;
  nextId: number;
  pending: Map<number, PendingExtraction>;
}

declare global {
  var __vibeSpreadsheetTextWorker: SpreadsheetWorkerState | undefined;
}

const state: SpreadsheetWorkerState =
  (globalThis.__vibeSpreadsheetTextWorker ??= {
    nextId: 1,
    pending: new Map(),
  });

export class SpreadsheetTextError extends Error {
  constructor(reason: string) {
    super(`Spreadsheet text worker failed (${reason})`);
    this.name = "SpreadsheetTextError";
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
    extraction.reject(new SpreadsheetTextError(reason));
  }
}

function startWorker(): Worker {
  // The production image copies src/ next to the server output; the worker
  // file imports only xlsx.
  const worker = new Worker(
    join(
      getSrcDir(),
      "vibe/agent/ai-stream/repository/handlers/spreadsheet-text.worker.ts",
    ),
    { env: {} },
  );
  worker.on("message", (reply: SpreadsheetTextReply) => {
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

/**
 * Read a workbook off the main thread. Resolves with every sheet's CSV in
 * workbook order; rejects with SpreadsheetTextError when the worker dies, or
 * with the parser's own error when SheetJS cannot read the file.
 */
export function extractSpreadsheetSheets(
  bytes: Uint8Array,
): Promise<SpreadsheetSheetText[]> {
  let worker: Worker;
  try {
    worker = state.worker ??= startWorker();
  } catch (error) {
    return Promise.reject(
      new SpreadsheetTextError(
        `start:${error instanceof Error ? error.name : "Error"}`,
      ),
    );
  }
  // Copy into an ArrayBuffer of its own and transfer it, so the main thread
  // does not also pay a structured clone of the whole file.
  const own = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(own).set(bytes);
  const request: SpreadsheetTextRequest = {
    id: state.nextId++,
    bytes: new Uint8Array(own),
  };
  return new Promise<SpreadsheetTextReply>((resolve, reject) => {
    state.pending.set(request.id, { resolve, reject });
    worker.ref();
    try {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
      worker.postMessage(request, [own]);
    } catch (error) {
      state.pending.delete(request.id);
      reject(
        new SpreadsheetTextError(
          `post:${error instanceof Error ? error.name : "Error"}`,
        ),
      );
    }
  }).then((reply) => {
    if (reply.kind === "sheets") {
      return reply.sheets;
    }
    const parserError = new Error(reply.message);
    parserError.name = reply.errorName;
    return Promise.reject(parserError);
  });
}

/** Stop the worker thread (tests, process shutdown). */
export async function closeSpreadsheetTextWorker(): Promise<void> {
  const worker = state.worker;
  if (!worker) {
    return;
  }
  failAll(worker, "closed");
  await worker.terminate();
}
