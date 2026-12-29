/** Collects which phases of a turn were slow, and whose time it was. */
import type { MediaProviderAttempt } from "../../../media/shared/media-tool-timing";
import { expectedMediaAttemptMs, SLOW_PHASE_MS } from "./expected-times";
import {
  type SteadyBridgeGeneration,
  steadyCompaction,
  type SteadyGeneration,
} from "./steady-generation";
import type {
  AttachmentBridgeCall,
  CompactionProviderTiming,
} from "./turn-evidence";

export type SlowCandidate = {
  phase: string;
  ms: number;
  stepIndex: number | undefined;
  attemptIndex: number | undefined;
  thresholdMs: number;
  /** Part of the phase spent waiting on an upstream service. */
  upstreamMs: number | undefined;
  vendor?: string;
  bridgeCall?: AttachmentBridgeCall;
};

export function dominantSlowVendors(
  entries: ReadonlyArray<readonly [string, number]>,
  thresholdMs: number,
): ReadonlyArray<readonly [string, number]> {
  const positive = entries.filter(([, waitMs]) => waitMs > 0);
  const overThreshold = positive.filter(([, waitMs]) => waitMs >= thresholdMs);
  if (overThreshold.length > 0) {
    return overThreshold;
  }
  let dominant: readonly [string, number] | undefined;
  for (const entry of positive) {
    if (!dominant || entry[1] > dominant[1]) {
      dominant = entry;
    }
  }
  return dominant ? [dominant] : [];
}

/**
 * A slow phase is either our own time (prompt build, DB, step
 * preparation, publishing, our tool code) or a wait on an upstream
 * service measured around its request: the model provider, the embedding
 * API, the scraping supplier, a bridge model. Our own slow phase always
 * warns. A slow phase whose time outside the upstream wait stays under
 * SLOW_PHASE_MS is a provider/supplier latency. Keep the longest warning
 * for each vendor even when another phase of the same turn is slow.
 */
export class SlowPhases {
  own: SlowCandidate | undefined;
  readonly upstream = new Map<string, SlowCandidate>();
  /** Long, but only because much was written. */
  readonly steady: Array<SteadyGeneration | SteadyBridgeGeneration> = [];

  /** @param provider vendor of every `provider-` phase that names none */
  constructor(private readonly provider: string) {}

  /** `upstreamMs` is the part of `ms` spent waiting for `vendor`. */
  consider(
    phase: string,
    ms: number | undefined,
    {
      stepIndex,
      attemptIndex,
      minimumMs = SLOW_PHASE_MS,
      upstreamMs,
      vendor = phase.startsWith("provider-") ? this.provider : undefined,
      reportOwn = true,
      bridgeCall,
    }: {
      stepIndex?: number;
      attemptIndex?: number;
      minimumMs?: number;
      upstreamMs?: number;
      vendor?: string;
      /** false: the caller reports our own share by itself. */
      reportOwn?: boolean;
      bridgeCall?: AttachmentBridgeCall;
    } = {},
  ): void {
    if (ms === undefined || ms < minimumMs) {
      return;
    }
    const measuredWait = Math.max(0, Math.min(ms, upstreamMs ?? 0));
    const ownMs = ms - measuredWait;
    const candidate: SlowCandidate = {
      phase,
      ms,
      stepIndex,
      attemptIndex,
      thresholdMs: minimumMs,
      upstreamMs: upstreamMs === undefined ? undefined : measuredWait,
      bridgeCall,
    };
    if (
      vendor &&
      measuredWait > 0 &&
      (measuredWait >= minimumMs || ownMs < SLOW_PHASE_MS)
    ) {
      const best = this.upstream.get(vendor);
      if (measuredWait >= (best?.upstreamMs ?? 0)) {
        this.upstream.set(vendor, { ...candidate, vendor });
      }
    }
    const ownWarningMs = vendor ? ownMs : ms;
    const ownThreshold = measuredWait > 0 ? SLOW_PHASE_MS : minimumMs;
    if (
      reportOwn &&
      ownWarningMs >= ownThreshold &&
      ownWarningMs >= (this.own?.ms ?? 0)
    ) {
      this.own = { ...candidate, ms: ownWarningMs, thresholdMs: ownThreshold };
    }
  }

  /** Media requests that ran one after the other inside one phase. */
  considerMedia(
    phase: string,
    elapsed: number,
    stepIndex: number,
    attempts: readonly MediaProviderAttempt[],
    tool?: string,
  ): void {
    const byVendor = new Map<string, { waitMs: number; expectedMs: number }>();
    let providerMs = 0;
    for (const attempt of attempts) {
      // A failed attempt's wait is on the provider's own error row (prod
      // 2026-12-15..17 o-lE, WUX8, ZjmG: ModelsLab Hailuo / AI/ML API Veo
      // jobs that never finished, each also "[ModelsLab Video] Poll timed
      // out without video bytes" or "[VideoGen] Provider route failed").
      // It is provider time, not ours, and not a second row.
      if (attempt.outcome === "failed") {
        providerMs += attempt.elapsedMs;
        continue;
      }
      if (attempt.requestCount !== 0) {
        const entry = byVendor.get(attempt.provider);
        byVendor.set(attempt.provider, {
          waitMs: (entry?.waitMs ?? 0) + attempt.elapsedMs,
          expectedMs: Math.max(
            entry?.expectedMs ?? 0,
            expectedMediaAttemptMs(attempt, tool),
          ),
        });
        providerMs += attempt.elapsedMs;
      }
    }
    this.consider(phase, elapsed - providerMs, { stepIndex });
    // A vendor within its model's normal generation time is not slow, and
    // is never blamed as the dominant wait either.
    const vendorWaits: Array<readonly [string, number]> = [];
    for (const [name, { waitMs, expectedMs }] of byVendor) {
      if (expectedMs <= SLOW_PHASE_MS || waitMs >= expectedMs) {
        vendorWaits.push([name, waitMs]);
      }
    }
    for (const [vendor, elapsedMs] of dominantSlowVendors(
      vendorWaits,
      SLOW_PHASE_MS,
    )) {
      this.consider(phase, elapsed, {
        stepIndex,
        minimumMs: byVendor.get(vendor)?.expectedMs ?? SLOW_PHASE_MS,
        upstreamMs: elapsedMs,
        vendor,
        reportOwn: false,
      });
    }
  }

  considerCompaction(
    phase: "compaction" | "step-compaction",
    elapsed: number | undefined,
    requests: readonly CompactionProviderTiming[],
    stepIndex?: number,
    allowSteady = true,
  ): void {
    if (elapsed === undefined || elapsed < SLOW_PHASE_MS) {
      return;
    }
    if (requests.length <= 1) {
      const sample = requests[0];
      const steady = allowSteady
        ? steadyCompaction(sample, elapsed)
        : undefined;
      if (steady) {
        this.steady.push({ phase, stepIndex, ...steady });
      } else {
        this.consider(phase, elapsed, {
          stepIndex,
          upstreamMs: sample?.sdkProviderMs,
          vendor: sample?.apiProvider,
        });
      }
      return;
    }
    // A staged summary makes sequential requests. Their combined wait
    // belongs to the provider, even if the last stage itself was fast.
    const waits = new Map<string, number>();
    let providerMs = 0;
    for (const request of requests) {
      const wait = request.sdkProviderMs ?? 0;
      providerMs += wait;
      waits.set(
        request.apiProvider,
        (waits.get(request.apiProvider) ?? 0) + wait,
      );
    }
    this.consider(phase, elapsed - providerMs, { stepIndex });
    for (const [vendor, wait] of waits) {
      this.consider(phase, elapsed, {
        stepIndex,
        upstreamMs: wait,
        vendor,
        reportOwn: false,
      });
    }
  }
}
