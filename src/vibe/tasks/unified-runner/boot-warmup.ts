import { setImmediate as yieldToEventLoop } from "node:timers/promises";

/** The part of a registered task the warm-up reads (cron tasks carry all of it). */
export interface WarmableTask {
  type: string;
  id?: string;
  enabled?: boolean;
  warmup?: () => Promise<void>;
}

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
  return { warmed, failed };
}
