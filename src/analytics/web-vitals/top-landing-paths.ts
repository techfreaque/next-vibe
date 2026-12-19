import "server-only";

import { and, count, desc, eq, gt } from "drizzle-orm";
import { db } from "next-vibe/database";

import { webVitals } from "./db";
import { WebVitalMetric } from "./enum";

export interface LandingPathViews {
  path: string;
  views: number;
}

/**
 * Page loads per landing path over the last `days`, busiest first.
 *
 * Counts TTFB samples: every page load reports exactly one, unlike LCP/INP/
 * CLS which depend on interaction and page lifetime. The boot warm-up reads
 * this to load the public entries real visitors open before the node takes
 * traffic (platforms/web/start/traffic-warmup.ts).
 */
export async function topLandingPaths(
  days: number,
  limit: number,
): Promise<LandingPathViews[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const views = count();
  const rows = await db
    .select({ path: webVitals.path, views })
    .from(webVitals)
    .where(
      and(
        eq(webVitals.metric, WebVitalMetric.TTFB),
        gt(webVitals.recordedAt, since),
      ),
    )
    .groupBy(webVitals.path)
    .orderBy(desc(views))
    .limit(limit);
  return rows;
}
