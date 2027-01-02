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
import { emailCampaigns } from "next-vibe/identity/lead/db";

import {
  campaignBouncedAt,
  campaignUnsubscribedAt,
} from "@/leads/campaigns/emails/delivery-outcomes";
import { CampaignType } from "@/messenger/accounts/enum";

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
    const events = db
      .select({
        at: sql<Date>`unnest(array[
          ${emailCampaigns.openedAt}, ${emailCampaigns.clickedAt},
          ${campaignBouncedAt()}, ${campaignUnsubscribedAt()}
        ])`
          .mapWith(emailCampaigns.sentAt)
          .as("at"),
      })
      .from(emailCampaigns)
      .where(eq(emailCampaigns.campaignType, CampaignType.NEWSLETTER))
      .as("events");
    const rows = await db
      .select({
        bucket: resolutionBucketExpr(resolution, events.at).as("bucket"),
        cnt: count(),
      })
      .from(events)
      .where(and(gte(events.at, range.from), lte(events.at, range.to)))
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
