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
  /** Resolves with the parts that could not be warmed, if any. */
  run: () => Promise<readonly string[] | void>;
}

type CronRouteWarmupFailure =
  | "unknown-route"
  | "excluded-from-build"
  | "missing-handler"
  | "import-failed";

/**
 * The first pulse after boot imports the route module of every DB cron task
 * it runs (`cron-route-import:*`). Prod M6a3zrltE9lLTrr4 (2026-12-15 01:39,
 * uptime 40 s, 10 s after warm-up): 114 ms stall inside
 * cron-route-import:task-watchdog-sweep; T1d7Ynbz74TJEciU (2026-12-16 15:27,
 * uptime 41 s): the stall's timer-aligned stack was the module evaluation of
 * execute-tool/db.ts under stale-run-reaper. Import each enabled task's route
 * once before the node serves, one module per event-loop turn.
 * Returns each failed route with the reason that prevented warm-up.
 */
export async function warmCronRouteHandlers(
  listRouteIds: () => Promise<readonly string[]> = enabledCronRouteIds,
  load: (
    routeId: string,
  ) => Promise<CronRouteWarmupFailure | null> = loadCronRouteHandler,
): Promise<string[]> {
  const failed: string[] = [];
  for (const routeId of new Set(await listRouteIds())) {
    const failure = await load(routeId).catch(
      (): CronRouteWarmupFailure => "import-failed",
    );
    if (failure !== null) {
      failed.push(`${routeId} (${failure})`);
    }
    await yieldToEventLoop();
  }
  return failed;
}

async function enabledCronRouteIds(): Promise<string[]> {
  const [{ db }, { cronTasks }, { eq }] = await Promise.all([
    import("../../database"),
    import("../cron/db"),
    import("drizzle-orm"),
  ]);
  const rows = await db
    .selectDistinct({ routeId: cronTasks.routeId })
    .from(cronTasks)
    .where(eq(cronTasks.enabled, true));
  return rows.map(({ routeId }) => routeId);
}

async function loadCronRouteHandler(
  routeId: string,
): Promise<CronRouteWarmupFailure | null> {
  const { getFullPath } = await import("../../core/core-utils/path");
  const path = getFullPath(routeId);
  if (path === null) {
    return "unknown-route";
  }
  const { getRouteHandler, isRouteExcludedFromBuild } =
    await import("@/generated/routes/handlers");
  if (isRouteExcludedFromBuild(path)) {
    return "excluded-from-build";
  }
  return (await getRouteHandler(path)) === null ? "missing-handler" : null;
}

export const DEFAULT_BOOT_WARMUPS: readonly BootWarmup[] = [
  {
    // 2kUJ_y6gGsGEaGsz: the 02:33:17Z stall on 2026-12-28 sampled
    // three cold chat translation imports on the Bun task-runner process.
    label: "ai-stream-translations",
    run: async (): Promise<void> => {
      const { warmAiStreamTranslations } =
        await import("../../agent/ai-stream/stream/i18n/warmup");
      await warmAiStreamTranslations();
    },
  },
  {
    // Every locale's generated endpointsMeta chunk (~2 MB each) is dynamically
    // imported on the first help-tool / credit-label lookup in that language
    // (prod 5WGz73wRrA91Ubyc 2026-12-22 19:05:19Z, S2 uptime 81 s: 1,005 ms
    // stall loading meta/de).
    label: "help-tool-metadata",
    run: async (): Promise<void> => {
      const { warmAllEndpointsMeta } =
        await import("../../help-tool/repository/meta-loader");
      await warmAllEndpointsMeta();
    },
  },
  {
    // The 81 KB AI tool policy catalog is dynamically imported on the first
    // getPersonalAiToolDenies() call. Prod xbQJLn5rAWJZhlfm (2026-12-22 02:38:54Z,
    // uptime 17891 s): cold importModule stalled the event loop 191 ms inside
    // cron:ai-run.
    label: "ai-tool-policy",
    run: async (): Promise<void> => {
      await import("@/generated/endpoints/meta/ai-tool-policy");
    },
  },
  {
    // The first scheduled AI run imports the 29 prompt fragment modules and
    // their i18n (prod JdxuB3FTEkcAuMup 2026-12-15 01:39, uptime 48 s: 575 ms
    // in cron:ai-run, hot frames loadAllPromptFragments and the module
    // evaluation of platforms/web/health/i18n).
    label: "prompt-fragment-modules",
    run: async (): Promise<void> => {
      await import("@/generated/prompt-fragments/server");
    },
  },
  {
    // The first system-prompt build dynamically imports the Cortex virtual
    // mount modules (threads, documents, uploads, searches, gens). Prod
    // xbQJLn5rAWJZhlfm (2026-12-22 02:38:55Z): cold importModule x4 in
    // getPromptActivityPresence stalled the event loop 106 ms.
    label: "cortex-prompt-mounts",
    run: async (): Promise<void> => {
      const { warmCortexPromptMounts } =
        await import("../../agent/cortex/mounts/resolver");
      await warmCortexPromptMounts();
    },
  },
  {
    label: "cron-route-handlers",
    // The pulse logs an unknown route or a missing handler itself when the
    // task runs; the boot log names the routes that did not load here.
    run: (): Promise<string[]> => warmCronRouteHandlers(),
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
      const notWarmed = (await run()) ?? [];
      if (notWarmed.length === 0) {
        warmed.push(label);
      } else {
        failed.push(...notWarmed.map((part) => `${label}:${part}`));
      }
    } catch {
      failed.push(label);
    } finally {
      endPhase();
    }
    await yieldToEventLoop();
  }
  return { warmed, failed };
}
