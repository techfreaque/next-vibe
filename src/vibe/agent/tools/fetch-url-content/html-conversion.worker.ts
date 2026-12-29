import { parentPort, workerData } from "node:worker_threads";

import { z } from "zod";

import { convertFetchedHtml } from "#fetch-url-content/html-to-markdown";

function convertWorkerInput():
  | { ok: true; data: string }
  | { ok: false; error: string } {
  const input = z.tuple([z.string(), z.string()]).safeParse(workerData);
  if (!input.success) {
    return { ok: false, error: "Invalid HTML conversion input" };
  }
  try {
    const data = convertFetchedHtml(...input.data, (stage) => {
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
      parentPort?.postMessage({ stage });
    });
    return { ok: true, data };
  } catch {
    // Parser failures can contain snippets of the fetched page.
    return { ok: false, error: "Failed to convert fetched HTML to Markdown" };
  }
}

// oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
parentPort?.postMessage(convertWorkerInput());
