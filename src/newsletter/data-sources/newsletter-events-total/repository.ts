/**
 * Newsletter Events Total - Repository
 * Server-only. DB access.
 * Counts total newsletter events per resolution bucket.
 */

import "server-only";

import { and, count, eq, gte, lte, sql } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  DataPoint,
  Resolution,
  TimeRange,
} from "next-vibe/dataflow/shared/fields";
import { resolutionBucketExpr } from "next-vibe/dataflow/shared/query-utils";
import { fillGaps } from "next-vibe/dataflow/shared/range";

import {
  newsletterEvents,
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "../../db";

export class QueryNewsletterEventsTotalRepository {
  static async queryNewsletterEventsTotal(data: {
    resolution: Resolution;
    range: TimeRange;
    lookback?: number;
  }): Promise<
    ResponseType<{
      result: DataPoint[];
      meta: { actualResolution: Resolution; lookbackUsed: number };
    }>
  > {
    const { resolution, range, lookback } = data;
    const rows = await db
      .select({
        bucket: resolutionBucketExpr(resolution, newsletterEvents.createdAt).as(
          "bucket",
        ),
        cnt: count(),
      })
      .from(newsletterEvents)
      .innerJoin(
        newsletterSubscriptions,
        eq(newsletterSubscriptions.id, newsletterEvents.subscriptionId),
      )
      .where(
        and(
          platformNewsletterSubscription,
          gte(newsletterEvents.createdAt, range.from),
          lte(newsletterEvents.createdAt, range.to),
        ),
      )
      .groupBy(sql`1`)
      .orderBy(sql`1`);

    const raw = rows.map((r): DataPoint => ({
      timestamp: new Date(r.bucket),
      value: r.cnt,
    }));
    const result = fillGaps(raw, range, resolution);
    return success({
      result,
      meta: {
        actualResolution: resolution ?? "enums.resolution.1d",
        lookbackUsed: lookback ?? 0,
      },
    });
  }
}
