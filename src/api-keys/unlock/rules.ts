/**
 * API unlock rules (Max, 2026-12-04, after card fraud through /v1).
 *
 * The rule that the API needs a purchase or an admin grant (../paid.ts) is
 * unchanged. On top of it, credits bought by CARD on a new account do not
 * unlock unlimited /v1 use right away:
 *  - no card payment on the account (crypto, admin grants): unlocked, crypto
 *    cannot be charged back and grants cost nobody's card;
 *  - first card purchase older than the waiting period and no refund or
 *    dispute on any card payment: unlocked (this also grandfathers every old
 *    account with earlier legitimate payments);
 *  - an approved ID check: unlocked;
 *  - otherwise LOCKED: the chat app keeps working, /v1 runs under a small
 *    daily credit cap plus whatever crypto-paid or granted credits the account
 *    holds ("trusted" credits are usable on the API in full).
 * A rejected ID check, a refund or a dispute stop the waiting period from
 * unlocking the account; a later approved ID check still unlocks it.
 *
 * Pure: no DB, no clock. ./status.ts gathers the facts.
 */

import {
  ApiUnlockSource,
  type ApiUnlockSourceValue,
  ApiVerificationStatus,
  type ApiVerificationStatusValue,
} from "./enum";

const DAY_MS = 86_400_000;

export interface ApiUnlockFacts {
  isAdmin: boolean;
  /** Earliest succeeded (or later refunded) card payment; null = none. */
  firstCardPaymentAt: Date | null;
  /** A card payment was refunded or disputed (chargeback signal). */
  hasCardRefundOrDispute: boolean;
  /** Status of the newest ID check; null = never submitted. */
  latestVerification: typeof ApiVerificationStatusValue | null;
  /** Credits from crypto payments and admin grants (lifetime). */
  trustedCredits: number;
  /** Credits billed through all of the account's keys, lifetime. */
  apiSpentTotal: number;
  /** Credits billed through all of the account's keys today (UTC). */
  apiSpentToday: number;
}

export interface ApiUnlockConfig {
  cardWaitDays: number;
  lockedDailyCredits: number;
}

export type ApiUnlockDecision =
  | {
      unlocked: true;
      source: Exclude<
        typeof ApiUnlockSourceValue,
        typeof ApiUnlockSource.LOCKED
      >;
    }
  | {
      unlocked: false;
      source: typeof ApiUnlockSource.LOCKED;
      /**
       * When the waiting period unlocks the account on its own; null when it
       * cannot (rejected ID check, refund or dispute): only an approved ID
       * check unlocks it then.
       */
      unlocksAt: Date | null;
      /** Credits /v1 may still bill today: daily cap left + trusted left. */
      remainingToday: number;
      dailyCapLeft: number;
      trustedCreditsLeft: number;
    };

/** When the waiting period ends for a first card purchase at `at`. */
export function waitingPeriodEndsAt(at: Date, cardWaitDays: number): Date {
  return new Date(at.getTime() + cardWaitDays * DAY_MS);
}

export function decideApiUnlock(
  facts: ApiUnlockFacts,
  config: ApiUnlockConfig,
  now: Date,
): ApiUnlockDecision {
  if (facts.isAdmin) {
    return { unlocked: true, source: ApiUnlockSource.ADMIN };
  }
  if (facts.latestVerification === ApiVerificationStatus.APPROVED) {
    return { unlocked: true, source: ApiUnlockSource.VERIFIED };
  }
  if (facts.firstCardPaymentAt === null) {
    return { unlocked: true, source: ApiUnlockSource.NO_CARD_PAYMENT };
  }
  const waitBlocked =
    facts.hasCardRefundOrDispute ||
    facts.latestVerification === ApiVerificationStatus.REJECTED;
  const endsAt = waitingPeriodEndsAt(
    facts.firstCardPaymentAt,
    config.cardWaitDays,
  );
  if (!waitBlocked && endsAt.getTime() <= now.getTime()) {
    return { unlocked: true, source: ApiUnlockSource.WAITING_PERIOD };
  }
  // Daily spend also draws on trusted credits, so a trusted balance is used
  // up a little faster than it would be alone: conservative on purpose.
  const dailyCapLeft = Math.max(
    0,
    config.lockedDailyCredits - facts.apiSpentToday,
  );
  const trustedCreditsLeft = Math.max(
    0,
    facts.trustedCredits - facts.apiSpentTotal,
  );
  return {
    unlocked: false,
    source: ApiUnlockSource.LOCKED,
    unlocksAt: waitBlocked ? null : endsAt,
    remainingToday: dailyCapLeft + trustedCreditsLeft,
    dailyCapLeft,
    trustedCreditsLeft,
  };
}
