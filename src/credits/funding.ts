/**
 * Funding attribution + spendable-pack rules shared by the deduction walk,
 * the balance check and the usage report.
 *
 * Spendable packs: exactly what deductCredits walks, in this order:
 *   1. SUBSCRIPTION packs with an expiry that has not passed
 *   2. EARNED packs (referral rewards)
 *   3. PERMANENT and BONUS packs without an expiry
 * Only packs on the pool's USER wallet are walked. A wallet `balance` that no
 * pack backs is never spendable, so the pre-generation balance check must use
 * the same rule (CreditRepository.calculatePoolBalance) or a provider call
 * runs for a charge that then fails.
 */

import {
  and,
  eq,
  exists,
  gt,
  gte,
  inArray,
  isNull,
  not,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { db } from "next-vibe/database";

import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";

import { FREE_CREDIT_ALLOWANCE } from "../products/constants";
import { creditPacks, creditTransactions, creditWallets } from "./db";
import {
  CreditFundingType,
  type CreditFundingTypeDBValue,
  CreditPackType,
  type CreditPackTypeValue,
  CreditTransactionType,
} from "./enum";

const NEVER = sql`FALSE`;

/** Spendable subscription packs (walk step 2). */
export function spendableSubscriptionPacks(now: Date | SQL): SQL {
  return (
    and(
      eq(creditPacks.type, CreditPackType.SUBSCRIPTION),
      not(isNull(creditPacks.expiresAt)),
      gte(creditPacks.expiresAt, now),
    ) ?? NEVER
  );
}

/** Spendable referral-earned packs (walk step 3). */
export function spendableEarnedPacks(): SQL {
  return eq(creditPacks.type, CreditPackType.EARNED);
}

/** Spendable permanent / bonus packs (walk step 4). */
export function spendablePermanentPacks(): SQL {
  return (
    and(
      or(
        eq(creditPacks.type, CreditPackType.PERMANENT),
        eq(creditPacks.type, CreditPackType.BONUS),
      ),
      isNull(creditPacks.expiresAt),
    ) ?? NEVER
  );
}

/** Any pack the deduction walk can spend. */
export function spendablePacks(now: Date | SQL): SQL {
  return (
    or(
      spendableSubscriptionPacks(now),
      spendableEarnedPacks(),
      spendablePermanentPacks(),
    ) ?? NEVER
  );
}

/**
 * True for a grant a NOWPayments payment of the account paid for: a pack, a
 * plan period (renewal or yearly month) or a matched partial payment.
 * Correlates with the outer `credit_transactions` row; `session` is where that
 * grant's session id is stored.
 */
export function cryptoFundedGrant(
  reader: Pick<typeof db, "select">,
  userId: string,
  session: SQL,
): SQL {
  const invoice = paymentTransactions.providerSessionId;
  const payment = reader
    .select({ id: paymentTransactions.id })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
        or(
          and(
            eq(paymentTransactions.status, PaymentStatus.SUCCEEDED),
            sql`(${session} IN (${invoice}, ${paymentTransactions.providerPaymentIntentId}, ${paymentTransactions.id}::text)
              OR ${creditTransactions.metadata}->>'grantKey' = 'subscription-invoice:nowpayments-' || ${invoice}
              OR starts_with(${session}, 'renewal_' || ${invoice} || '_')
              OR starts_with(${session}, 'yearly-month:' || ${invoice} || ':')
              OR starts_with(${session}, 'yearly-backfill:' || ${invoice} || ':'))`,
          ),
          sql`exists (
            select 1 from jsonb_each(coalesce(${paymentTransactions.metadata}->'nowpaymentsPartialCredits', '{}'::jsonb)) as receipt
            where receipt.value->>'mail' = 'manual'
              and receipt.value->>'grantTransactionId' = ${creditTransactions.id}::text
          )`,
        ),
      ),
    );
  return exists(payment);
}

/**
 * A grant's pack ID and invoice receipt identify its funding provider.
 * Funding types alone group all subscription purchases together.
 */
export function cryptoFundedPack(
  reader: Pick<typeof db, "select">,
  userId: string,
): SQL {
  const grant = reader
    .select({ id: creditTransactions.id })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.packId, creditPacks.id),
        gt(creditTransactions.amount, 0),
        inArray(creditTransactions.type, [
          CreditTransactionType.PURCHASE,
          CreditTransactionType.SUBSCRIPTION,
        ]),
        cryptoFundedGrant(
          reader,
          userId,
          sql`${creditPacks.metadata}->>'sessionId'`,
        ),
      ),
    );
  return exists(grant);
}

export async function spendableCryptoCredits(
  reader: Pick<typeof db, "select">,
  userId: string,
  now: Date,
): Promise<number> {
  const [balance] = await reader
    .select({
      credits: sql<string>`coalesce(sum(${creditPacks.remaining}), 0)`,
    })
    .from(creditPacks)
    .innerJoin(creditWallets, eq(creditPacks.walletId, creditWallets.id))
    .where(
      and(
        eq(creditWallets.userId, userId),
        spendablePacks(now),
        cryptoFundedPack(reader, userId),
      ),
    );
  return Number(balance?.credits ?? 0);
}

/** Idempotency-key prefixes of grants that are referral credits. */
const REFERRAL_SESSION_PREFIXES = ["referral-subscription-bonus:", "payout_"];

/**
 * Funding bucket of a pack (source/metadata as written by addUserCredits,
 * addCredits, addEarnedCredits, the referral payout and the dispute restore).
 */
export function packFundingType(pack: {
  type: CreditPackTypeValue;
  source: string | null;
  sessionId?: string | number | null;
}): CreditFundingTypeDBValue {
  const session = pack.sessionId;
  // Legacy permanent packs can store a numeric payment ID in JSON metadata.
  if (
    typeof session === "string" &&
    REFERRAL_SESSION_PREFIXES.some((prefix) => session.startsWith(prefix))
  ) {
    return CreditFundingType.REFERRAL;
  }
  switch (pack.type) {
    case CreditPackType.SUBSCRIPTION:
      return CreditFundingType.SUBSCRIPTION;
    case CreditPackType.EARNED:
      return CreditFundingType.REFERRAL;
    case CreditPackType.PERMANENT:
      return CreditFundingType.PURCHASED;
    case CreditPackType.BONUS:
      // "bonus" = admin-add (tester credits), "admin_grant" = legacy admin rows.
      return CreditFundingType.ADMIN_GRANT;
    default:
      return CreditFundingType.PACK_UNKNOWN;
  }
}

/**
 * Credits of the pool's monthly free cap that count as the plain allowance;
 * everything above (the signed-in step and the newsletter bonus) is the
 * signup / newsletter bonus. Free credits are fungible, so the convention is
 * fixed: the first FREE_CREDIT_ALLOWANCE.guest credits spent in a period are
 * allowance, the rest are bonus.
 */
export const FREE_ALLOWANCE_BASE = FREE_CREDIT_ALLOWANCE.guest;

function roundCredits(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

/**
 * Split a free debit of `amount` that starts after `spentBefore` free
 * credits of the pool's period into allowance and bonus parts (zero parts
 * dropped, order allowance first).
 */
export function splitFreeDebit(
  spentBefore: number,
  amount: number,
  base: number = FREE_ALLOWANCE_BASE,
): Array<{ fundingType: CreditFundingTypeDBValue; amount: number }> {
  const allowance = roundCredits(
    Math.max(0, Math.min(amount, base - Math.max(0, spentBefore))),
  );
  const bonus = roundCredits(amount - allowance);
  return [
    { fundingType: CreditFundingType.FREE_ALLOWANCE, amount: allowance },
    { fundingType: CreditFundingType.FREE_BONUS, amount: bonus },
  ].filter((part) => part.amount > 0);
}
