import "server-only";

import { sql } from "drizzle-orm";

import { creditGuestDebitReversals, creditTransactions } from "./db";

/** Net spend for the monthly allowance. Rolling abuse limits use gross usage. */
export const monthlyFreeUsageCredits = sql<number>`(
  COALESCE((${creditTransactions.metadata}->>'freeCreditsUsed')::numeric, 0)
  - COALESCE((
    SELECT ${creditGuestDebitReversals.amount}
    FROM ${creditGuestDebitReversals}
    WHERE ${creditGuestDebitReversals.originalDebitId} = ${creditTransactions.id}
      AND ${creditGuestDebitReversals.walletId} = ${creditTransactions.walletId}
      AND ${creditGuestDebitReversals.freePeriodId} = ${creditTransactions.freePeriodId}
      AND ${creditGuestDebitReversals.amount} = -${creditTransactions.amount}
  ), 0)
)`;

export const monthlyFreeUsageTotal = sql<number>`coalesce(sum(${monthlyFreeUsageCredits}), 0)::float8`;
