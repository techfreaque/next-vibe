/**
 * Credits Spent By Leads (Legacy) - Repository
 * Server-only. DB access.
 * Legacy wallet-split series: sums USAGE debits (excluding signup carryover)
 * booked on lead wallets (credit_wallets.lead_id IS NOT NULL) per UTC bucket.
 * Since the credit-pool rework, lead wallets hold free credits for guests,
 * signed-in accounts, and admins alike. Superseded by credits-spent-by-source.
 */

import "server-only";

import { and, eq, gte, isNotNull, lte, sql, sum } from "drizzle-orm";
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

import { creditTransactions, creditWallets } from "../../db";
import { CreditTransactionType } from "../../enum";
import { notSignupCarryover } from "../../usage-filter";

export class QueryCreditsSpentByLeadsRepository {
  static async queryCreditsSpentByLeads(data: {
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
    const rows = await db
      .select({
        bucket: resolutionBucketExpr(
          resolution,
          creditTransactions.createdAt,
        ).as("bucket"),
        total: sum(creditTransactions.amount),
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditTransactions.walletId, creditWallets.id),
      )
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          notSignupCarryover,
          isNotNull(creditWallets.leadId),
          gte(creditTransactions.createdAt, range.from),
          lte(creditTransactions.createdAt, range.to),
        ),
      )
      .groupBy(sql`1`)
      .orderBy(sql`1`);

    const raw = rows.map((r): DataPoint => ({
      timestamp: new Date(r.bucket),
      value: Math.abs(Number(r.total ?? 0)),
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
