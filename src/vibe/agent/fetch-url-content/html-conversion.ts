import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { z } from "zod";

import { getVibeDir } from "@/env/paths";

const conversionResult = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), data: z.string() }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);
type ConversionResult = z.infer<typeof conversionResult>;

// Keep one parser off the HTTP thread. Scrappey can spend 75 seconds on its
// attempts, so bound the queue and conversion wait within the 90-second tool.
const CONVERSION_BUDGET_MS = 10_000;
const WORKER_FAILURE: ConversionResult = {
  ok: false,
  error: "Failed to convert fetched HTML to Markdown",
};
const WORKER_DEADLINE: ConversionResult = {
  ok: false,
  error: "HTML conversion timed out",
};
let queuedConversion = Promise.resolve();

async function runConversion(
  html: string,
  sourceUrl: string,
  deadline: AbortSignal,
): Promise<ConversionResult> {
  let worker: Worker | undefined;
  try {
    worker = new Worker(
      join(getVibeDir(), "agent/fetch-url-content/html-conversion.worker.ts"),
      { workerData: [html, sourceUrl], env: {} },
    );
    const runningWorker = worker;
    return await new Promise((resolve) => {
      const onDeadline = (): void => {
        resolve(WORKER_DEADLINE);
      };
      const finish = (result: ConversionResult): void => {
        deadline.removeEventListener("abort", onDeadline);
        resolve(result);
      };
      deadline.addEventListener("abort", onDeadline, { once: true });
      runningWorker.once("message", (value: ConversionResult) => {
        const parsed = conversionResult.safeParse(value);
        finish(parsed.success ? parsed.data : WORKER_FAILURE);
      });
      runningWorker.once("error", () => finish(WORKER_FAILURE));
      runningWorker.once("exit", () => finish(WORKER_FAILURE));
    });
  } catch {
    return WORKER_FAILURE;
  } finally {
    await worker?.terminate().catch(() => undefined);
  }
}

export async function convertHtmlInWorker(
  html: string,
  sourceUrl: string,
): Promise<ConversionResult> {
  return await new Promise((resolve) => {
    const deadline = AbortSignal.timeout(CONVERSION_BUDGET_MS);
    const onDeadline = (): void => {
      resolve(WORKER_DEADLINE);
    };
    deadline.addEventListener("abort", onDeadline, { once: true });
    queuedConversion = queuedConversion.then(async () => {
      if (!deadline.aborted) {
        const result = await runConversion(html, sourceUrl, deadline);
        deadline.removeEventListener("abort", onDeadline);
        resolve(result);
      }
      return undefined;
    });
  });
}
