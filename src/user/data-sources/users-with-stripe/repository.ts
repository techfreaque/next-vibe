/**
 * Users With Stripe - Repository
 * Server-only. DB access.
 * Snapshot: count of users with stripeCustomerId set per resolution bucket.
 */

import "server-only";

import { isNotNull } from "drizzle-orm";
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
import { users } from "next-vibe/identity/user/db";

export class QueryUsersWithStripeRepository {
  static async queryUsersWithStripe(data: {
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
      table: users,
      timestampCol: users.createdAt,
      resolution,
      range,
      where: isNotNull(users.stripeCustomerId),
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
