/**
 * Development File Watcher Task Runner
 *
 * Maintains a live in-memory index of all generator-relevant files.
 * On each file change, surgically updates the index and runs only the
 * generators whose slice is actually dirty - not everything every time.
 */

import "server-only";

import { coreEnv } from "../../core/env";
import { runGeneratorsInChildProcess } from "../../core/generators/child-process";
import type { LiveIndex } from "../../core/generators/shared/live-index";
import {
  addDirectoryToLiveIndex,
  buildLiveIndex,
  classifyFile,
  clearDirtyFlags,
  removeDirectoryRoutesFromLiveIndex,
  updateLiveIndex,
} from "../../core/generators/shared/live-index";
import { parseError } from "../../core/utils/parse-error";
import { Environment } from "../../env/env-util";
import type { EndpointLogger } from "../../logger/types";
import { CronTaskPriority, TaskCategory } from "../enum";
import { tasksEnv } from "../env";
import type { TasksTranslationKey } from "../i18n";
import type { TaskRunner } from "../unified-runner/types";
import { DEV_WATCHER_TASK_NAME } from "./constants";
import { keepWatching } from "./keep-watching";
import { waitForRegenerationKeys } from "./regeneration-keys";

export { DEV_WATCHER_TASK_NAME } from "./constants";

/**
 * Development File Watcher Task Runner
 * Only runs in development mode.
 */
const devWatcherTaskRunner: TaskRunner<TasksTranslationKey> = {
  type: "task-runner",
  name: DEV_WATCHER_TASK_NAME,
  description: "devWatcher.description",
  category: TaskCategory.DEVELOPMENT,
  enabled: coreEnv.NODE_ENV === Environment.DEVELOPMENT,
  priority: CronTaskPriority.MEDIUM,
  // Every dev server regenerates the pages of its own site.
  onStandby: true,

  async run({ logger, signal, skipTanstack }) {
    if (coreEnv.NODE_ENV !== Environment.DEVELOPMENT) {
      logger.debug("Dev watcher skipped (not in development mode)");
      return;
    }

    logger.debug("Starting smart development file watcher...");

    try {
      await startSmartFileWatcher(signal, logger, skipTanstack);
    } catch (error) {
      const errorMsg = parseError(error).message;
      logger.error(
        "Smart file watcher failed, falling back to polling",
        new Error(errorMsg),
      );
      await startPollingWatcher(signal, logger, !skipTanstack);
    }
  },

  async onError({
    error,
    logger,
  }: {
    error: Error;
    logger: EndpointLogger;
  }): Promise<void> {
    logger.error("Dev watcher error", parseError(error));
    await Promise.resolve();
  },

  async onShutdown({ logger }: { logger: EndpointLogger }): Promise<void> {
    logger.debug("Development file watcher shutting down...");
    await Promise.resolve();
  },
};

// ---------------------------------------------------------------------------
// Smart watcher - live index + surgical generator dispatch
// ---------------------------------------------------------------------------

/**
 * Generators of every watched area, except seeds: the dev server's database
 * setup runs those itself.
 */
const STARTUP_GENERATORS: ReadonlySet<string> = new Set([
  "endpoint-framework",
  "remote-capabilities",
  "tasks",
  "email",
  "prompt-fragments",
  "skills",
  "dataflow",
  "tanstack-routes",
  "next-app",
  "native-indexes",
]);

const startSmartFileWatcher = async (
  signal: AbortSignal,
  logger: EndpointLogger,
  skipTanstack: boolean,
): Promise<void> => {
  const continuous = tasksEnv.DEV_WATCHER_CONTINUOUS;
  const viteOwnsRouteTree = !skipTanstack;
  const fs = await import("node:fs");

  // Build the initial live index (full scan, runs once)
  logger.debug("📂 Building live index (initial full scan)...");
  const liveIndex: LiveIndex = buildLiveIndex();
  logger.debug(
    `Live index built: ${liveIndex.definitionFiles.size} definitions, ` +
      `${liveIndex.routeFiles.size} routes, ${liveIndex.taskFiles.size} tasks`,
  );

  // Debounce settings - shorter than before since we're doing less work per run
  const DEBOUNCE_MS = 300;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let changeCount = 0;
  let generatorRun: Promise<boolean> = Promise.resolve(true);
  let manualRunPending = false;

  const generate = (
    only: ReadonlySet<string>,
    force = false,
  ): Promise<boolean> => {
    generatorRun = generatorRun.then(async () => {
      let generated = false;
      await keepWatching(logger, "generating", async () => {
        generated = await runGeneratorsInChildProcess({
          logger,
          only,
          force,
          signal,
          viteOwnsRouteTree,
        });
      });
      return generated;
    });
    return generatorRun;
  };

  const runDirtyGenerators = async (): Promise<void> => {
    const { dirty } = liveIndex;
    if (!continuous) {
      const { apiRouteRegistration, pageRouteMembership } = dirty;
      clearDirtyFlags(liveIndex);
      if (apiRouteRegistration || pageRouteMembership) {
        const keys = new Set(["next-app"]);
        if (viteOwnsRouteTree) {
          keys.add("tanstack-routes");
        }
        if (apiRouteRegistration) {
          keys.add("endpoint-framework");
          keys.add("remote-capabilities");
        }
        if (pageRouteMembership) {
          keys.add("native-indexes");
        }
        // The source set can return to a cached fingerprint while a new shell still exists.
        await generate(keys, true);
      }
      return;
    }
    const dirtyNames: string[] = [];
    if (dirty.endpoints) {
      dirtyNames.push("endpoints");
    }
    if (dirty.clientRoutes) {
      dirtyNames.push("clientRoutes");
    }
    if (dirty.taskIndex) {
      dirtyNames.push("taskIndex");
    }
    if (dirty.emailTemplates) {
      dirtyNames.push("emailTemplates");
    }
    if (dirty.seeds) {
      dirtyNames.push("seeds");
    }
    if (dirty.promptFragments) {
      dirtyNames.push("promptFragments");
    }
    if (dirty.skillsIndex) {
      dirtyNames.push("skillsIndex");
    }
    if (dirty.graphSeedsIndex) {
      dirtyNames.push("graphSeedsIndex");
    }
    if (
      dirty.platformRoutes ||
      dirty.apiRouteRegistration ||
      (viteOwnsRouteTree && dirty.endpoints)
    ) {
      dirtyNames.push("platformRoutes");
    }

    if (dirtyNames.length === 0) {
      logger.debug("⏭️  No dirty generators - skipping run");
      return;
    }

    changeCount++;
    logger.debug(
      `📁 Running dirty generators [${dirtyNames.join(", ")}] (change #${changeCount})...`,
    );

    // Snapshot dirty flags before clearing (clearing resets for next cycle)
    const dirtySnapshot = { ...dirty };
    clearDirtyFlags(liveIndex);

    // Map dirty flags → the generator keys they affect.
    const dirtyKeys = new Set<string>();
    if (dirtySnapshot.endpoints || dirtySnapshot.clientRoutes) {
      dirtyKeys.add("endpoint-framework");
      dirtyKeys.add("remote-capabilities");
    }
    if (dirtySnapshot.endpoints) {
      // Its list of figure sources comes from the definitions.
      dirtyKeys.add("dataflow");
    }
    if (dirtySnapshot.taskIndex) {
      dirtyKeys.add("tasks");
    }
    if (dirtySnapshot.emailTemplates) {
      dirtyKeys.add("email");
    }
    if (dirtySnapshot.seeds) {
      dirtyKeys.add("seeds");
    }
    if (dirtySnapshot.promptFragments) {
      dirtyKeys.add("prompt-fragments");
    }
    if (dirtySnapshot.skillsIndex) {
      dirtyKeys.add("skills");
    }
    if (dirtySnapshot.graphSeedsIndex) {
      dirtyKeys.add("dataflow");
    }
    if (
      dirtySnapshot.platformRoutes ||
      dirtySnapshot.apiRouteRegistration ||
      (viteOwnsRouteTree && dirtySnapshot.endpoints)
    ) {
      dirtyKeys.add("tanstack-routes");
      dirtyKeys.add("next-app");
      dirtyKeys.add("native-indexes");
    }

    await generate(
      dirtyKeys,
      dirtySnapshot.apiRouteRegistration || dirtySnapshot.pageRouteMembership,
    );
  };

  const debouncedRun = (): void => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      if (!signal.aborted) {
        void keepWatching(logger, "choosing generators", runDirtyGenerators);
      }
    }, DEBOUNCE_MS);
  };

  // Base directory for resolving absolute paths from fs.watch relative filenames.
  // Use process.env.PWD (opaque to Turbopack's static analysis) instead of
  // process.cwd() so the bundler doesn't try to match the path as a file glob.
  // eslint-disable-next-line i18next/no-literal-string
  const cwd = process.env["PWD"] ?? process.cwd();
  // Use template string to prevent Turbopack from statically tracing paths
  // eslint-disable-next-line i18next/no-literal-string
  const watchRoot = `${cwd}/src`;
  const onChange = (eventType: "rename" | "change", filename: string): void => {
    // Resolve to absolute path.
    // Use string concat instead of join() - Turbopack's static analysis
    // treats join(watchRoot, ...) as a broad glob over src/_pages/.
    const sep = watchRoot.endsWith("/") ? "" : "/";
    const absPath = watchRoot + sep + filename;

    // classifyFile filters irrelevant files (node_modules, generated, etc.)
    const fileClass = classifyFile(filename);
    if (!fileClass) {
      if (eventType === "rename") {
        const added = addDirectoryToLiveIndex(liveIndex, filename, absPath);
        if (!added) {
          removeDirectoryRoutesFromLiveIndex(liveIndex, filename, absPath);
        }
        if (
          liveIndex.dirty.apiRouteRegistration ||
          liveIndex.dirty.pageRouteMembership ||
          (continuous && added)
        ) {
          debouncedRun();
        }
      }
      return;
    }

    if (!continuous && !fileClass.endpoints && !fileClass.platformRoutes) {
      return;
    }

    logger.debug(`📝 File changed: ${filename} (${eventType})`);

    // Surgically update the live index
    updateLiveIndex(liveIndex, eventType, absPath);

    if (
      continuous ||
      liveIndex.dirty.apiRouteRegistration ||
      liveIndex.dirty.pageRouteMembership
    ) {
      debouncedRun();
    }
  };
  const watcher = fs.watch(
    watchRoot,
    { recursive: true },
    (eventType, filename) => {
      if (filename) {
        void keepWatching(logger, `reading the change of ${filename}`, () =>
          onChange(eventType, filename),
        );
      }
    },
  );
  logger.debug(`👀 Watching ${watchRoot} for changes...`);

  try {
    // Keep the startup pass serialized with events arriving while it runs.
    clearDirtyFlags(liveIndex);
    await generate(STARTUP_GENERATORS);
    if (signal.aborted) {
      return;
    }

    if (!continuous) {
      logger.debug(
        "Watching route additions, removals and API method changes. Press 'r' to regenerate all watched inputs.",
      );
      void waitForRegenerationKeys(
        process.stdin,
        signal,
        logger,
        () => {
          if (!manualRunPending) {
            manualRunPending = true;
            void generate(STARTUP_GENERATORS, true).finally(() => {
              manualRunPending = false;
            });
          }
        },
        () => {
          // Raw input delivers Ctrl+C as a byte.
          if (process.listenerCount("SIGINT") > 0) {
            process.emit("SIGINT", "SIGINT");
          } else {
            process.kill(process.pid, "SIGINT");
          }
        },
      );
    }

    await new Promise<void>((resolve) => {
      signal.addEventListener("abort", () => resolve(), { once: true });
    });
  } finally {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    watcher.close();
  }
};

// ---------------------------------------------------------------------------
// Fallback polling watcher (no live index - rescans each cycle)
// ---------------------------------------------------------------------------

const startPollingWatcher = async (
  signal: AbortSignal,
  logger: EndpointLogger,
  viteOwnsRouteTree: boolean,
): Promise<void> => {
  logger.info("Using fallback polling watcher...");

  const WATCH_INTERVAL = 10000;
  let watchCount = 0;

  while (!signal.aborted) {
    try {
      watchCount++;
      const action = watchCount === 1 ? "Initial startup" : "Polling cycle";
      logger.info(`⏰ ${action} #${watchCount} - Running generators...`);

      await runGeneratorsInChildProcess({
        logger,
        only: STARTUP_GENERATORS,
        viteOwnsRouteTree,
        force: false,
        signal,
      });

      logger.info(`✅ ${action} #${watchCount} completed`);
    } catch (error) {
      const errorMsg = parseError(error).message;
      logger.error("Polling watcher error", new Error(errorMsg));
    }

    if (signal.aborted) {
      break;
    }

    await new Promise<void>((resolve) => {
      const finish = (): void => {
        clearTimeout(timeout);
        signal.removeEventListener("abort", finish);
        resolve();
      };
      const timeout = setTimeout(finish, WATCH_INTERVAL);
      signal.addEventListener("abort", finish, { once: true });
    });
  }

  logger.info("Polling watcher stopped");
};

/**
 * Export task runners for discovery
 */
export const taskRunners: TaskRunner<string>[] = [devWatcherTaskRunner];

export default taskRunners;
