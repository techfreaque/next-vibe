import type { Instrumentation } from "next";

import { REQUEST_ID_HEADER_NAME } from "@/env/constants";
import { routerStateRequestEvidence } from "@/vibe/platforms/web/router-state-request-evidence";
import { readEdgeRequestId } from "@/vibe/realtime/core/proxy-timing";

/**
 * Persist server render errors to the error log.
 *
 * Production React replaces a Server Components render error with the opaque
 * "Minified React error #441" on the client; only its digest reaches the
 * browser error report. The real message and stack exist only here, on the
 * server, and used to live only in docker stdout (lost on every restart).
 * Logging them with the same digest makes the client report traceable.
 * An exception escaping an API route (for example during module loading)
 * can bypass endpointsHandler entirely. Record the route template and the
 * proxy's incoming request ID, which is absent from such a 500 response.
 */
const PIPE_DISCONNECT_CODES = new Set([
  "ECONNRESET",
  "EPIPE",
  "ERR_STREAM_PREMATURE_CLOSE",
]);

function isClientPipeDisconnect(error: Error): boolean {
  if (error.message !== "failed to pipe response") {
    return false;
  }
  let current: Error | undefined = error;
  for (let depth = 0; depth < 4 && current; depth++) {
    const nextCause: Error | undefined =
      current.cause instanceof Error ? current.cause : undefined;
    if (!nextCause) {
      break;
    }
    const code = "code" in nextCause ? nextCause.code : undefined;
    if (
      (typeof code === "string" && PIPE_DISCONNECT_CODES.has(code)) ||
      nextCause.message === "aborted"
    ) {
      return true;
    }
    current = nextCause;
  }
  return false;
}

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env["NEXT_RUNTIME"] !== "nodejs") {
    return;
  }
  const { createEndpointLogger } = await import("@/vibe/logger/server");
  const { defaultLocale } = await import("@/vibe/core/i18n/core/config");
  const logger = createEndpointLogger(false, defaultLocale);
  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : null;
  if (context.routeType === "route") {
    const forwardedRequestId = request.headers[REQUEST_ID_HEADER_NAME];
    const requestId = readEdgeRequestId(
      typeof forwardedRequestId === "string" ? forwardedRequestId : undefined,
    );
    const meta = {
      requestId,
      digest,
      method: request.method,
      routePath: context.routePath,
      routerKind: context.routerKind,
    };
    if (error instanceof Error && isClientPipeDisconnect(error)) {
      logger.info(
        "[Next] Client disconnected while piping route response",
        meta,
      );
      return;
    }
    logger.error(
      "API Error: Next route threw outside endpoint handling",
      error instanceof Error ? error : String(error),
      meta,
    );
    return;
  }
  const routerStateEvidence = routerStateRequestEvidence(
    error instanceof Error ? error.message : String(error),
    request.headers,
  );
  logger.error(
    "[Next] Server render error",
    error instanceof Error ? error : String(error),
    {
      digest,
      path: request.path,
      method: request.method,
      routePath: context.routePath,
      routeType: context.routeType,
      renderSource: context.renderSource ?? null,
      routerStateRequestEvidence: routerStateEvidence && {
        ...routerStateEvidence,
      },
    },
  );
};

/**
 * Stop accepting NEW connections on every listening server in this process
 * (Next's HTTP server). In-flight requests and open streams continue; Caddy
 * gets "connection refused" for new requests and retries them on the peer
 * node (lb_policy first), exactly like a stopped container, while this
 * process keeps running its AI loops to completion.
 *
 * On Bun (`vibe start`) the servers come from the listener registry its
 * preload fills (platforms/web/start/renderer-listeners.preload.ts): Bun has
 * no active-handle list. Node (`vibe dev` with Next) still uses that list.
 */
async function closeListeningServers(): Promise<number> {
  const { closeRecordedListeners } =
    await import("@/vibe/platforms/web/start/renderer-listeners");
  const recorded = closeRecordedListeners();
  if (recorded !== null) {
    return recorded;
  }
  const { Server } = await import("node:net");
  let closed = 0;
  for (const handle of process._getActiveHandles?.() ?? []) {
    if (handle instanceof Server && handle.listening) {
      handle.close();
      closed++;
    }
  }
  return closed;
}

/**
 * Next.js server-init hook (runs once in the Node server runtime).
 *
 * 1. DEPLOY DRAIN STATUS: while `scripts/ha-node-drain.sh` has asked this node
 *    to drain (see platforms/web/drain.ts), report the in-flight AI loops, AI
 *    runs (loop + finalization) and async tool tasks of this process, so the
 *    deploy recreates the container only once they reached 0.
 *
 * 2. GRACEFUL SHUTDOWN (G1). The `vibe start` server process forwards SIGTERM
 *    to this Next.js child, which runs with NEXT_MANUAL_SIG_HANDLE=true so
 *    Next's own handler (close + exit as soon as no HTTP request is open)
 *    does not cut the detached AI runs. This handler instead:
 *      a. stops accepting new connections (Caddy retries them on the peer),
 *      b. waits for every in-flight loop, run and async task up to
 *         STREAM_DRAIN_TIMEOUT_MS,
 *      c. on timeout aborts the stragglers and waits briefly for their abort
 *         handlers (partial content, credits, streaming state), cancels the
 *         async tasks (CANCELLED, not stuck RUNNING), then exits.
 *
 * Only the Node.js runtime gets this (the edge runtime has no AI loops).
 */
export async function register(): Promise<void> {
  if (process.env["NEXT_RUNTIME"] !== "nodejs") {
    return;
  }

  // Evaluate the debug request logging policy before the first AI request.
  await import("@/vibe/agent/ai-stream/providers/wire/debug-file-logger");

  // Bounded drain window. Long enough for a typical multi-step agent turn to
  // land, short enough that a deploy never stalls. Overridable via env.
  const parsed = Number.parseInt(
    process.env["STREAM_DRAIN_TIMEOUT_MS"] ?? "",
    10,
  );
  const STREAM_DRAIN_TIMEOUT_MS =
    Number.isFinite(parsed) && parsed > 0 ? parsed : 90_000;

  const {
    drainActiveLoops,
    activeLoopCount,
    activeRunCount,
    stopRunsWithoutClaim,
  } = await import("@/vibe/agent/ai-stream/repository/run-state/active-loops");
  const { RunningTaskRegistry } =
    await import("@/vibe/tasks/watchdog/registry");
  const { startDrainWatcher, markProcessEnding } =
    await import("@/vibe/platforms/web/drain");
  const { inFlightRequestCount, oldestInFlightRequest } =
    await import("@/vibe/platforms/web/in-flight-requests");

  startDrainWatcher({
    role: "next",
    counts: () => ({
      loops: activeLoopCount(),
      runs: activeRunCount(),
      tasks: RunningTaskRegistry.size(),
      // Long plain HTTP requests (image generation POST) are work too: a
      // recreate while one runs hands the browser a bare 502.
      http: inFlightRequestCount(),
    }),
    // A run whose thread claim is gone (cancel reap, stale-run reaper, a newer
    // turn) is told to stop; one that ignores that becomes an orphan instead
    // of holding the deploy (prod r1219d 12-19: run 08136018 held S2's drain).
    onDrainStart: () =>
      stopRunsWithoutClaim().then((stopped) => {
        if (stopped > 0) {
          // eslint-disable-next-line no-console
          console.log(
            `[drain] stopped ${String(stopped)} run(s) whose thread claim was gone`,
          );
        }
        return undefined;
      }),
  });

  let draining = false;
  const onSignal = (signal: NodeJS.Signals): void => {
    if (draining) {
      return;
    }
    draining = true;
    markProcessEnding();
    const started = Date.now();
    void closeListeningServers()
      .catch(() => 0)
      .then((closedServers) => {
        // eslint-disable-next-line no-console
        console.log(
          `[shutdown] ${signal} received: closed ${String(closedServers)} listener(s), draining ${String(activeRunCount())} AI run(s), ${String(RunningTaskRegistry.size())} async task(s) (timeout ${String(STREAM_DRAIN_TIMEOUT_MS)}ms)`,
        );
        return drainActiveLoops(
          STREAM_DRAIN_TIMEOUT_MS,
          (remaining) => {
            // eslint-disable-next-line no-console
            console.log(`[shutdown] still draining: ${String(remaining)} busy`);
          },
          () => RunningTaskRegistry.size() + inFlightRequestCount(),
        );
      })
      .then(async (remaining) => {
        if (remaining > 0 && RunningTaskRegistry.cancelAll("server-shutdown")) {
          // Let the cancelled tasks write their CANCELLED rows.
          const deadline = Date.now() + 5000;
          while (RunningTaskRegistry.size() > 0 && Date.now() < deadline) {
            await new Promise<void>((resolve) => {
              setTimeout(resolve, 250);
            });
          }
        }
        const secs = ((Date.now() - started) / 1000).toFixed(1);
        // eslint-disable-next-line no-console
        console.log(
          remaining > 0
            ? `[shutdown] drain window elapsed after ${secs}s: aborted ${String(remaining)} straggler(s), exiting`
            : `[shutdown] all AI work drained cleanly in ${secs}s, exiting`,
        );
        process.exit(0);
      })
      .catch(() => process.exit(0));
  };

  process.once("SIGTERM", () => onSignal("SIGTERM"));
  process.once("SIGINT", () => onSignal("SIGINT"));

  // 3. PROTOTYPE POLLUTION TRIPWIRE (outage 2026-11-29). A polluted
  //    Object.prototype breaks every page render and can inject identity into
  //    any object. The generic handler already refuses every request; here the
  //    renderer stops accepting (the Bun proxy's renderer probe and the HA
  //    readiness check fail, so the edge sends traffic to the peer), drains
  //    and exits, and `vibe start` spawns a clean child.
  const [
    { startPrototypeTripwire },
    { createEndpointLogger },
    { defaultLocale },
  ] = await Promise.all([
    import("@/vibe/core/utils/prototype-guard"),
    import("@/vibe/logger/server"),
    import("@/vibe/core/i18n/core/config"),
  ]);
  const logger = createEndpointLogger(false, defaultLocale);
  // The process heartbeat also finds API media receipts whose owner is gone.
  const [{ persistRunHeartbeat }, { V1MediaRecoveryRepository }] =
    await Promise.all([
      import("@/vibe/core/run-liveness"),
      import("@/v1/shared/media-job-recovery"),
    ]);
  persistRunHeartbeat(
    () => V1MediaRecoveryRepository.sweep(logger),
    (error) => logger.error("[Media] API recovery sweep failed", error),
  );
  startPrototypeTripwire({
    logger,
    onPolluted: () => {
      if (process.env["NODE_ENV"] === "production") {
        onSignal("SIGTERM");
      }
    },
  });

  globalThis.__vibePageCopyFailed = (error): void => {
    logger.warn("[Renderer] Finished pages could not be kept as files", {
      error: error.message.replace(/, open '.*$/, ""),
    });
  };

  // The managed renderer gets this flag at runtime. Build workers do not
  // listen for uncaught exceptions or need the geo table.
  if (process.env["NEXT_MANUAL_SIG_HANDLE"] === "true") {
    // Charges and cost rows an earlier process could not write settle now.
    const { startKeptWrites } = await import("@/vibe/database/kept-writes");
    startKeptWrites();
    void import("@/payment/risk/hold-review/sweep/recover")
      .then(({ recoverWhopHolds }) =>
        recoverWhopHolds("startup", logger, defaultLocale),
      )
      .catch((error: Error) =>
        logger.error("Whop startup hold recovery failed", error),
      );
    // Next's console formatter may omit all frames. Persist the original error
    // through the monitor so the renderer's normal error handling still runs.
    process.on("uncaughtExceptionMonitor", (error, origin) => {
      const code = "code" in error ? error.code : undefined;
      logger.error("[Next] Uncaught renderer exception", error, {
        origin,
        errorCode:
          typeof code === "string" && /^[A-Z_][A-Z0-9_]{0,47}$/.test(code)
            ? code
            : null,
        refusalDetail: {
          rendererUptimeMs: Math.round(process.uptime() * 1000),
          draining,
          activeRuns: activeRunCount(),
          activeHttpRequests: inFlightRequestCount(),
          oldestInFlightRequest: oldestInFlightRequest(),
        },
      });
    });
    // Renderer event-loop stalls: the proxy's lag watchdog sees only its own
    // process. Report admitted stalls with the work in flight and attribute
    // those explained by hypervisor steal to the hosting vendor.
    const [
      { startRendererStallMonitor, stallWorkEvidence, rendererStallReport },
      inFlight,
      { isRendererAdmitted },
      { rendererWarmupDuring },
      { PhaseProfiler, describeStallProfile, stallTimerOccurrence },
      { codeAtBuiltFrames },
      { readHostContainerCpu },
      { HOST_CPU_STEAL_VENDOR_WARNING },
      { loggerEnv },
      { hostBoxLabel },
      { startRendererMemoryCensus },
      { enablePgResultDiagnostics, largePgDispatchesDuring },
    ] = await Promise.all([
      import("@/vibe/platforms/web/renderer-stalls"),
      import("@/vibe/platforms/web/in-flight-requests"),
      import("@/vibe/platforms/web/renderer-admission"),
      import("@/vibe/platforms/web/start/renderer-listeners"),
      import("@/vibe/tasks/watchdog/phase-profiler"),
      import("@/vibe/tasks/watchdog/frame-code"),
      import("@/vibe/platforms/web/start/event-loop-scheduler"),
      import("@/vibe/logger/host-cpu-steal"),
      import("@/vibe/logger/env"),
      import("@/vibe/logger/host-box"),
      import("@/vibe/platforms/web/renderer-memory"),
      import("@/vibe/database/pg-result-diagnostics"),
    ]);
    await startRendererMemoryCensus(
      (census) => logger.info("[Renderer] Memory census", { ...census }),
      (census) =>
        logger.warn(
          "[Renderer] Memory nears the collection budget; past 80 % the renderer spends a core on garbage collection",
          { ...census, box: hostBoxLabel() },
        ),
    );
    // Sample the renderer's JS thread in back-to-back windows (Bun only), so
    // a pause row names the frames that held the loop. Prod 2026-12-18 23:06
    // (S2): a 1.3 s busy pause with +510 MB RSS during an AI turn and two
    // threads renders, and nothing in the row said which code ran.
    PhaseProfiler.startContinuous(logger, { requireTimerStall: true });
    enablePgResultDiagnostics({ dispatchOnly: true });
    startRendererStallMonitor(
      () => inFlight.describeInFlightRequests(),
      (stall, cpu, procfs) => {
        if (draining) {
          return;
        }
        const listening = [...(globalThis.__vibeRendererListeners ?? [])].some(
          (server) => server.listening,
        );
        const admitted = listening && isRendererAdmitted();
        const warmup = rendererWarmupDuring(stall.startedAt, stall.endedAt);
        const largePgDispatches = largePgDispatchesDuring(
          stall.startedAt,
          stall.endedAt,
        );
        const details = {
          stallMs: stall.stallMs,
          stallStartedAt: new Date(stall.startedAt).toISOString(),
          stallEndedAt: new Date(stall.endedAt).toISOString(),
          inFlightAtRecovery: warmup
            ? `${stall.inFlight}; warmup ${warmup}`
            : stall.inFlight,
          rendererUptimeMs: Math.round(process.uptime() * 1000),
        };
        // Close the sampling window that covers the pause, then log the row
        // with the frames that held the loop.
        void (async (): Promise<void> => {
          const [hostContainerCpu, profile] = await Promise.all([
            readHostContainerCpu(stall.startedAt, stall.endedAt),
            PhaseProfiler.flush(stall.startedAt, stall.endedAt).then(() =>
              describeStallProfile(stall.stallMs, stall.startedAt),
            ),
            procfs,
          ]);
          const frames = [
            profile?.timerStallAlignment?.hotFrames,
            profile?.timerStallHotStacks,
            profile?.profiledHotFrames,
          ]
            .filter(Boolean)
            .join("; ");
          const profiled = {
            ...details,
            ...cpu,
            hostContainerCpu,
            ...profile,
            largePgDispatches,
            hotFrameCode: await codeAtBuiltFrames(frames, 4),
          };
          // Only a stall after `vibe start` opened the public proxy held user
          // requests. Before that (boot, warm-up) the node was not admitted.
          const report = rendererStallReport(stall.stallMs, admitted, cpu);
          if (report.kind === "container-log") {
            logger.info("[Renderer] Event loop paused", profiled);
            return;
          }
          // Keep the existing groups, but preserve evidence from each severe
          // pause. A later cold page load can otherwise replace the only
          // retained profile of an earlier registry or request stall.
          const evidence = {
            ...profiled,
            occurrenceEvidence: {
              stallStartedAt: details.stallStartedAt,
              stallMs: stall.stallMs,
              admitted,
              warmup: warmup || null,
              ...stallWorkEvidence(details.inFlightAtRecovery),
              mainThreadCpuMs: cpu.mainThreadCpuMs ?? null,
              // Kernel time and fresh pages tell copying from computing.
              mainThreadSystemCpuMs: cpu.mainThreadSystemCpuMs ?? null,
              minorFaults: cpu.minorFaults,
              mainThreadRunnableMs: cpu.mainThreadRunnableMs ?? null,
              hostCpuStealPct: cpu.hostCpuStealPct ?? null,
              hostCpuWindowMs: cpu.hostCpuWindowMs ?? null,
              hostCpuMinWindowMs: cpu.hostCpuMinWindowMs ?? null,
              mainThreadVcpuStealMs: cpu.mainThreadVcpuStealMs ?? null,
              hostPeakVcpuStealMs: cpu.hostPeakVcpuStealMs ?? null,
              profileEvidence: profile?.profileEvidence ?? null,
              hotFrames: profile?.profiledHotFrames ?? null,
              hotFrameCode: (await codeAtBuiltFrames(frames, 1)) ?? null,
              ...stallTimerOccurrence(profile),
            },
          };
          if (report.kind === "host-steal") {
            logger.warn(HOST_CPU_STEAL_VENDOR_WARNING, {
              ...evidence,
              ...report.steal,
              vendor: loggerEnv.HOST_VENDOR ?? "unknown",
              box: hostBoxLabel(),
              dayUtc: details.stallStartedAt.slice(0, 10),
              lagMs: stall.stallMs,
            });
            return;
          }
          if (report.kind === "stalled") {
            logger.error(
              "[Renderer] Event loop stalled while taking traffic",
              evidence,
            );
            return;
          }
          if (report.kind === "readiness-missed") {
            logger.warn(
              "[Renderer] Event loop paused past the edge readiness deadline",
              evidence,
            );
            return;
          }
          logger.warn(
            "[Renderer] Event loop stalled during boot, before the node took traffic",
            evidence,
          );
        })();
      },
    );
    void import("@/leads/geo/lookup")
      .then(({ geoTableNow }) => geoTableNow(logger))
      .catch((error: Error) => {
        logger.error("Guest geo startup warmup failed", error);
      });
  }
}
