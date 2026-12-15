import { setImmediate as yieldToEventLoop } from "node:timers/promises";

/** The part of a registered task the warm-up reads (cron tasks carry all of it). */
export interface WarmableTask {
  type: string;
  id?: string;
  enabled?: boolean;
  warmup?: () => Promise<void>;
}

/** A boot warm-up that belongs to no cron task but whose first use lands under traffic. */
export interface BootWarmup {
  label: string;
  run: () => Promise<void>;
}

/**
 * The English tool metadata (a ~1.9 MB generated module) is first imported by
 * the help tool when the first scheduled AI run lists tools. Prod 5UNrcYvC
 * (2026-12-15 01:28, uptime 2205 s): importing it held the main thread 129 ms
 * (158 ms thread CPU, 4% steal, hot frame help-tool/repository.ts metadata
 * import), with HTTP and WS waiting behind it.
 */
export const DEFAULT_BOOT_WARMUPS: readonly BootWarmup[] = [
  {
    label: "help-tool-metadata-en",
    run: async (): Promise<void> => {
      await import("@/generated/endpoints/meta/en");
    },
  },
];

/**
 * Run every enabled cron task's warm-up once, in its own labelled phase, with
 * an event-loop turn between tasks. Called at boot before the node binds its
 * proxy port: prod lag rows at 114-407 s uptime (TzPJY0Ys, j3QwAFMc,
 * AMuaQ27w) were first runs paying module loads, zod schema compilation and
 * cached builds while the node already served users.
 */
export async function warmCronTasks(
  beginPhase: (label: string) => () => void,
  loadTasks: () => Promise<readonly WarmableTask[]> = async () =>
    (await import("@/generated/tasks")).allTasks,
  extraWarmups: readonly BootWarmup[] = DEFAULT_BOOT_WARMUPS,
): Promise<{ warmed: string[]; failed: string[] }> {
  const endImport = beginPhase("cron-warmup:task-index");
  const tasks = await loadTasks().finally(endImport);
  const warmed: string[] = [];
  const failed: string[] = [];
  for (const task of tasks) {
    const { id, warmup } = task;
    if (task.type !== "cron" || !task.enabled || !warmup || !id) {
      continue;
    }
    const endPhase = beginPhase(`cron-warmup:${id}`);
    try {
      await warmup();
      warmed.push(id);
    } catch {
      // The caller logs the failed ids; the real run reports its own errors.
      failed.push(id);
    } finally {
      endPhase();
    }
    await yieldToEventLoop();
  }
  for (const { label, run } of extraWarmups) {
    const endPhase = beginPhase(`boot-warmup:${label}`);
    try {
      await run();
      warmed.push(label);
    } catch {
      failed.push(label);
    } finally {
      endPhase();
    }
    await yieldToEventLoop();
  }
  return { warmed, failed };
}
