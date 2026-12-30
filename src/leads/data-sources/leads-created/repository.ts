/**
 * Leads Created - Repository
 * Server-only. DB access.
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

import {
  humanLeadCreationsSql,
  visitorFactsSettledAt,
} from "@/leads/analytics/visitor-facts/repository";

export class QueryLeadsCreatedRepository {
  static async queryLeadsCreated(data: {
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
      SELECT ${resolutionBucketExpr(resolution, sql`t.created_at`)} AS bucket,
        count(*)::int AS cnt
      FROM (${humanLeadCreationsSql(
        settledAt,
        range.to,
        sql`
        l.created_at >= ${utcSql(range.from)} AND l.created_at <= ${utcSql(range.to)}
      `,
      )}) t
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
