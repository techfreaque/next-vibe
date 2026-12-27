/**
 * Leads Website Users - Repository
 * Server-only. DB access.
 * Snapshot: count of leads with WEBSITE_USER status per resolution bucket.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type {
  DataPoint,
  Resolution,
  TimeRange,
} from "next-vibe/dataflow/shared/fields";
import { queryCumulativeBucketCounts } from "next-vibe/dataflow/shared/query-utils";
import { leads } from "next-vibe/identity/lead/db";
import { isFirstVisitor } from "next-vibe/identity/lead/first-visitor";
import { LeadStatus } from "next-vibe/identity/lead/enum";

export class QueryLeadsWebsiteUsersRepository {
  static async queryLeadsWebsiteUsers(data: {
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
    const result = await queryCumulativeBucketCounts({
      table: leads,
      timestampCol: leads.createdAt,
      resolution,
      range,
      where: and(
        eq(leads.isBot, false),
          isFirstVisitor,
        eq(leads.status, LeadStatus.WEBSITE_USER),
      ),
    });
    return success({
      result,
      meta: {
        actualResolution: resolution ?? "enums.resolution.1d",
        lookbackUsed: lookback ?? 0,
      },
    });
  }
}
