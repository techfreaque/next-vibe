/**
 * Development Server Repository
 * Orchestrates the dev session: ports, PID file, tty, logging capture,
 * shutdown — and delegates the seams:
 *   - database setup      → ./db-setup                 (omitted in DB-less forks)
 *   - Next.js dev server  → ../frameworks/next-app/dev-server  (omitted in TanStack-only forks)
 *   - TanStack dev server → ../frameworks/tanstack-start/dev-server
 * Implements task system specification requirements
 */

// CLI output messages don't need internationalization

import type { ChildProcess } from "node:child_process";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

import { coreEnv } from "../../../core/env";
import { coreClientEnv } from "../../../core/env-client";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { parseError } from "../../../core/utils/parse-error";
import {
  claimProcessShutdown,
  PREFERRED_DB_HOST_ENV,
} from "../../../core/utils/process-shutdown";
import { recordDerivedEnvKeys } from "../../../env/derived-env";
import { DEFAULT_SITE, sideSite, SITE_ENV_KEY } from "../../../env/site";
import { captureConsole } from "../../../logger/console-capture";
import { formatLogPrefix } from "../../../logger/create-logger";
import { loggerEnv } from "../../../logger/env";
import {
  appendRawToServerLog,
  noteServerExitReason,
  rotateServerLog,
  truncateClientLogs,
  writeServerLogOfflineHint,
} from "../../../logger/file";
import {
  formatConfig,
  formatHint,
  formatSkip,
  formatStartup,
  formatTask,
  formatWarning,
} from "../../../logger/formatters";
import { printLoggerLine } from "../../../logger/logger-line";
import type { EndpointLogger } from "../../../logger/types";
import { DEV_WATCHER_TASK_NAME } from "../../../tasks/dev-watcher/constants";
import type { DevPulseDispatch } from "../../../tasks/pulse/dev-dispatch";
import { UnifiedTaskRunnerRepository } from "../../../tasks/unified-runner/repository";
import type { Task } from "../../../tasks/unified-runner/types";
import { setupServerErrorHandlers } from "../../cli/runtime/execution-errors";
import { ServerFramework } from "../enum";
import {
  ATLAS_BASE_PORT,
  ATLAS_PID_FILE,
  cleanupPidFile,
  DEV_VITE_SHUTDOWN_GRACE_MS,
  devPidFileFor,
  LOCAL_BASE_PORT,
  serverOfOtherSite,
} from "../pid";
import type { WebProxyPorts } from "../proxy";
import { patchPublicUrlPort, withLocalPort } from "../public-url";
import { declaredBunVersion, isBunOlderThan } from "./bun-version";
import { DEV_PORT_ENV } from "./constants";
import type { DevRequestOutput } from "./definition";
import { claimDevSession } from "./session";

/**
 * Dev Repository
 */
export class DevRepository {
  private static log(msg: string): void {
    printLoggerLine(() => {
      // eslint-disable-next-line no-console
      console.log(msg);
    });
    appendRawToServerLog(msg);
  }

  /** Extract port number from a URL string, returns undefined if not parseable */
  private static portFromUrl(url: string | undefined): number | undefined {
    if (!url) {
      return undefined;
    }
    try {
      const parsed = new URL(url);
      return parsed.port ? parseInt(parsed.port, 10) : undefined;
    } catch {
      return undefined;
    }
  }

  private static shuttingDown = false;
  /** Active PID file — set by execute() to support vibe --hermes dev (HERMES_DEV_PID_FILE) */
  private static activePidFile: string = ATLAS_PID_FILE;

  private static exitDuringSetup(): void {
    process.exit(0);
  }

  static async execute(
    data: DevRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<never> {
    claimProcessShutdown();
    // The dev server is the preferred PGlite host: a CLI or MCP process that
    // hosts the engine hands it off when this server's workers need it.
    process.env[PREFERRED_DB_HOST_ENV] = "1";
    recordDerivedEnvKeys(process.env, [PREFERRED_DB_HOST_ENV]);
    // Exit promptly if a termination signal arrives during setup.
    const earlyExitHandler = (signal?: NodeJS.Signals): void => {
      noteServerExitReason(`signal ${signal ?? "SIGINT"} during startup`);
      DevRepository.exitDuringSetup();
    };
    process.on("SIGINT", earlyExitHandler);
    process.on("SIGTERM", earlyExitHandler);
    process.on("SIGHUP", earlyExitHandler);

    // vibe --hermes dev uses IS_PREVIEW_MODE=true to signal it targets the preview DB
    const isLocalDev = coreEnv.IS_PREVIEW_MODE;
    DevRepository.activePidFile = devPidFileFor(isLocalDev);

    const side = sideSite();

    // NEXT_PUBLIC_APP_URL names the server of the home site's Atlas only.
    const defaultPort = isLocalDev
      ? LOCAL_BASE_PORT
      : ((side === undefined
          ? DevRepository.portFromUrl(coreEnv.NEXT_PUBLIC_APP_URL)
          : undefined) ?? ATLAS_BASE_PORT);
    const tanstack = data.framework === ServerFramework.TANSTACK;
    const { resolveWebProxyPorts } = await import("../proxy");

    const pidFile = DevRepository.activePidFile;
    const port = await claimDevSession({
      id: {
        role: isLocalDev ? "Hermes" : "Atlas",
        site: process.env[SITE_ENV_KEY] || DEFAULT_SITE,
      },
      pidFile,
      explicitPort: data.port,
      defaultPort,
      portsFor: (candidate) => {
        const { appPort, wsPort, disableProxy } =
          resolveWebProxyPorts(candidate);
        return [
          ...new Set([
            candidate,
            appPort,
            ...(tanstack && disableProxy ? [] : [wsPort]),
          ]),
        ];
      },
      onClaim: () => {
        rotateServerLog();
        truncateClientLogs();
      },
      logger,
    });
    if (typeof port === "string") {
      logger.error(port);
      process.exit(1);
    }
    const proxyPorts = resolveWebProxyPorts(port);
    // Guaranteed last-resort offline hint - process.on("exit") always fires, even on crash.
    // Skip if we're being replaced: the new instance already owns (or deleted) the PID file.
    process.on("exit", (code) => {
      if (pidFile) {
        try {
          if (!existsSync(pidFile)) {
            return; // PID file gone — new instance cleaned up ours before writing its own
          }
          const firstLine =
            readFileSync(pidFile, "utf-8").trim().split("\n")[0] ?? "";
          const ownerPid = parseInt(firstLine, 10);
          if (!isNaN(ownerPid) && ownerPid !== process.pid) {
            return; // New instance took ownership — don't pollute its log
          }
        } catch {
          // Ignore read errors; fall through to write the hint
        }
      }
      writeServerLogOfflineHint(code);
      cleanupPidFile(pidFile);
    });

    // Capture native fd-2 writes (Bun internals, worker threads) into both the
    // terminal and the log file.
    //
    // Design:
    //   - fd 2 is redirected to a pipe whose read end feeds a `tee` subprocess.
    //   - tee writes every byte to both the original terminal fd and the log file.
    //   - Native/worker writes to fd 2 automatically flow through tee → both outputs.
    //   - console and process.stderr.write bypass the pipe and write to the
    //     terminal and the file themselves, see below.
    if (loggerEnv.VIBE_LOG_TARGET === "file") {
      try {
        const logPath = loggerEnv.VIBE_LOG_FILE;
        const logDir = loggerEnv.VIBE_LOG_PATH;
        // libc.so.6 + `tee` exist on Linux only. On macOS / Windows the logger
        // still writes its own log file; only native stderr capture is skipped.
        if (logDir && process.platform === "linux") {
          const { isAbsolute, join: pathJoin } = await import("node:path");
          const { spawn } = await import("node:child_process");
          const absDir = isAbsolute(logDir)
            ? logDir
            : pathJoin(coreEnv.PROJECT_ROOT ?? process.cwd(), logDir);
          if (!existsSync(absDir)) {
            mkdirSync(absDir, { recursive: true });
          }
          const { dlopen, ptr } = await import("bun:ffi");
          const lib = dlopen("libc.so.6", {
            dup: { args: ["i32" as const], returns: "i32" as const },
            dup2: {
              args: ["i32" as const, "i32" as const],
              returns: "i32" as const,
            },
            pipe: { args: ["ptr" as const], returns: "i32" as const },
          });

          // Save a copy of the original terminal fd before we touch fd 2.
          const termFd = lib.symbols.dup(2);
          const fullLogPath = pathJoin(absDir, logPath);

          // Create an explicit OS pipe and spawn `tee -a <logfile>` reading
          // from its read end, writing to termFd (terminal) and the log file.
          // Then point fd 2 at the pipe's write end so native runtime writes
          // ([Bun.serve] timeouts, Bun error reports, worker output) flow
          // through tee into BOTH sinks.
          //
          // Why an explicit libc pipe(): the previous approach spawned tee
          // with stdio "pipe" and read `teeProc.stdin.fd` — but Bun's
          // child_process streams expose no .fd, so pipeWriteFd was always -1
          // and the dup2 silently never happened. fd 2 stayed on the
          // terminal, and every native stderr write was console-only —
          // the file log was missing [Bun.serve]/ECONNRESET lines entirely.
          const pipeFds = new Int32Array(2);
          if (lib.symbols.pipe(ptr(pipeFds)) === 0) {
            spawn("tee", ["-a", fullLogPath], {
              stdio: [pipeFds[0], termFd, "ignore"],
            });
            lib.symbols.dup2(pipeFds[1], 2);
          }

          // The logger writes its lines to the file itself, `captureConsole`
          // adds what others print. The terminal gets both through termFd: on
          // fd 2 `tee` would write them to the file a second time.
          const toTerminal = (args: Parameters<typeof console.log>): void => {
            const text = args
              .map((a) =>
                typeof a === "string"
                  ? a
                  : a instanceof Error
                    ? `${a.message}${a.stack ? `\n${a.stack}` : ""}`
                    : JSON.stringify(a, null, 2),
              )
              .join(" ");
            writeSync(termFd, `${text}\n`);
          };
          // eslint-disable-next-line no-console
          console.error = (...args): void => toTerminal(args);
          // eslint-disable-next-line no-console
          console.warn = (...args): void => toTerminal(args);

          // What the page process writes to its stderr arrives here: Bun's own
          // messages and crash reports. Its console goes to stdout.
          let writing = false;
          process.stderr.write = (
            chunk: string | Uint8Array,
            encodingOrCb?: BufferEncoding | ((err?: Error | null) => void),
            cb?: (err?: Error | null) => void,
          ): boolean => {
            const text =
              typeof chunk === "string"
                ? chunk
                : Buffer.from(chunk).toString("utf-8");
            writeSync(termFd, text);
            // A failed file write reports itself on stderr.
            if (!writing) {
              writing = true;
              appendRawToServerLog(text);
              writing = false;
            }
            const done = typeof encodingOrCb === "function" ? encodingOrCb : cb;
            done?.(undefined);
            return true;
          };
        }
      } catch {
        // bun:ffi or tee unavailable — stderr capture skipped
      }
      const terminal = { ...console };
      captureConsole((level, args) => terminal[level](...args));
    }

    // Patch NEXT_PUBLIC_APP_URL to reflect the actual port.
    // This ensures runtime env reads (and all child processes) see the correct URL.
    process.env[DEV_PORT_ENV] = String(port);
    recordDerivedEnvKeys(process.env, [DEV_PORT_ENV]);
    patchPublicUrlPort(port, { setIfMissing: true });
    // Both were read before the port was known. A stale one would send this
    // server's realtime events to whatever runs on the wanted port.
    coreEnv.NEXT_PUBLIC_APP_URL = withLocalPort(
      coreEnv.NEXT_PUBLIC_APP_URL,
      port,
    );
    coreClientEnv.NEXT_PUBLIC_APP_URL = coreEnv.NEXT_PUBLIC_APP_URL;

    DevRepository.logStartupInfo(port, logger, data);

    // Catch unhandled errors so crashes (including in-process Vite/Nitro worker threads)
    // are always written to the log file, not just terminal stderr.
    setupServerErrorHandlers({ logger, label: "[Dev]", exitCode: 1 });

    if (side !== undefined && !(await DevRepository.generateSideSite(logger))) {
      process.exit(1);
    }

    // The web proxy binds in this process, after the database and the renderer.
    const { expectLocalBroadcast } =
      await import("../../../realtime/core/local-broadcast");
    expectLocalBroadcast();

    // Setup database if not skipped. The import is conditional on purpose —
    // this is the DB seam: a build without a database ships no ./db-setup
    // module and defaults skipDbSetup on, so the import never evaluates.
    let dbSetupSuccess = true;
    if (data.skipDbSetup) {
      logger.vibe(formatSkip("Database setup skipped"));
    } else {
      const { DevDatabaseSetup } = await import("./db-setup");
      dbSetupSuccess = await DevDatabaseSetup.setup(
        data,
        locale,
        logger,
        isLocalDev,
        DevRepository.activePidFile,
      );
    }
    if (!dbSetupSuccess) {
      // Database setup failed critically, start server anyway
      return await DevRepository.startNextJsAndWait(
        port,
        proxyPorts,
        logger,
        earlyExitHandler,
        data.profile,
        tanstack,
        undefined,
        undefined,
        data.watch,
      );
    }

    // Shared abort controller: aborted by shutdown() so task runners stop cleanly
    const shutdownController = new AbortController();

    // Start Next.js (or Vite for TanStack) and keep process alive
    return await DevRepository.startNextJsAndWait(
      port,
      proxyPorts,
      logger,
      earlyExitHandler,
      data.profile,
      tanstack,
      shutdownController,
      async (dispatchDevPulse) => {
        if (!data.skipDbSetup && serverOfOtherSite(isLocalDev) === undefined) {
          try {
            const { recoverNativeChatsAtBoot } =
              await import("../../../agent/ai-stream/providers/native-agent/chat-lifecycle/recovery");
            await recoverNativeChatsAtBoot(locale, logger);
          } catch (error) {
            logger.error("[NativeChat] Development boot scan failed", {
              error: parseError(error),
            });
          }
        }
        if (!data.skipDbSetup) {
          const { DevDatabaseSetup } = await import("./db-setup");
          await DevDatabaseSetup.seedPending(logger);
        }
        const { startStaleRunWorker } =
          await import("../../../agent/ai-stream/stale-runs/worker");
        startStaleRunWorker(locale, logger, shutdownController.signal);
        return DevRepository.startTaskRunnerIfEnabled(
          data,
          locale,
          logger,
          shutdownController.signal,
          dispatchDevPulse,
        );
      },
      data.watch,
      locale,
    );
  }

  /** The pages of a side site, before the server reads them. */
  private static async generateSideSite(
    logger: EndpointLogger,
  ): Promise<boolean> {
    const [{ GENERATORS_REGISTRY }, { runGeneratorsInChildProcess }] =
      await Promise.all([
        import("@/generated/generators/index"),
        import("../../../core/generators/child-process"),
      ]);
    return runGeneratorsInChildProcess({
      logger,
      only: new Set(
        GENERATORS_REGISTRY.filter(({ perSite }) => perSite).map(
          ({ key }) => key,
        ),
      ),
      force: false,
      signal: new AbortController().signal,
      viteOwnsRouteTree: false,
    });
  }

  /**
   * Log startup information
   */
  /** Name a workstation Bun older than the one package.json declares. */
  private static warnOnOutdatedBun(logger: EndpointLogger): void {
    try {
      const declared = declaredBunVersion(
        readFileSync(
          `${coreEnv.PROJECT_ROOT ?? process.cwd()}/package.json`,
          "utf-8",
        ),
      );
      if (declared && isBunOlderThan(Bun.version, declared)) {
        logger.error(
          "Bun runtime is older than package.json packageManager: upgrade the workstation Bun",
          { running: Bun.version, declared },
        );
      }
    } catch (error) {
      logger.warn("Could not compare the Bun runtime with package.json", {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private static logStartupInfo(
    port: number,
    logger: EndpointLogger,
    data: DevRequestOutput,
  ): void {
    DevRepository.log(
      `${formatLogPrefix()}${formatStartup("Starting Development Server", "⚡")}`,
    );
    DevRepository.warnOnOutdatedBun(logger);
    DevRepository.log("");
    DevRepository.log(
      `  ${formatConfig("Site", process.env[SITE_ENV_KEY] || DEFAULT_SITE)}  ${formatHint("(--site=ID)")}`,
    );
    DevRepository.log(
      `  ${formatConfig("Port", port)}  ${formatHint("(--port=N)")}`,
    );
    DevRepository.log(
      `  ${formatConfig("Framework", data.framework === ServerFramework.TANSTACK ? "TanStack/Vite" : "Next.js")}  ${formatHint("(--framework=next|tanstack)")}`,
    );
    DevRepository.log(
      `  ${formatConfig("Debug", logger.isDebugEnabled ? "ON" : "OFF")}  ${formatHint(logger.isDebugEnabled ? "(remove -v or --verbose to disable)" : "(-v or --verbose to enable)")}`,
    );
    DevRepository.log("");

    const main = serverOfOtherSite(coreEnv.IS_PREVIEW_MODE);
    if (data.skipDbSetup) {
      DevRepository.log(
        `  ${formatConfig("Database", "DISABLED")} ${formatHint("(remove --skip-db-setup to enable)")}`,
      );
    } else if (main !== undefined) {
      DevRepository.log(
        `  ${formatConfig("Database", "SHARED")} ${formatHint(`(the server of ${main} migrates and seeds it)`)}`,
      );
    } else {
      DevRepository.log(
        `  ${formatConfig("Database", "ENABLED")} ${formatHint("(--skip-db-setup to disable)")}`,
      );
      DevRepository.log(
        `    ${formatConfig("Reset", data.dbReset || data.r ? "YES" : "NO")} ${formatHint(data.dbReset || data.r ? "(remove -r to skip)" : "(-r to reset)")}`,
      );
      DevRepository.log(
        `    ${formatConfig("Migrations", data.skipMigrations ? "NO" : "YES")} ${formatHint(data.skipMigrations ? "(remove --skip-migrations)" : "(--skip-migrations)")}`,
      );
      DevRepository.log(
        `    ${formatConfig("Seeding", data.skipSeeding ? "NO" : "YES")} ${formatHint(data.skipSeeding ? "(remove --skip-seeding to enable)" : "(--skip-seeding to disable)")}`,
      );
    }

    DevRepository.log("");
    DevRepository.log(
      `  ${formatConfig("Background Tasks", data.skipTaskRunner ? "DISABLED" : sideSite() === undefined ? "ENABLED" : "STANDBY")} ${formatHint(data.skipTaskRunner ? "(remove --skip-task-runner)" : "(--skip-task-runner)")}`,
    );
    DevRepository.log(
      `  ${formatConfig("Code Generators", data.skipGeneratorWatcher || !data.watch ? "DISABLED" : "ENABLED")} ${formatHint(data.skipGeneratorWatcher ? "(remove --skip-generator-watcher)" : "(--skip-generator-watcher)")}`,
    );
    DevRepository.log(
      `  ${formatConfig("Source Watch", data.watch ? "ENABLED" : "DISABLED (restart to load code changes)")} ${formatHint(data.watch ? "(--watch=false)" : "(remove --watch=false)")}`,
    );
    DevRepository.log("");
    DevRepository.log(
      `  ${formatHint("💡 CLI option defaults are defined in src/vibe/platforms/web/dev/definition.ts.")}`,
    );
    DevRepository.log("");
  }

  /**
   * Start task runner if enabled
   */
  private static async startTaskRunnerIfEnabled(
    data: DevRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    signal: AbortSignal,
    dispatchDevPulse?: DevPulseDispatch,
  ): Promise<void> {
    if (data.skipTaskRunner) {
      logger.vibe(formatSkip("Task runner disabled"));
      return;
    }

    try {
      logger.debug(formatTask("Starting task runner"));
      await DevRepository.startUnifiedTaskRunner(
        locale,
        logger,
        data,
        signal,
        dispatchDevPulse,
      );
      logger.debug(formatTask("Task runner started"));
    } catch (error) {
      const parsedError = parseError(error);
      logger.vibe(
        formatWarning("Task runner startup failed (continuing anyway)"),
      );
      logger.error("Task runner startup error details", parsedError);
      if (logger.isDebugEnabled) {
        logger.vibe(`💡 Error: ${parsedError.message}`);
      }
    }
  }

  /**
   * Start Next.js (or Vite for TanStack) dev server + WebSocket sidecar and wait forever.
   * Framework-specific startup lives behind the seams:
   * ../frameworks/next-app/dev-server and ../frameworks/tanstack-start/dev-server.
   */
  private static async startNextJsAndWait(
    port: number,
    { appPort: nextPort, wsPort, disableProxy }: WebProxyPorts,
    logger: EndpointLogger,
    earlyExitHandler?: () => void,
    profile = false,
    tanstack = false,
    shutdownController?: AbortController,
    startTaskRunner?: (dispatchDevPulse?: DevPulseDispatch) => Promise<void>,
    watchSources = true,
    locale?: CountryLanguage,
  ): Promise<never> {
    // A device node can exist even when this process has no terminal.
    // Only query stty when stdin is connected to one.
    let savedTtyState: string | null = null;
    if (process.platform !== "win32" && process.stdin.isTTY) {
      try {
        savedTtyState =
          execFileSync("stty", ["-g"], {
            encoding: "utf8",
            stdio: ["inherit", "pipe", "pipe"],
          }).trim() || null;
      } catch (error) {
        logger.warn("Could not save terminal settings", parseError(error));
      }
    }

    const { startWebProxy } = await import("../proxy");

    // WS proxy handle - started immediately for Next.js mode, but deferred
    // until AFTER Vite is ready for TanStack mode (early requests to the proxy
    // before Vite is listening on nextPort can interfere with Nitro's startup).
    let wsHandle: Awaited<ReturnType<typeof startWebProxy>>;

    // For Next.js mode, start the proxy immediately so it's ready to accept connections.
    // For TanStack mode, we start Vite first and only then start the proxy.
    if (!tanstack) {
      wsHandle = await startWebProxy({
        port: wsPort,
        reusePort: false,
        logger,
      });
    }

    // Controller over the Next.js child process - set in Next.js mode only
    let nextController: { current: () => ChildProcess | undefined } | undefined;

    // Vite server close function - set after startTanstackDev resolves
    let viteClose: (() => Promise<void>) | undefined;

    const restoreTty = (): void => {
      if (!savedTtyState) {
        return;
      }
      try {
        execFileSync("stty", [savedTtyState], {
          stdio: ["inherit", "ignore", "pipe"],
        });
      } catch (error) {
        logger.warn("Could not restore terminal settings", parseError(error));
      }
    };

    let taskRunnerStartup: Promise<void> | undefined;
    let whopListener: Promise<void> | undefined;
    const startWhopListener = (): void => {
      if (
        !locale ||
        !shutdownController ||
        shutdownController.signal.aborted ||
        process.env["WHOP_ENVIRONMENT"] !== "sandbox" ||
        !process.env["WHOP_SANDBOX_API_KEY"] ||
        // Two listeners would book each event into the shared database twice.
        serverOfOtherSite(coreEnv.IS_PREVIEW_MODE) !== undefined
      ) {
        return;
      }
      whopListener = import("@/payment/providers/whop/cli/repository")
        .then(({ WhopListenerRepository }) =>
          WhopListenerRepository.startDev({
            port,
            locale,
            logger,
            signal: shutdownController.signal,
          }),
        )
        .catch((error: Error) =>
          logger.error(
            "Could not start the Whop sandbox listener",
            parseError(error),
          ),
        );
    };
    let shutdownCalled = false;
    const shutdown = (code: number, message?: string): void => {
      if (shutdownCalled) {
        return;
      }
      shutdownCalled = true;
      DevRepository.shuttingDown = true;
      shutdownController?.abort();
      restoreTty();
      if (message) {
        process.stdout.write(`\n${message}\n`);
      }
      if (!tanstack) {
        wsHandle?.stop();
      }
      // Send SIGINT to Next.js so it does its own graceful cleanup (same signal as Ctrl+C).
      // The child may have already received SIGINT from the OS (same process group) - that's fine.
      const currentNext = nextController?.current();
      let nextClosed: Promise<void> | undefined;
      if (
        currentNext &&
        currentNext.exitCode === null &&
        currentNext.signalCode === null
      ) {
        nextClosed = new Promise<void>((resolve) => {
          currentNext.once("exit", () => resolve());
        });
        currentNext.stdout?.unpipe();
        currentNext.stderr?.unpipe();
        currentNext.stdout?.destroy();
        currentNext.stderr?.destroy();
        if (!currentNext.killed) {
          currentNext.kill("SIGINT");
        }
      }
      // Keep the database alive while runners finish work already in progress.
      // The exit handler records the stop and clears the PID.
      const runnersStopped = taskRunnerStartup?.then(() =>
        UnifiedTaskRunnerRepository.waitForTaskRunners(),
      );
      const viteClosed = viteClose?.()
        .then(() => {
          return wsHandle?.stop();
        })
        .catch((error) => {
          logger.error(
            "Failed to drain and close the Vite dev server",
            parseError(error),
          );
          // A missing drain acknowledgement leaves the forced-exit timer in charge.
          return Promise.withResolvers<void>().promise;
        });
      const pending = new Set<string>();
      const trackClose = <T>(
        component: string,
        closing: Promise<T> | undefined,
      ): Promise<T> | undefined => {
        if (closing) {
          pending.add(component);
          return closing.finally(() => {
            pending.delete(component);
          });
        }
        return undefined;
      };
      const closed = Promise.allSettled([
        trackClose("vite", viteClosed),
        trackClose("next", nextClosed),
        trackClose("task-runners", runnersStopped),
        trackClose("whop-listener", whopListener),
      ]);
      const exitTimer = setTimeout(
        () => {
          logger.warn("Development server shutdown exceeded its grace period", {
            activeTasks: UnifiedTaskRunnerRepository.getRunningTasks(),
            pending: [...pending],
          });
          process.exit(code);
        },
        // Nitro may spend up to five seconds waiting for its worker's
        // shutdown acknowledgement before it starts closing the runner.
        viteClosed ? DEV_VITE_SHUTDOWN_GRACE_MS : nextClosed ? 5000 : 2000,
      );
      void closed.then(() => {
        clearTimeout(exitTimer);
        process.exit(code);
      });
    };

    // Replace early exit handler with full graceful shutdown handler
    if (earlyExitHandler) {
      process.off("SIGINT", earlyExitHandler);
      process.off("SIGTERM", earlyExitHandler);
      process.off("SIGHUP", earlyExitHandler);
    }
    const SHUTDOWN_MESSAGES = [
      "👋 Peace out! The vibes have left the building",
      "🌙 Server has left the chat",
      "🌙 Going dark... catch you on the flip side",
      "🎬 And... scene! That's a wrap folks",
      "🚪 Server has stopped responding (just kidding, it's fine)",
      "☕ Taking a coffee break... indefinitely",
      "🎮 Game over! Insert coin to continue",
      "🛌 Server is going to bed. Sweet dreams!",
      "🎪 The circus has left town",
      "🦖 Server went extinct (but it'll be back)",
    ];
    const sigintHandler = (signal?: NodeJS.Signals): void => {
      noteServerExitReason(
        signal ? `signal ${signal}` : "Ctrl+C in the dev terminal",
      );
      const msg =
        SHUTDOWN_MESSAGES[Math.floor(Math.random() * SHUTDOWN_MESSAGES.length)];
      shutdown(0, msg);
    };
    process.on("SIGINT", sigintHandler);
    process.on("SIGTERM", sigintHandler);
    process.on("SIGHUP", sigintHandler);

    logger.debug("Starting development listener", {
      framework: tanstack ? "TanStack/Vite" : "Next.js",
      port,
    });
    if (profile) {
      // eslint-disable-next-line i18next/no-literal-string
      process.stdout.write(`
┌─────────────────────────────────────────────────────────────────┐
│  🔬  PROFILING MODE ACTIVE                                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Use the app, trigger slow paths, then press:                   │
│                                                                 │
│    p  →  stop server, collect profiles, open results            │
│    Ctrl+C  →  stop server normally (no auto-open)               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
`);

      // Listen for 'p' keypress to stop and open profiles
      if (process.stdin.isTTY) {
        process.stdin.setRawMode(true);
        process.stdin.resume();
        process.stdin.setEncoding("utf8");
        process.stdin.on("data", (key: string) => {
          // Ctrl+C in raw mode - honour it
          if (key === "") {
            sigintHandler();
            return;
          }
          if (key === "p" || key === "P") {
            process.stdout.write(
              // eslint-disable-next-line i18next/no-literal-string
              "\n⏹  Stopping server to collect profiles…\n",
            );
            // Kill Next.js so it flushes NEXT_CPU_PROF output
            DevRepository.shuttingDown = true;
            shutdownController?.abort();
            restoreTty();
            wsHandle?.stop();
            const currentNext = nextController?.current();
            if (currentNext && !currentNext.killed) {
              currentNext.stdout?.unpipe();
              currentNext.stderr?.unpipe();
              currentNext.stdout?.destroy();
              currentNext.stderr?.destroy();
              currentNext.kill("SIGTERM");
            }
            cleanupPidFile(DevRepository.activePidFile);

            // Give the process a moment to flush files, then open results
            // (profiling artefacts are Next-specific — see next-app/dev-server)
            setTimeout((): void => {
              void import("../frameworks/next-app/dev-server").then((m) =>
                m.openNextProfiles(),
              );
            }, 1500);
          }
        });
      }
    }

    // TanStack Start mode: start Nitro SSR dev server via the tanstack seam.
    if (tanstack) {
      const { startTanstackDev } =
        await import("../frameworks/tanstack-start/dev-server");
      // TanStack Vite runs on nextPort (internal); WS proxy on wsPort forwards to it.
      // Pass wsPort as hmrPublicPort so Vite's HMR client points to the proxy, not the internal port.
      // IMPORTANT: Start Vite BEFORE the proxy so early browser requests don't interfere with
      // Nitro's startup (requests arriving on the proxy while Vite is still initializing can
      // cause Nitro to hang mid-startup, resulting in the server never becoming ready).
      const tanstackHandle = await startTanstackDev({
        internalPort: nextPort,
        hmrPublicPort: disableProxy ? undefined : wsPort,
        watchSources,
        signal: shutdownController?.signal,
        logger,
      });
      viteClose = tanstackHandle.close;

      // Vite is now ready - start the proxy so it can forward requests to Vite
      if (!disableProxy) {
        try {
          wsHandle = await startWebProxy({
            port: wsPort,
            appPort: tanstackHandle.port,
            isDevSsrPriming: tanstackHandle.isSsrPriming,
            reusePort: false,
            logger,
          });
        } catch (error) {
          logger.error(
            `Could not start the development proxy on port ${String(wsPort)}`,
            parseError(error),
            { internalPort: tanstackHandle.port },
          );
          shutdown(1);
          return new Promise<never>(() => {
            /* Shutdown closes Vite and exits. */
          });
        }
      }

      tanstackHandle.reportReady();
      startWhopListener();

      // Seeds, generators and scheduled tasks took the processor from the first
      // page for over a minute: a restarted server answers first, then they run.
      const stopped = shutdownController?.signal;
      taskRunnerStartup = (async (): Promise<void> => {
        while (tanstackHandle.isSsrPriming()) {
          await delay(200);
        }
        if (!stopped?.aborted) {
          await startTaskRunner?.(tanstackHandle.dispatchPulse);
        }
      })();

      // Keep the process alive - the Vite/Nitro server runs until SIGINT/SIGTERM
      // oxlint-disable-next-line no-empty-function -- intentional infinite wait; server runs until SIGINT/SIGTERM
      return new Promise<never>(() => {
        /* intentional: keep alive until signal */
      });
    }

    // --- Next.js mode: spawn via the next-app seam ---
    const { startNextDev } = await import("../frameworks/next-app/dev-server");
    nextController = startNextDev({
      internalPort: nextPort,
      publicPort: port,
      disableProxy,
      profile,
      activePidFile: DevRepository.activePidFile,
      isShuttingDown: (): boolean => DevRepository.shuttingDown,
      onExit: (code): void => {
        shutdown(code === 0 ? 0 : 1);
      },
      logger,
    });

    startWhopListener();
    taskRunnerStartup = startTaskRunner?.();

    // Keep the process alive indefinitely
    return await new Promise<never>(() => {
      // This promise never resolves
      // The only way out is through signal handlers
    });
  }

  /**
   * Start the unified task runner with filtered tasks for development
   */
  private static async startUnifiedTaskRunner(
    locale: CountryLanguage,
    logger: EndpointLogger,
    data: DevRequestOutput,
    signal: AbortSignal,
    dispatchDevPulse?: DevPulseDispatch,
  ): Promise<void> {
    try {
      // Load only task runners (cron tasks are dispatched from Postgres by pulse)
      const { taskRunners } = await import("@/generated/tasks/runners");

      // Filter tasks for development environment
      const devTasks = DevRepository.filterTasksForDevelopment(
        taskRunners,
        data,
        logger,
      );

      logger.debug("Loading task runners for development", {
        totalAvailable: taskRunners.length,
        filteredForDev: devTasks.length,
        taskNames: devTasks.map((t) => t.name),
      });

      // Set environment to development
      UnifiedTaskRunnerRepository.environment = "development";
      // All sites share the database: the home site's server is the main node.
      UnifiedTaskRunnerRepository.standby = sideSite() !== undefined;

      // Start the task runner with filtered tasks
      const startResult = UnifiedTaskRunnerRepository.start(
        devTasks,
        signal,
        locale,
        logger,
        data.framework !== ServerFramework.TANSTACK,
        dispatchDevPulse,
      );

      if (startResult.success) {
        logger.debug("Unified task runner started successfully", {
          environment: "development",
          supportsTaskRunners: true,
          taskCount: devTasks.length,
          taskNames: devTasks.map((t) => t.name),
        });
      } else {
        logger.error("Failed to start unified task runner", {
          message: startResult.message,
          errorCode: startResult.errorType.errorCode,
        });
      }
    } catch (error) {
      const errorMsg = parseError(error).message;
      logger.error("Task runner initialization failed", {
        error: errorMsg,
      });
      // Don't throw - just log the error and continue
    }
  }

  /**
   * Filter tasks that are appropriate for development environment
   */
  private static filterTasksForDevelopment(
    allTasks: Task[],
    data: DevRequestOutput,
    logger: EndpointLogger,
  ): Task[] {
    const filtered = allTasks.filter((task) => {
      if (
        DEV_WATCHER_TASK_NAME === task.name &&
        (data.skipGeneratorWatcher || !data.watch)
      ) {
        // Without source watch the instance serves a fixed code state: it
        // must not rewrite generated files in a tree other agents edit.
        logger.debug(
          "Skipping generator watcher (disabled by skipGeneratorWatcher or watch=false)",
        );
        return false;
      }

      // Only include tasks that are enabled and appropriate for development
      if (!task.enabled) {
        logger.debug(`Skipping disabled task: ${task.name}`);
        return false;
      }

      return true;
    });

    logger.debug("Task filtering completed", {
      original: allTasks.length,
      filtered: filtered.length,
      skipped: allTasks.length - filtered.length,
    });

    return filtered;
  }
}
