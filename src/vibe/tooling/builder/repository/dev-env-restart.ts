/**
 * Replaces the whole dev server when a value in `.env` changes.
 *
 * Vite's own restart keeps the plugin instances, and Nitro's context refuses
 * to initialize twice: it would be left with a closed worker. So the running
 * server is closed and a fresh one starts on the same port.
 */

import type { Plugin, ViteDevServer } from "vite";

import {
  type BoundedRestartStartResult,
  runBoundedRestart,
} from "./dev-hmr-stability";
import { applyEnvFileChanges, hasEnvFileChanges } from "./env-file-reload";

const FAILED_START_RETRY_MS = 15_000;
const ENV_POLL_MS = 500;

/** Vite prints this for every write to an env file, also without a restart. */
export function isViteEnvRestartNotice(message: string): boolean {
  return /\.env\S* changed, restarting server\.\.\./.test(message);
}

/** After a failed start no server watches `.env`: look at the file itself. */
async function nextStartAttempt(isShuttingDown: () => boolean): Promise<void> {
  const retryAt = Date.now() + FAILED_START_RETRY_MS;
  while (Date.now() < retryAt && !hasEnvFileChanges() && !isShuttingDown()) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, ENV_POLL_MS);
    });
  }
}

export function envRestartPlugin(options: {
  /** The server this plugin belongs to was closed by someone else. */
  isClosed: () => boolean;
  isShuttingDown: () => boolean;
  /** Work that must end first. Closing has a deadline, this has none. */
  beforeClose?: () => Promise<void>;
  closeServer: (server: ViteDevServer) => Promise<void>;
  startReplacement: (
    port: number | undefined,
  ) => Promise<BoundedRestartStartResult>;
  /** Marks the server as restarting until the returned function is called. */
  beginRestart?: () => (() => void) | undefined;
  log: (message: string) => void;
  warn: (message: string) => void;
  error: (message: string) => void;
}): Plugin {
  const { isShuttingDown, log, warn, error } = options;
  return {
    name: "env-restart",
    configureServer(server) {
      const replaceServer = async (): Promise<void> => {
        if (!hasEnvFileChanges()) {
          log("[env-reload] .env saved, no value changed: no restart");
          return;
        }
        log("[env-reload] .env changed, restarting the dev server");
        const address = server.httpServer?.address();
        const port =
          address && typeof address !== "string" ? address.port : undefined;
        const urls = server.resolvedUrls;
        await options.beforeClose?.();
        let closed = false;
        for (;;) {
          const endRestart = options.beginRestart?.();
          let failure: string;
          try {
            const outcome = await runBoundedRestart({
              isAborted: () =>
                isShuttingDown() || (!closed && options.isClosed()),
              closePrevious: async () => {
                if (!closed) {
                  closed = true;
                  await options.closeServer(server);
                }
              },
              onCloseTimeout: (timeoutMs) => {
                warn(
                  `[env-reload] the old server did not close within ${String(timeoutMs)} ms, starting the new one`,
                );
              },
              onCloseError: (closeError) => {
                error(
                  `[env-reload] the old server failed to close: ${closeError.message}`,
                );
              },
              prepareReplacement: () => {
                log(
                  `[env-reload] applied ${String(applyEnvFileChanges().length)} changed .env key(s)`,
                );
              },
              startReplacement: () => options.startReplacement(port),
            });
            if (outcome.status === "aborted") {
              return;
            }
            if (outcome.status === "restarted") {
              // Vite compares the URLs of the original server after this
              // callback, and closing it cleared them.
              server.resolvedUrls = urls;
              outcome.reportReady();
              return;
            }
            if (isShuttingDown()) {
              return;
            }
            failure = outcome.message;
          } finally {
            endRestart?.();
          }
          error(
            `[env-reload] the dev server could not start again: ${failure}. The process keeps running and tries again on the next save of .env, or in ${String(FAILED_START_RETRY_MS / 1000)} s.`,
          );
          await nextStartAttempt(isShuttingDown);
        }
      };
      let restart: Promise<void> | undefined;
      server.restart = (): Promise<void> =>
        (restart ??= replaceServer().finally(() => {
          restart = undefined;
        }));

      // A save while this server was starting reached no watcher.
      const catchUp = (): void => {
        if (server.httpServer?.listening && hasEnvFileChanges()) {
          server.restart().catch((restartError: Error) => {
            error(`[env-reload] restart failed: ${restartError.message}`);
          });
        }
      };
      server.httpServer?.once("listening", catchUp);
      server.watcher.once("ready", catchUp);
    },
  };
}
