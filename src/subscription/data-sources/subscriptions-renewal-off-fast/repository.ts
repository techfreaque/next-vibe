/**
 * Subscriptions Renewal Off Fast - Repository
 * Server-only. DB access.
 * New subscriptions per bucket (purchase day, created_at) whose buyer
 * cancelled or turned renewal off within RENEWAL_OFF_FAST_WINDOW_MINUTES of
 * buying. Customer requests only (protective refunds, disputes and admin
 * ends are not the buyer's choice). Divide by subscriptions-new for the
 * share; a before/after check for any change to the post-purchase or
 * cancellation UI. Incomplete checkouts and admin accounts excluded.
 */

import "server-only";

import { sql } from "drizzle-orm";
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
import type { QueryResultRow } from "pg";

import { CancellationTrigger } from "../../enum";
import { COUNTED_SUBSCRIPTION_SQL, tzSql } from "../../series-sql";
import { RENEWAL_OFF_FAST_WINDOW_MINUTES } from "./constants";

export class QuerySubscriptionsRenewalOffFastRepository {
  static async querySubscriptionsRenewalOffFast(data: {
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
    const result = await db.execute<
      QueryResultRow & { bucket: string; value: string | number }
    >(sql`
      SELECT ${resolutionBucketExpr(resolution, sql`s.created_at`)} AS bucket,
        count(*) AS value
      FROM subscriptions s
      WHERE ${COUNTED_SUBSCRIPTION_SQL}
        AND s.created_at >= ${tzSql(range.from)}
        AND s.created_at <= ${tzSql(range.to)}
        AND s.canceled_at IS NOT NULL
        AND s.canceled_at < s.created_at + make_interval(mins => ${RENEWAL_OFF_FAST_WINDOW_MINUTES})
        AND s.cancellation_trigger = ${CancellationTrigger.CUSTOMER_REQUEST}
      GROUP BY 1 ORDER BY 1`);

    const raw = result.rows.map((r): DataPoint => ({
      timestamp: new Date(r.bucket),
      value: Number(r.value),
    }));
    return success({
      result: fillGaps(raw, range, resolution),
      meta: {
        actualResolution: resolution,
        lookbackUsed: lookback ?? 0,
      },
    });
  }
}
