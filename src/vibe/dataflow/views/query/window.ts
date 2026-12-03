import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";
import { nextBucket } from "next-vibe/unified-ui/analytics/window";

import type { SenseInterval, SenseQuery } from "../contracts/schema";

/** Date presets resolve in the owning source before entering the metric contract. */
export function senseQueryFromAnalyticsWindow(
  win: AnalyticsWindow,
): SenseQuery {
  const range = { from: win.from.toISOString(), to: win.to.toISOString() };
  return {
    range,
    timezone: "UTC",
    granularity: win.bucket,
    comparison:
      win.previousFrom && win.previousTo
        ? {
            kind: "period",
            range: {
              from: win.previousFrom.toISOString(),
              to: win.previousTo.toISOString(),
            },
          }
        : { kind: "none" },
    filters: [],
  };
}

/** A drill into a partial first or last bucket must stay inside the report interval. */
export function senseBucketInterval(
  win: AnalyticsWindow,
  bucket: string,
): SenseInterval | null {
  if (!win.buckets.includes(bucket)) {
    return null;
  }
  const at = new Date(`${bucket}T00:00:00.000Z`);
  return {
    from: new Date(Math.max(at.getTime(), win.from.getTime())).toISOString(),
    to: new Date(
      Math.min(nextBucket(at, win.bucket).getTime(), win.to.getTime()),
    ).toISOString(),
  };
}

export function senseDelta(
  current: number,
  baseline: number | null,
): {
  absolute: number | null;
  relative: number | null;
} {
  return {
    absolute: baseline === null ? null : current - baseline,
    relative:
      baseline === null || baseline === 0
        ? null
        : (current - baseline) / Math.abs(baseline),
  };
}
