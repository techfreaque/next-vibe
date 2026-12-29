import { join } from "node:path";
import { Worker } from "node:worker_threads";

import { z } from "zod";

import { getVibeDir } from "@/env/paths";

// Keep both parsers off the HTTP thread without running them in parallel.
let workerQueue = Promise.resolve();

const conversionProgress = z.object({
  stage: z.enum(["html-cleanup", "markdown-conversion", "markdown-cleanup"]),
});
export type HtmlConversionStage = z.infer<typeof conversionProgress>["stage"];

export type FetchWorkerEvidence = {
  outcome:
    | "complete"
    | "queue-deadline"
    | "worker-deadline"
    | "invalid-result"
    | "worker-error"
    | "worker-exit";
  queueMs: number;
  workerMs: number | null;
  conversionStage?: HtmlConversionStage;
  exitCode?: number;
};

export async function runFetchWorker<T>(
  filename: string,
  input: readonly (string | boolean)[],
  schema: z.ZodType<T>,
  deadline: AbortSignal,
): Promise<{ value: T | undefined; evidence: FetchWorkerEvidence }> {
  if (deadline.aborted) {
    return {
      value: undefined,
      evidence: { outcome: "queue-deadline", queueMs: 0, workerMs: null },
    };
  }
  const enqueuedAt = performance.now();
  return await new Promise((resolve) => {
    let startedAt: number | undefined;
    let conversionStage: HtmlConversionStage | undefined;
    const onDeadline = (): void =>
      finish(startedAt === undefined ? "queue-deadline" : "worker-deadline");
    const finish = (
      outcome: FetchWorkerEvidence["outcome"],
      value?: T,
      exitCode?: number,
    ): void => {
      deadline.removeEventListener("abort", onDeadline);
      const endedAt = performance.now();
      resolve({
        value,
        evidence: {
          outcome,
          queueMs: Math.round((startedAt ?? endedAt) - enqueuedAt),
          workerMs:
            startedAt === undefined ? null : Math.round(endedAt - startedAt),
          ...(conversionStage && { conversionStage }),
          exitCode,
        },
      });
    };
    deadline.addEventListener("abort", onDeadline, { once: true });
    const run = async (): Promise<void> => {
      if (deadline.aborted) {
        return;
      }
      startedAt = performance.now();
      let worker: Worker | undefined;
      try {
        worker = new Worker(
          join(getVibeDir(), "agent/tools/fetch-url-content", filename),
          { workerData: input, env: {} },
        );
        const finished = Promise.withResolvers<void>();
        const release = (): void => {
          deadline.removeEventListener("abort", release);
          finished.resolve();
        };
        const complete = (
          outcome: FetchWorkerEvidence["outcome"],
          value?: T,
          exitCode?: number,
        ): void => {
          finish(outcome, value, exitCode);
          release();
        };
        deadline.addEventListener("abort", release, { once: true });
        worker.on("message", (value: T) => {
          const progress = conversionProgress.safeParse(value);
          if (progress.success) {
            conversionStage = progress.data.stage;
            return;
          }
          const parsed = schema.safeParse(value);
          if (parsed.success) {
            complete("complete", parsed.data);
          } else {
            complete("invalid-result");
          }
        });
        worker.once("error", () => complete("worker-error"));
        worker.once("exit", (code) => complete("worker-exit", undefined, code));
        await finished.promise;
      } catch {
        finish("worker-error");
      } finally {
        await worker?.terminate().catch(() => undefined);
      }
    };
    workerQueue = workerQueue.then((): Promise<void> => run());
  });
}
