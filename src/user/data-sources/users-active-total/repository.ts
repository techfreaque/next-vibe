/**
 * Users Active Total - Repository
 * Server-only. DB access.
 * Snapshot: count of active, non-banned accounts per resolution bucket.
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
import { users } from "next-vibe/identity/user/db";

export class QueryUsersActiveTotalRepository {
  static async queryUsersActiveTotal(data: {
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
      where: and(eq(users.isActive, true), eq(users.isBanned, false)),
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
