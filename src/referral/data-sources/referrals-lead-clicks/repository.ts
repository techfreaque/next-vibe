/**
 * Referral Lead Clicks - Repository
 * Server-only. DB access.
 * Count of lead referral link clicks per resolution bucket.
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
import { utcSql } from "next-vibe/unified-ui/analytics/window-sql";
import type { QueryResultRow } from "pg";

import { BotFamily } from "@/leads/analytics/enum";
import { leadTrafficSql } from "@/leads/analytics/segment-sql";

export class QueryReferralsLeadClicksRepository {
  static async queryReferralsLeadClicks(data: {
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
    const { rows } = await db.execute<
      QueryResultRow & { bucket: string; cnt: number }
    >(sql`
      WITH clicks AS MATERIALIZED (
        SELECT v.lead_id, v.visited_at FROM growth_visits v
        JOIN referral_codes c ON c.code = v.ref_code
        WHERE v.visited_at >= ${utcSql(range.from)} AND v.visited_at <= ${utcSql(range.to)}
      ), traffic AS MATERIALIZED (${leadTrafficSql(
        sql`l.id IN (SELECT lead_id FROM clicks)`,
      )})
      SELECT ${resolutionBucketExpr(resolution, sql`v.visited_at`)} AS bucket, count(*)::int AS cnt
      FROM clicks v JOIN traffic t ON t.id = v.lead_id
      WHERE t.bot_family = ${BotFamily.HUMAN}
      GROUP BY 1 ORDER BY 1
    `);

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
