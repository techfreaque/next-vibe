/**
 * A dev server in its own process for dev-env-restart.test.ts: the CLI's and
 * the server's error handlers, the proxy, and a Vite server with the plugins
 * that take part in an `.env` restart. Its working directory is a temporary
 * folder that holds the `.env` and the served modules.
 */

import { createServer, type ViteDevServer } from "vite";

import { createEndpointLogger } from "../../../logger/server";
import {
  setupGlobalErrorHandlers,
  setupServerErrorHandlers,
} from "../../../platforms/cli/runtime/execution-errors";
import {
  beginRendererRestart,
  handleHttpProxy,
} from "../../../realtime/server/http-proxy";
import { envRestartPlugin, isViteEnvRestartNotice } from "./dev-env-restart";
import type { BoundedRestartStartResult } from "./dev-hmr-stability";
import { createDevTransformRecovery } from "./dev-transform-recovery";
import { snapshotEnvFile } from "./env-file-reload";

const say = (message: string): void => {
  process.stdout.write(`${message}\n`);
};
const logger = createEndpointLogger(false, "en-US");
setupGlobalErrorHandlers(logger);
setupServerErrorHandlers({ logger, label: "[Dev]", exitCode: 1 });

let starts = 0;
let internalPort = 0;

async function start(port: number): Promise<BoundedRestartStartResult> {
  snapshotEnvFile();
  if (process.env["FIXTURE_FAIL"] === "yes") {
    return { success: false, message: "FIXTURE_FAIL is set" };
  }
  const recovery = createDevTransformRecovery();
  let closed = false;
  const server: ViteDevServer = await createServer({
    configFile: false,
    root: process.cwd(),
    appType: "custom",
    optimizeDeps: { noDiscovery: true },
    customLogger: {
      hasWarned: false,
      info: (message) => {
        if (!isViteEnvRestartNotice(message)) {
          say(message);
        }
      },
      warn: say,
      warnOnce: say,
      error: say,
      clearScreen: () => undefined,
      hasErrorLogged: () => false,
    },
    plugins: [
      {
        name: "slow-modules",
        enforce: "pre",
        configureServer(srv) {
          recovery.track(srv.environments.client);
        },
        // The close must also catch requests whose URL has no module node yet:
        // looking one of those up again rejects (dev-transform-recovery.ts).
        async resolveId(id) {
          if (id.includes("/module-")) {
            await Bun.sleep(700);
          }
        },
        async transform(code, id) {
          if (!id.includes("/module-")) {
            return undefined;
          }
          await Bun.sleep(700);
          return code.replace("ENV_VALUE", process.env["FIXTURE_VALUE"] ?? "");
        },
      },
      envRestartPlugin({
        isClosed: () => closed,
        isShuttingDown: () => false,
        closeServer: async (srv) => {
          closed = true;
          const closing = srv.close();
          const http = srv.httpServer;
          if (http && "closeAllConnections" in http) {
            http.closeAllConnections();
          }
          await closing;
        },
        startReplacement: (boundPort) => start(boundPort ?? internalPort),
        beginRestart: beginRendererRestart,
        log: say,
        warn: say,
        error: say,
      }),
    ],
  });
  await new Promise<void>((resolve) => {
    server.httpServer?.once("listening", resolve);
    server.httpServer?.listen(port, "127.0.0.1");
  });
  const address = server.httpServer?.address();
  internalPort =
    address && typeof address !== "string" ? address.port : internalPort;
  starts++;
  return {
    success: true,
    reportReady: () => {
      say(`READY ${String(starts)}`);
    },
  };
}

async function main(): Promise<void> {
  const first = await start(0);
  const proxy = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    idleTimeout: 60,
    fetch: (request) => {
      // A rejection no caller handles must be reported, not end the process.
      if (request.url.endsWith("/stray-rejection")) {
        void Promise.reject(new Error("stray fixture rejection"));
        return new Response("rejected");
      }
      return handleHttpProxy(request, {
        nextPort: internalPort,
        logger,
        isShuttingDown: () => false,
      });
    },
  });
  say(`PROXY ${String(proxy.port)}`);
  if (first.success) {
    first.reportReady();
  }
}

void main();
