/**
 * Worker-thread PGlite host for the dev server.
 *
 * PGlite runs every statement as synchronous WASM, and the wire proxy answers
 * each statement of a transaction as one event-loop turn. Hosted on the dev
 * server's main thread (Vite, the WS server, task runners, GC of a 5 GB
 * heap), every statement waited for whatever that thread ran at the time:
 * in-transaction queries flipped between 0.2 ms and 25-45 ms and DB-heavy
 * tests hit bun's 5 s limit (2026-12-18). This worker owns the port, the
 * engine and the heartbeat on its own event loop; the main thread is a
 * loopback client like every other process.
 *
 * Protocol (see client.ts `hostPgliteInWorker`):
 *   main → worker: `{ type: "stop", reason }`
 *   worker → main: `ready` | `client` (a live host owns the port) |
 *                  `failed` | `stopped` (schemas in pglite-host.ts)
 */

import { parentPort, workerData } from "node:worker_threads";

import type { PGlite } from "@electric-sql/pglite";

import {
  claimPgliteHostPort,
  openPgliteForHost,
  schedulePgliteAnalyze,
  stopPgliteAnalyze,
} from "./pglite-engine";
import {
  type PgliteWorkerCommand,
  pgliteWorkerCommandSchema,
  pgliteWorkerDataSchema,
  type PgliteWorkerEvent,
  startHostHeartbeat,
} from "./pglite-host";
import { servePgliteOn, stopServingPglite } from "./pglite-server";

async function host(): Promise<void> {
  const workerPort = parentPort;
  if (!workerPort) {
    return;
  }
  const post = (event: PgliteWorkerEvent): void => {
    // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
    workerPort.postMessage(event);
  };
  const data = pgliteWorkerDataSchema.parse(workerData);
  const { claimed, tookOver } = await claimPgliteHostPort(
    data.port,
    data.stateDir,
    true,
    data.olderStateDir,
  );
  if (!claimed) {
    post({ type: "client" });
    workerPort.close();
    return;
  }

  let engine: PGlite | undefined;
  try {
    engine = await openPgliteForHost(
      data.resolvedUrl,
      data.selfHeal && !tookOver,
    );
  } catch (error) {
    try {
      await engine?.close();
    } finally {
      claimed.release();
    }
    const failure = error instanceof Error ? error : new Error(String(error));
    post({ type: "failed", message: failure.message, stack: failure.stack });
    workerPort.close();
    return;
  }

  const served = engine;
  let current: PGlite | undefined = served;
  servePgliteOn(claimed, served);
  const stopHeartbeat = startHostHeartbeat(data.stateDir, data.port, true);
  void schedulePgliteAnalyze(served, () => current === served);

  const stepDown = async (reason: string): Promise<void> => {
    const startedAt = Date.now();
    try {
      await stopServingPglite(async () => {
        try {
          await served.exec("CHECKPOINT");
        } finally {
          await served.close();
        }
      });
    } catch (error) {
      const failure = error instanceof Error ? error : new Error(String(error));
      post({
        type: "failed",
        message: `Step-down (${reason}) failed: ${failure.message}`,
        stack: failure.stack,
      });
    }
    stopHeartbeat();
    post({ type: "stopped", elapsedMs: Date.now() - startedAt });
    workerPort.close();
  };

  workerPort.on("message", (message: PgliteWorkerCommand) => {
    const command = pgliteWorkerCommandSchema.safeParse(message);
    if (!command.success) {
      return;
    }
    current = undefined;
    stopPgliteAnalyze();
    void stepDown(command.data.reason);
  });

  post({ type: "ready", tookOver });
}

void host().catch((error: Error) => {
  const failed: PgliteWorkerEvent = {
    type: "failed",
    message: error.message,
    stack: error.stack,
  };
  // oxlint-disable-next-line unicorn/require-post-message-target-origin -- This is a node:worker_threads MessagePort.
  parentPort?.postMessage(failed);
  parentPort?.close();
});
