/**
 * Concurrent upstream stream failures on this node.
 *
 * A mid-body socket failure (`read ETIMEDOUT`, "terminated", a stream closed
 * without a finish reason) is either the supplier's fault or the path from
 * this host to it. One log row cannot tell the two apart. Every such failure
 * records itself here and carries the count of failures seen on the same
 * node within the window: several providers failing at the same instant
 * point at the host or its network, a single provider points at that
 * supplier. Process-local on purpose (each HA node reports what it saw).
 */

/** Failures further apart than this are not treated as one event. */
export const UPSTREAM_FAILURE_WINDOW_MS = 30_000;
const MAX_TRACKED = 200;

interface TrackedFailure {
  readonly at: number;
  readonly provider: string;
}

const recent: TrackedFailure[] = [];

export type UpstreamFailureSnapshot = {
  readonly windowMs: number;
  /** Failures of this provider in the window, this one included. */
  readonly sameProvider: number;
  /** Failures of every other provider in the window. */
  readonly otherProviders: number;
  /** Distinct other providers that failed in the window. */
  readonly otherProviderNames: string[];
};

/** Record one failed upstream stream and describe what failed around it. */
export function recordUpstreamStreamFailure(
  provider: string,
  now: number = Date.now(),
): UpstreamFailureSnapshot {
  const cutoff = now - UPSTREAM_FAILURE_WINDOW_MS;
  for (let head = recent[0]; head && head.at < cutoff; head = recent[0]) {
    recent.shift();
  }
  if (recent.length >= MAX_TRACKED) {
    recent.shift();
  }
  recent.push({ at: now, provider });
  const others = recent.filter((entry) => entry.provider !== provider);
  return {
    windowMs: UPSTREAM_FAILURE_WINDOW_MS,
    sameProvider: recent.length - others.length,
    otherProviders: others.length,
    otherProviderNames: [...new Set(others.map((entry) => entry.provider))]
      .toSorted()
      .slice(0, 6),
  };
}

/** Test hook: forget every tracked failure. */
export function resetUpstreamFailureWindow(): void {
  recent.length = 0;
}
