import { getFreeTierCreditRatio } from "@/vibe/agent/models/models";

import { CREDIT_SCALE, toLedgerCredits } from "./precision";

/**
 * Every check before a charge compares listed (paid-price) credits. Free
 * credits keep the pre-ramp price (getFreeTierCreditRatio), so one free credit
 * pays for more than one listed credit. Comparing a listed cost with the plain
 * balance refused free users whose credits covered the charge (2026-12-21,
 * first price step, until 2026-12-27).
 *
 * `apiProvider` must be the provider the later charge names: the free price
 * differs per provider, and a charge without one uses the standard price.
 */

/** Listed credits a wallet can pay, rounded down to what the charge accepts. */
export function listedSpendable(
  wallet: { free: number; paid: number },
  apiProvider: string | undefined,
): number {
  const ratio = getFreeTierCreditRatio(apiProvider);
  if (ratio === 1) {
    return wallet.free + wallet.paid;
  }
  // 1e-4 of a ledger step absorbs float noise; the charge rounds it away.
  const listedFree =
    Math.floor((wallet.free / ratio) * CREDIT_SCALE + 1e-4) / CREDIT_SCALE;
  return toLedgerCredits(listedFree + wallet.paid);
}

/** Free credits that a charge of `listed` credits draws from a free wallet. */
export function freeCreditCost(
  listed: number,
  apiProvider: string | undefined,
): number {
  const ratio = getFreeTierCreditRatio(apiProvider);
  return ratio === 1 ? listed : toLedgerCredits(listed * ratio);
}

/** A live hold, priced like the charge that will settle it. */
export interface HeldCredits {
  /** Listed credits of the provider below. */
  amount: number;
  apiProvider: string | null;
}

/**
 * The credits left for a charge of `apiProvider` once every hold is paid.
 * One free credit pays for a different number of listed credits per provider,
 * so holds are taken from the wallet and never summed against one rate: a hold
 * granted at the standard price filled the wallet, and the OpenRouter charge
 * beside it was refused at settlement (HNqWQTh68bJrVdlo, 2026-12-30).
 *
 * Holds settle in any order. The least favourable one for this charge counts:
 * holds that draw more free credits per listed credit take free credits first,
 * the others take paid credits first. A side below zero means that the holds
 * already exceed the wallet.
 */
export function walletBesideHolds(
  wallet: { free: number; paid: number },
  holds: readonly HeldCredits[],
  apiProvider: string | undefined,
): { free: number; paid: number } {
  const ownRatio = getFreeTierCreditRatio(apiProvider);
  const priced = holds
    .map(({ amount, apiProvider: provider }) => ({
      amount,
      ratio: getFreeTierCreditRatio(provider ?? undefined),
    }))
    .toSorted((a, b) => b.ratio - a.ratio);
  let { free, paid } = wallet;
  for (const { amount, ratio } of priced) {
    if (ratio >= ownRatio) {
      const fromFree = Math.min(amount, Math.max(0, free) / ratio);
      free -= fromFree * ratio;
      paid -= amount - fromFree;
    }
  }
  for (const { amount, ratio } of priced.toReversed()) {
    if (ratio < ownRatio) {
      const fromPaid = Math.min(amount, Math.max(0, paid));
      paid -= fromPaid;
      free -= (amount - fromPaid) * ratio;
    }
  }
  return { free, paid };
}
