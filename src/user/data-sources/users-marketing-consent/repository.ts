/**
 * Users Marketing Consent - Repository
 * Server-only. DB access.
 * Snapshot: count of users with marketingConsent=true per resolution bucket.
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
import { users } from "next-vibe/identity/user/db";

export class QueryUsersMarketingConsentRepository {
  static async queryUsersMarketingConsent(data: {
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
      where: eq(users.marketingConsent, true),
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
