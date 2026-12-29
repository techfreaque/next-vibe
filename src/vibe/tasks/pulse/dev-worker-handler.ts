import "server-only";

import { defineHandler } from "h3";

import { defaultLocale } from "../../core/i18n/core/config";
import { drainBackgroundWork } from "../../core/utils/background-work";
import { createEndpointLogger } from "../../logger/server";
import { DEV_VITE_SHUTDOWN_GRACE_MS } from "../../platforms/web/pid";
import { RunningTaskRegistry } from "../watchdog/registry";
import {
  DEV_PULSE_DRAIN_HEADER,
  DEV_PULSE_TOKEN_ENV,
  DEV_PULSE_TOKEN_HEADER,
  DEV_PULSE_WORKER_HEADER,
  devPulseInput,
} from "./dev-dispatch";

interface DevPulseWorkerState {
  drain: AbortController;
  pulses: Set<Promise<Response>>;
  recovery?: Promise<number>;
}

declare global {
  // Captured by calls from every HMR generation in this renderer.
  var __vibeDevPulseWorkerState: DevPulseWorkerState | undefined;
}

export default defineHandler(async ({ req }) => {
  const token = process.env[DEV_PULSE_TOKEN_ENV];
  if (!token || req.headers.get(DEV_PULSE_TOKEN_HEADER) !== token) {
    return new Response(null, { status: 404 });
  }
  if (
    req.method !== "POST" ||
    req.headers.get(DEV_PULSE_WORKER_HEADER) !== String(process.pid)
  ) {
    return new Response(null, { status: 409 });
  }
  const state = (globalThis.__vibeDevPulseWorkerState ??= {
    drain: new AbortController(),
    pulses: new Set(),
  });
  if (req.headers.get(DEV_PULSE_DRAIN_HEADER) === "1") {
    state.drain.abort();
    if (state.pulses.size > 0) {
      createEndpointLogger(false, defaultLocale).info(
        "TanStack scheduler draining",
        {
          workerPid: process.pid,
          activeTasks: RunningTaskRegistry.describeRunning(),
          pulses: state.pulses.size,
        },
      );
    }
    await Promise.allSettled(state.pulses);
    const settled = await drainBackgroundWork(DEV_VITE_SHUTDOWN_GRACE_MS);
    return new Response(null, { status: settled ? 204 : 503 });
  }

  const input = devPulseInput.safeParse(
    await req.json().catch(() => undefined),
  );
  if (!input.success) {
    return new Response(null, { status: 400 });
  }
  if (state.drain.signal.aborted) {
    return new Response(null, { status: 503 });
  }
  const pulse = (async (): Promise<Response> => {
    const { PulseHealthRepository } = await import("./repository");
    const { systemLocale, overdueMs } = input.data;
    const logger = createEndpointLogger(false, systemLocale);
    state.recovery ??= Promise.all([
      import("../watchdog/repository"),
      import("../unified-runner/repository"),
    ])
      .then(([{ TaskWatchdogRepository }, { UnifiedTaskRunnerRepository }]) =>
        TaskWatchdogRepository.recoverOrphanedRuns(
          UnifiedTaskRunnerRepository.CRON_SYSTEM_USER,
          logger,
        ),
      )
      .catch((error: Error) => {
        state.recovery = undefined;
        return Promise.reject(error);
      });
    await state.recovery;
    const result = await PulseHealthRepository.executePulse(
      { systemLocale, overdueMs, drainSignal: state.drain.signal },
      logger,
      systemLocale,
    );
    return result.success
      ? Response.json(result.data.summary)
      : new Response(result.message, { status: 500 });
  })();
  state.pulses.add(pulse);
  try {
    return await pulse;
  } finally {
    state.pulses.delete(pulse);
  }
});
