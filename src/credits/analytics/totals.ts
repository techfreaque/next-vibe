/** Credits bought and used in a period, and paid credits still in wallets. */

import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { AnalyticsWindow } from "next-vibe/unified-ui/analytics/window";

import { creditPacks, creditTransactions } from "@/credits/db";
import { CreditPackType, CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import { utcTs } from "@/payment/analytics/money-sql";

export async function getCreditTotals(
  win: Pick<AnalyticsWindow, "from" | "to">,
): Promise<{ purchased: number; used: number; unused: number }> {
  const [[activity], [wallets]] = await Promise.all([
    db
      .select({
        purchased: sql<number>`coalesce(sum(${creditTransactions.amount}) filter (where ${creditTransactions.type} = ${CreditTransactionType.PURCHASE}), 0)::float8`,
        used: sql<number>`coalesce(sum(-${creditTransactions.amount}) filter (where ${creditTransactions.type} = ${CreditTransactionType.USAGE} AND ${notSignupCarryover}), 0)::float8`,
      })
      .from(creditTransactions)
      .where(
        sql`${creditTransactions.createdAt} >= ${utcTs(win.from)} AND ${creditTransactions.createdAt} < ${utcTs(win.to)}`,
      ),
    db
      .select({
        unused: sql<number>`coalesce(sum(${creditPacks.remaining}), 0)::float8`,
      })
      .from(creditPacks)
      .where(sql`${creditPacks.type} IN (${CreditPackType.PERMANENT}, ${CreditPackType.SUBSCRIPTION})
        AND ${creditPacks.remaining} > 0 AND (${creditPacks.expiresAt} IS NULL OR ${creditPacks.expiresAt} > now())`),
  ]);
  return {
    purchased: activity?.purchased ?? 0,
    used: activity?.used ?? 0,
    unused: wallets?.unused ?? 0,
  };
}
