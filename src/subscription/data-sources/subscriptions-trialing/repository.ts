/**
 * Subscriptions Trialing - Repository
 * Server-only. DB access.
 * Snapshot: count of trialing subscriptions per resolution bucket.
 */

import "server-only";

import { eq } from "drizzle-orm";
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

import { subscriptions } from "../../db";
import { SubscriptionStatus } from "../../enum";

export class QuerySubscriptionsTrialingRepository {
  static async querySubscriptionsTrialing(data: {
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
      table: subscriptions,
      timestampCol: subscriptions.createdAt,
      resolution,
      range,
      where: eq(subscriptions.status, SubscriptionStatus.TRIALING),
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
