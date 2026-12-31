/**
 * What a signup wave did, for whoever reports it. Reads only: finding, pooling
 * and undoing a wave stay in repository.ts.
 */

import "server-only";

import { and, eq, like, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

import { creditTransactions, creditWallets } from "../../db";
import { CreditTransactionType } from "../../enum";
import { notSignupCarryover } from "../../usage-filter";
import { freePoolClaims } from "../db";
import { waveClaims } from "../personal-links";

/** The median of this many days before the wave is a normal day. */
const NORMAL_DAYS = 14;

export interface SignupWaveFacts {
  /** Accounts that belong to the wave now. */
  accounts: number;
  /** Free credits they have used since they signed up. */
  freeCredits: number;
  /** What the providers charged us for those credits. */
  costUsd: number;
  /** All sign-ups on the day of the wave (UTC), the wave included. */
  signupsThatDay: number;
  signupsNormalDay: number;
}

/** `wave` is the id a wave has in `free_pool_claims.subnet`; null when it names no day. */
export async function signupWaveFacts(
  wave: string,
): Promise<SignupWaveFacts | null> {
  const day = /^wave:(\d{4}-\d{2}-\d{2}):/.exec(wave)?.[1];
  if (!day) {
    return null;
  }
  const members = db
    .selectDistinct({
      userId: sql<string>`substring(${freePoolClaims.poolKey} FROM 6)::uuid`.as(
        "user_id",
      ),
    })
    .from(freePoolClaims)
    .where(
      and(
        waveClaims,
        eq(freePoolClaims.subnet, wave),
        like(freePoolClaims.poolKey, "user:%"),
      ),
    );
  const free = sql`coalesce((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric, 0)`;
  const paid = sql`coalesce((${creditTransactions.metadata}->>'packCreditsUsed')::numeric, 0)`;
  const cost = sql`(
    coalesce((${creditTransactions.metadata}->>'upstreamCostUsd')::numeric, 0) +
    coalesce((${creditTransactions.metadata}->>'fallbackCostUsd')::numeric, 0)
  )`;
  const { rows } = await db.execute<{
    accounts: number;
    freeCredits: number;
    costUsd: number;
    signupsThatDay: number;
    signupsNormalDay: number;
  }>(sql`
    WITH members AS MATERIALIZED (${members}),
    wallets AS MATERIALIZED (
      SELECT ${creditWallets.id} FROM ${creditWallets}
      JOIN members ON members.user_id = ${creditWallets.userId}
      UNION
      SELECT ${creditWallets.id} FROM members
      JOIN ${userLeadLinks} ON ${userLeadLinks.userId} = members.user_id
      JOIN ${creditWallets} ON ${creditWallets.leadId} = ${userLeadLinks.leadId}
    ), used AS (
      SELECT sum(${free}) AS credits,
        sum(${cost} * ${free} / nullif(${free} + ${paid}, 0)) AS usd
      FROM wallets
      JOIN ${creditTransactions} ON ${creditTransactions.walletId} = wallets.id
      WHERE ${creditTransactions.type} = ${CreditTransactionType.USAGE}
        AND ${notSignupCarryover}
    ), days AS (
      SELECT ago, (
        SELECT count(*) FROM ${users}
        WHERE ${users.createdAt} >= ${day}::timestamp - make_interval(days => ago)
          AND ${users.createdAt} < ${day}::timestamp - make_interval(days => ago - 1)
      ) AS signups
      FROM generate_series(0, ${NORMAL_DAYS}::int) ago
    )
    SELECT (SELECT count(*) FROM members)::int AS accounts,
      coalesce(used.credits, 0)::float8 AS "freeCredits",
      coalesce(used.usd, 0)::float8 AS "costUsd",
      (SELECT signups FROM days WHERE ago = 0)::int AS "signupsThatDay",
      (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY signups)
        FROM days WHERE ago > 0)::float8 AS "signupsNormalDay"
    FROM used`);
  return rows[0] ?? null;
}
