/**
 * Leads Website Visits - Repository
 * Server-only. DB access.
 * Unique human visitors per resolution bucket, read from growth_visits: the
 * server-side arrival record written by the page middleware. It is the same
 * table and the same count (distinct non-bot leads) as the acquisition
 * report's visitors by country and language, so both show one number.
 *
 * lead_engagements websiteVisit rows are not a visit source: the browser
 * beacon that wrote them was removed with the privacy disclosure work on
 * 2026-12-03 and the endpoint now refuses them from non-admin callers.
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
import {
  storedLeadFactsSql,
  visitorFactsSettledAt,
} from "@/leads/analytics/visitor-facts/repository";

export class QueryLeadsWebsiteVisitsRepository {
  static async queryLeadsWebsiteVisits(data: {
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
    const settledAt = await visitorFactsSettledAt();
    const { rows } = await db.execute<
      QueryResultRow & { bucket: string; cnt: number }
    >(sql`
      WITH arrivals AS MATERIALIZED (
        SELECT lead_id, visited_at FROM growth_visits
        WHERE visited_at >= ${utcSql(range.from)} AND visited_at <= ${utcSql(range.to)}
      ), traffic AS MATERIALIZED (${storedLeadFactsSql(
        settledAt,
        range.to,
        sql`l.id IN (SELECT lead_id FROM arrivals)`,
        { includeUntil: true },
      )})
      SELECT ${resolutionBucketExpr(resolution, sql`v.visited_at`)} AS bucket,
        count(DISTINCT v.lead_id)::int AS cnt
      FROM arrivals v JOIN traffic t ON t.id = v.lead_id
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
