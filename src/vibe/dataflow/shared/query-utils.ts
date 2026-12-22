/**
 * Vibe Sense - Query Utilities
 *
 * Server-side helpers for data source query functions.
 * Used in repositories (server-only) - safe to import drizzle-orm here.
 */

import type { SQL, SQLWrapper } from "drizzle-orm";
import { and, count, lt, sql } from "drizzle-orm";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";

import { db } from "../../database";
import { GraphResolution } from "../enum";
import type { DataPoint, Resolution, TimeRange } from "./fields";
import {
  accumulateCumulativeBuckets,
  bucketEnd,
  buildBucketTimestamps,
} from "./range";

/**
 * Returns a Drizzle SQL expression that buckets a timestamp column by the
 * given resolution.
 *
 * - Calendar-aligned resolutions (1d, 1w, 1M) use date_trunc.
 * - Fixed-interval resolutions (1m, 3m, 5m, 15m, 30m, 1h, 4h) use date_bin
 *   anchored to 2000-01-01 UTC for stable, predictable bucketing.
 *
 * Usage:
 *   resolutionBucketExpr(resolution, table.createdAt).as("bucket")
 */
export function resolutionBucketExpr(
  resolution: Resolution,
  col: SQLWrapper,
): SQL<string> {
  // All expressions cast to timestamptz (UTC-aware) so new Date(r.bucket) parses correctly
  switch (resolution) {
    case GraphResolution.ONE_MINUTE:
      return sql<string>`date_bin('1 minute', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.THREE_MINUTES:
      return sql<string>`date_bin('3 minutes', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.FIVE_MINUTES:
      return sql<string>`date_bin('5 minutes', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.FIFTEEN_MINUTES:
      return sql<string>`date_bin('15 minutes', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.THIRTY_MINUTES:
      return sql<string>`date_bin('30 minutes', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.ONE_HOUR:
      return sql<string>`date_bin('1 hour', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.FOUR_HOURS:
      return sql<string>`date_bin('4 hours', ${col}, '2000-01-01')::timestamptz`;
    case GraphResolution.ONE_DAY:
      return sql<string>`date_trunc('day', ${col})::timestamptz`;
    case GraphResolution.ONE_WEEK:
      return sql<string>`date_trunc('week', ${col})::timestamptz`;
    case GraphResolution.ONE_MONTH:
      return sql<string>`date_trunc('month', ${col})::timestamptz`;
    default: {
      const exhaustive: never = resolution;
      return exhaustive;
    }
  }
}

/**
 * Compute a cumulative count series across `range` at `resolution` in one
 * grouped SQL query (baseline rows before the first bucket plus per-bucket
 * counts through the end of the last bucket), instead of querying each bucket
 * individually.
 */
export async function queryCumulativeBucketCounts(params: {
  table: PgTable;
  timestampCol: PgColumn;
  resolution: Resolution;
  range: TimeRange;
  where?: SQL;
}): Promise<DataPoint[]> {
  const { table, timestampCol, resolution, range, where } = params;
  const buckets = buildBucketTimestamps(range, resolution);
  if (buckets.length === 0) {
    return [];
  }

  const firstBucketStart = new Date(buckets[0]);
  const lastBucketEnd = bucketEnd(
    new Date(buckets[buckets.length - 1]),
    resolution,
  );
  const bucketExpr = resolutionBucketExpr(resolution, timestampCol);
  const groupedBucket = sql<
    string | null
  >`CASE WHEN ${timestampCol} < ${firstBucketStart.toISOString()}::timestamptz THEN NULL ELSE ${bucketExpr} END`;

  const rows = await db
    .select({
      bucket: groupedBucket.as("bucket"),
      cnt: count(),
    })
    .from(table)
    .where(and(lt(timestampCol, lastBucketEnd), where))
    .groupBy(sql`1`);

  return accumulateCumulativeBuckets(rows, buckets);
}
