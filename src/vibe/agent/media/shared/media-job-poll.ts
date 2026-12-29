/**
 * How long a media job (video, music, sound effect) is polled.
 *
 * There is no fixed poll count. A job is polled while its provider reports it
 * queued or running; each provider loop ends on the provider's own terminal
 * signals (completed, failed, expired, unknown job, a non-retryable HTTP
 * error). A fixed count gave up on jobs that were only slow: prod 2026-12-19
 * (YcWE37xt_kq9-Hn9) a Venice wan-3-0 video finished after our 10-minute
 * ceiling, Venice billed it and the user never got it.
 *
 * The only remaining bound is a safety net against a provider that reports
 * "running" forever. Reaching it is a failure the caller logs as an error
 * with the provider's last status, never a silent give-up.
 */

import { MEDIA_JOB_SAFETY_BOUND_MS } from "./media-job-bound";
import { pollDelay } from "./poll-delay";
import { extractHeaderRequestId } from "./provider-job-id";

export { MEDIA_JOB_SAFETY_BOUND_MS };

export class MediaJobPoll {
  private readonly startedAt = Date.now();
  /** Sum of the nominal poll delays: fixture replay collapses the real sleep. */
  private waitedMs = 0;
  private pollCount = 0;

  constructor(
    private readonly intervalMs: number,
    private readonly safetyBoundMs: number = MEDIA_JOB_SAFETY_BOUND_MS,
  ) {}

  /** True until the safety bound is reached (nominal or wall-clock time). */
  get open(): boolean {
    return (
      this.waitedMs < this.safetyBoundMs &&
      Date.now() - this.startedAt < this.safetyBoundMs
    );
  }

  /** Polls made so far. */
  get polls(): number {
    return this.pollCount;
  }

  /** Wall-clock time since the poll started. */
  get elapsedMs(): number {
    return Date.now() - this.startedAt;
  }

  /** Evidence for this HTTP response, even when a previous poll had an ID. */
  receipt(response: Response): {
    status: number;
    providerRequestId: string | null;
    polls: number;
    elapsedMs: number;
  } {
    return {
      status: response.status,
      providerRequestId:
        extractHeaderRequestId(response.headers)?.match(
          /^[a-z0-9_.:-]{1,120}$/i,
        )?.[0] ?? null,
      polls: this.polls,
      elapsedMs: this.elapsedMs,
    };
  }

  /** Wait before the next poll; `delayMs` overrides the interval once. */
  async wait(
    lastResponse?: Response,
    signal?: AbortSignal,
    delayMs: number = this.intervalMs,
  ): Promise<void> {
    await pollDelay(delayMs, lastResponse, signal);
    this.waitedMs += delayMs;
    this.pollCount++;
  }
}

/**
 * A poll answer that means "ask again": the provider is busy or its gateway
 * hiccuped while the job keeps running. Any other non-OK status (404 unknown
 * job, 401/403, 400) ends the job: polling it for the safety bound only hides
 * the failure.
 */
export function isRetryablePollStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}
