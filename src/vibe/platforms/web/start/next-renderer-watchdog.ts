import type { ChildProcess } from "node:child_process";

import { parseError } from "../../../core/utils/parse-error";
import type { EndpointLogger } from "../../../logger/types";

const PROBE_INTERVAL_MS = 10_000;
const PROBE_TIMEOUT_MS = 5_000;
const MISSES_BEFORE_RESTART = 3;
const MAX_BUN_TIMER_LAG_MS = 2_000;

interface NextRendererWatchdogOptions {
  child: Pick<ChildProcess, "pid" | "killed">;
  signalChild: (signal: NodeJS.Signals) => boolean;
  nextPort: number;
  startupGraceMs: number;
  isCurrent: () => boolean;
  summarizeInFlight: () => string;
  /**
   * Wall clock of the renderer's last answer to any proxied request. A probe
   * that times out while other requests are still being answered measures
   * load, not a hung renderer: killing it would drop every in-flight render
   * and the AI turns it runs (S2 2026-12-08 06:20:16, 362 requests in flight).
   */
  lastUpstreamResponseAt: () => number;
  logger: EndpointLogger;
  intervalMs?: number;
  probeTimeoutMs?: number;
}

type RendererProbeResult =
  | { ready: true }
  | { ready: false; probeFailure: "http-status"; probeStatus: number }
  | {
      ready: false;
      probeFailure: "deadline" | "transport-error";
      probeFailurePhase: "headers" | "body";
    };

async function probeRenderer(
  port: number,
  timeoutMs: number,
): Promise<RendererProbeResult> {
  const signal = AbortSignal.timeout(timeoutMs);
  let probeFailurePhase: "headers" | "body" = "headers";
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- probe the private renderer port independently of the Bun proxy
    const response = await fetch(`http://127.0.0.1:${port}/robots.txt`, {
      method: "GET",
      redirect: "manual",
      signal,
    });
    if (response.status !== 200) {
      await response.body?.cancel().catch(() => undefined);
      return {
        ready: false,
        probeFailure: "http-status",
        probeStatus: response.status,
      };
    }
    probeFailurePhase = "body";
    await response.text();
    return { ready: true };
  } catch {
    return {
      ready: false,
      probeFailure: signal.aborted ? "deadline" : "transport-error",
      probeFailurePhase,
    };
  }
}

export class NextRendererWatchdog {
  private readonly timer: ReturnType<typeof setInterval>;
  private readonly intervalMs: number;
  private readonly probeTimeoutMs: number;
  private readonly graceUntil: number;
  private lastTickAt = performance.now();
  private probing = false;
  private ready: boolean | undefined;
  private stopped = false;
  private misses = 0;
  private slowUnderLoadReported = false;
  private killedByWatchdog = false;

  constructor(private readonly options: NextRendererWatchdogOptions) {
    this.intervalMs = options.intervalMs ?? PROBE_INTERVAL_MS;
    this.probeTimeoutMs = options.probeTimeoutMs ?? PROBE_TIMEOUT_MS;
    this.graceUntil = this.lastTickAt + options.startupGraceMs;
    this.timer = setInterval(() => {
      void this.check();
    }, this.intervalMs);
  }

  markStarted(): void {
    this.ready ??= true;
  }

  isReady(): boolean {
    return this.ready === true && this.canCheck();
  }

  wasKilled(): boolean {
    return this.killedByWatchdog;
  }

  stop(): void {
    this.stopped = true;
    clearInterval(this.timer);
  }

  private canCheck(): boolean {
    return (
      !this.stopped && !this.options.child.killed && this.options.isCurrent()
    );
  }

  private async check(): Promise<void> {
    const now = performance.now();
    const timerLagMs = now - this.lastTickAt - this.intervalMs;
    this.lastTickAt = now;
    if (timerLagMs > MAX_BUN_TIMER_LAG_MS) {
      this.misses = 0;
      return;
    }
    if (now < this.graceUntil || this.probing || !this.canCheck()) {
      return;
    }

    this.probing = true;
    const probeStartedAt = Date.now();
    const { ready, ...probeEvidence } = await probeRenderer(
      this.options.nextPort,
      this.probeTimeoutMs,
    );
    this.probing = false;
    if (!this.canCheck()) {
      return;
    }
    // A late timeout can be caused by Bun's own event loop stalling.
    if (
      !ready &&
      performance.now() - now > this.probeTimeoutMs + MAX_BUN_TIMER_LAG_MS
    ) {
      this.misses = 0;
      return;
    }

    this.ready = ready;
    const { child, logger, nextPort } = this.options;
    const lastAnswerAt = this.options.lastUpstreamResponseAt();
    if (!ready && lastAnswerAt >= probeStartedAt) {
      // Alive but saturated: the probe queued behind other renders.
      this.misses = 0;
      if (!this.slowUnderLoadReported) {
        this.slowUnderLoadReported = true;
        logger.warn(
          "[Start] Next.js renderer probe failed while it kept answering requests",
          {
            pid: child.pid,
            nextPort,
            probeTimeoutMs: this.probeTimeoutMs,
            ...probeEvidence,
            lastAnswerAfterProbeStartMs: lastAnswerAt - probeStartedAt,
            inFlightPaths: this.options.summarizeInFlight(),
          },
        );
      }
      return;
    }
    if (ready) {
      this.slowUnderLoadReported = false;
    }
    this.misses = ready ? 0 : this.misses + 1;
    if (this.misses < MISSES_BEFORE_RESTART) {
      return;
    }

    logger.error(
      "[Start] Next.js renderer missed three probes. Restarting child.",
      {
        pid: child.pid,
        nextPort,
        ...probeEvidence,
        inFlightPaths: this.options.summarizeInFlight(),
        lastAnswerAgoMs: lastAnswerAt > 0 ? Date.now() - lastAnswerAt : null,
      },
    );
    try {
      // A stalled JS loop cannot run Next's SIGTERM drain handler.
      this.killedByWatchdog = this.options.signalChild("SIGKILL");
    } catch (error) {
      logger.error("[Start] Failed to kill the unresponsive Next.js child", {
        pid: child.pid,
        error: parseError(error).message,
      });
    }
    if (this.killedByWatchdog) {
      this.stop();
    }
  }
}
