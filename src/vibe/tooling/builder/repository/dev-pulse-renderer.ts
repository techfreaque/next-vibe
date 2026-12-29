import type { RunnerManager, RunnerMessageListener } from "env-runner";
import type { Connect, DevEnvironment, ViteDevServer } from "vite";
import { z } from "zod";

import {
  isProcessLive,
  processIdentity,
} from "../../../agent/ai-stream/providers/native-agent/supervision/process-identity";
import {
  DEV_PULSE_BARRIER,
  DEV_PULSE_DRAIN_HEADER,
  DEV_PULSE_PATH,
  DEV_PULSE_TOKEN_HEADER,
  DEV_PULSE_WORKER_HEADER,
  type DevPulseDispatch,
  type DevPulseInput,
  devPulseSummary,
} from "../../../tasks/pulse/dev-dispatch";

interface PulseEnvironment extends DevEnvironment {
  dispatchFetch: (request: Request) => Promise<Response>;
  devServer: Pick<RunnerManager, "sendMessage" | "onMessage" | "offMessage">;
}

function isPulseEnvironment(
  env: DevEnvironment | undefined,
): env is PulseEnvironment {
  return (
    env !== undefined &&
    "dispatchFetch" in env &&
    typeof env.dispatchFetch === "function" &&
    "devServer" in env &&
    typeof env.devServer === "object" &&
    env.devServer !== null &&
    "onMessage" in env.devServer &&
    typeof env.devServer.onMessage === "function" &&
    "offMessage" in env.devServer &&
    typeof env.devServer.offMessage === "function" &&
    "sendMessage" in env.devServer &&
    typeof env.devServer.sendMessage === "function"
  );
}

const barrierReply = z.object({
  event: z.literal(DEV_PULSE_BARRIER),
  data: z.object({
    id: z.string(),
    pid: z.number().int().positive().nullable(),
  }),
});

export function createDevPulseRenderer(
  server: ViteDevServer,
  token: string,
  flushReloads: () => void,
): { dispatch: DevPulseDispatch; drain: () => Promise<void> } {
  const env = server.environments.nitro;
  let admittedWorker: { pid: number; identity: string } | undefined;
  const admission = new AbortController();

  function request(pid: number, input?: DevPulseInput): Request {
    return new Request(`http://localhost${DEV_PULSE_PATH}`, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        [DEV_PULSE_TOKEN_HEADER]: token,
        [DEV_PULSE_WORKER_HEADER]: String(pid),
        ...(input ? {} : { [DEV_PULSE_DRAIN_HEADER]: "1" }),
      },
      body: input ? JSON.stringify(input) : undefined,
    });
  }

  return {
    async dispatch(input) {
      if (!isPulseEnvironment(env) || admission.signal.aborted) {
        return Promise.reject(
          new Error("The TanStack scheduler renderer is unavailable"),
        );
      }
      flushReloads();
      const worker = env.devServer;
      const id = crypto.randomUUID();
      const ready = Promise.withResolvers<number | null>();
      const onMessage: RunnerMessageListener = (message): void => {
        const reply = barrierReply.safeParse(message);
        if (reply.success && reply.data.data.id === id) {
          ready.resolve(reply.data.data.pid);
        }
      };
      // The reload and barrier share an ordered IPC channel; fetch is separate.
      worker.onMessage(onMessage);
      const skip = (): void => ready.resolve(null);
      admission.signal.addEventListener("abort", skip, { once: true });
      const timeout = setTimeout(skip, 120_000);
      const pid = await (async (): Promise<number | null> => {
        try {
          worker.sendMessage({
            type: "custom",
            event: DEV_PULSE_BARRIER,
            data: { id },
          });
          return await ready.promise;
        } finally {
          clearTimeout(timeout);
          admission.signal.removeEventListener("abort", skip);
          worker.offMessage(onMessage);
        }
      })();
      if (pid === null || admission.signal.aborted) {
        return Promise.reject(
          new Error(
            "The TanStack scheduler renderer has not accepted its reload",
          ),
        );
      }
      admittedWorker = { pid, identity: processIdentity(pid) };
      const response = await env.dispatchFetch(request(pid, input));
      if (!response.ok) {
        await response.body?.cancel();
        return Promise.reject(
          new Error(
            `The TanStack scheduler pulse failed (HTTP ${String(response.status)})`,
          ),
        );
      }
      return devPulseSummary.parse(await response.json());
    },
    async drain() {
      admission.abort();
      const worker = admittedWorker;
      if (
        !worker ||
        !isPulseEnvironment(env) ||
        !isProcessLive(worker.identity)
      ) {
        return undefined;
      }
      try {
        const response = await env.dispatchFetch(request(worker.pid));
        if (response.status !== 204) {
          await response.body?.cancel();
          if (!isProcessLive(worker.identity)) {
            return undefined;
          }
          return Promise.reject(
            new Error(
              `TanStack scheduler worker ${String(worker.pid)} did not acknowledge drain (HTTP ${String(response.status)})`,
            ),
          );
        }
      } catch (error) {
        // A transport failure alone cannot prove the worker stopped.
        if (isProcessLive(worker.identity)) {
          return Promise.reject(error);
        }
      }
      return undefined;
    },
  };
}

export const blockPublicDevPulse: Connect.NextHandleFunction = (
  req,
  res,
  next,
): void => {
  if (
    req.url?.split("?", 1)[0] === DEV_PULSE_PATH ||
    req.headers[DEV_PULSE_TOKEN_HEADER]
  ) {
    res.statusCode = 404;
    res.end();
    return;
  }
  next();
};

function detachStandaloneListener(
  signal: string | symbol,
  listener: NodeJS.SignalsListener,
): void {
  if (
    (signal === "SIGINT" && listener.name === "onSigint") ||
    (signal === "SIGTERM" && listener.name === "parentSigtermCallback")
  ) {
    queueMicrotask(() => process.off(signal, listener));
  }
}

/** Vite and Nitro install exit callbacks for their standalone CLI lifecycle. */
export function ownDevServerSignals(): () => void {
  process.on("newListener", detachStandaloneListener);
  return (): void => {
    process.off("newListener", detachStandaloneListener);
  };
}
