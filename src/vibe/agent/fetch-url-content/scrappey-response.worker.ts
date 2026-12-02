import { parentPort, workerData } from "node:worker_threads";

import { z } from "zod";

import { parseScrappeyBody } from "#fetch-url-content/scrappey-envelope";

const input = z.tuple([z.string(), z.boolean()]).safeParse(workerData);
if (input.success) {
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(parseScrappeyBody(...input.data));
}
