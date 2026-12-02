import { join } from "node:path";
import { Worker } from "node:worker_threads";

import type { z } from "zod";

import { getVibeDir } from "@/env/paths";

// Keep both parsers off the HTTP thread without running them in parallel.
let workerQueue = Promise.resolve();

export async function runFetchWorker<T>(
  filename: string,
  input: readonly (string | boolean)[],
  schema: z.ZodType<T>,
  deadline: AbortSignal,
): Promise<T | undefined> {
  if (deadline.aborted) {
    return undefined;
  }
  return await new Promise((resolve) => {
    const onDeadline = (): void => finish(undefined);
    const finish = (result: T | undefined): void => {
      deadline.removeEventListener("abort", onDeadline);
      resolve(result);
    };
    deadline.addEventListener("abort", onDeadline, { once: true });
    const run = async (): Promise<void> => {
      if (deadline.aborted) {
        return;
      }
      let worker: Worker | undefined;
      try {
        worker = new Worker(
          join(getVibeDir(), "agent/fetch-url-content", filename),
          { workerData: input, env: {} },
        );
        const finished = Promise.withResolvers<void>();
        const release = (): void => {
          deadline.removeEventListener("abort", release);
          finished.resolve();
        };
        const complete = (result: T | undefined): void => {
          finish(result);
          release();
        };
        deadline.addEventListener("abort", release, { once: true });
        worker.once("message", (value: T) => {
          const parsed = schema.safeParse(value);
          complete(parsed.success ? parsed.data : undefined);
        });
        worker.once("error", () => complete(undefined));
        worker.once("exit", () => complete(undefined));
        await finished.promise;
      } catch {
        finish(undefined);
      } finally {
        await worker?.terminate().catch(() => undefined);
      }
    };
    workerQueue = workerQueue.then((): Promise<void> => run());
  });
}
