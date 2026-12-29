import "server-only";

import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { getSrcDir } from "@/env/paths";

import type { PdfTextReply } from "./pdf-text.worker";

interface PdfWorkerState {
  worker?: Worker;
  queue: Promise<void>;
}

declare global {
  var __vibeAttachmentPdfWorker: PdfWorkerState | undefined;
}

const state: PdfWorkerState = (globalThis.__vibeAttachmentPdfWorker ??= {
  queue: Promise.resolve(),
});

function startWorker(): Worker {
  // The production image copies src/ alongside the Next server output.
  const worker = new Worker(
    join(
      getSrcDir(),
      "vibe/agent/ai-stream/repository/attachments/pdf-text.worker.ts",
    ),
    { env: {} },
  );
  const clear = (): void => {
    if (state.worker === worker) {
      state.worker = undefined;
    }
  };
  worker.on("error", clear);
  worker.once("exit", clear);
  return worker;
}

async function parse(buffer: Uint8Array): Promise<PdfTextReply> {
  const worker = (state.worker ??= startWorker());
  worker.ref();
  try {
    return await new Promise<PdfTextReply>((resolve, reject) => {
      const detach = (): void => {
        worker.off("message", onMessage);
        worker.off("messageerror", onError);
        worker.off("error", onError);
        worker.off("exit", onExit);
      };
      const onMessage = (reply: PdfTextReply): void => {
        detach();
        resolve(reply);
      };
      const onError = (error: Error): void => {
        detach();
        reject(error);
      };
      const onExit = (code: number): void => {
        onError(
          new Error(`Attachment PDF worker exited with code ${String(code)}`),
        );
      };
      worker.once("message", onMessage);
      worker.once("messageerror", onError);
      worker.once("error", onError);
      worker.once("exit", onExit);
      try {
        // Transfer an owned copy so the caller can still read its attachment.
        const bytes = new Uint8Array(buffer);
        // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads Worker.
        worker.postMessage(bytes, [bytes.buffer]);
      } catch (error) {
        detach();
        reject(error);
      }
    });
  } catch (error) {
    if (state.worker === worker) {
      state.worker = undefined;
    }
    await worker.terminate().catch(() => undefined);
    return Promise.reject(error);
  } finally {
    worker.unref();
  }
}

/** Reuse one parser thread and keep large PDF jobs from parsing in parallel. */
export function extractPdfTextInWorker(
  buffer: Uint8Array,
): Promise<PdfTextReply> {
  const result = state.queue.then(() => parse(buffer));
  state.queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}
