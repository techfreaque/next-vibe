/** Subscription mrr series from paid terms. */
import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type {
  DataPoint,
  Resolution,
  TimeRange,
} from "next-vibe/dataflow/shared/fields";

import { RecurringRevenue, recurringTotal } from "../../recurring-revenue";
import { bucketEnds } from "../../series-sql";

export class QuerySubscriptionsMrrRepository {
  static async querySubscriptionsMrr(data: {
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
    const ends = bucketEnds(range, resolution);
    const cutoff = ends.at(-1)?.end;
    const recurring = cutoff ? await RecurringRevenue.load(cutoff) : null;
    return success({
      result: recurring
        ? ends.map(({ start, end }) => ({
            timestamp: start,
            value: recurringTotal(recurring.snapshot(end)) / 100,
          }))
        : [],
      meta: {
        actualResolution: resolution,
        lookbackUsed: lookback ?? 0,
      },
    });
  }
}
