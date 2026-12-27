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
