/**
 * High-demand per-visitor daily limit for the shared free-tier pool (pure, unit tested).
 *
 * Max 2026-12-14: once HIGH_DEMAND_START_SHARE (50%) of the daily pool is spent,
 * every free visitor (lead/user without a paid plan, including linked IP and
 * related-account pools) may use at most HIGH_DEMAND_DAILY_LIMIT (20) credits in
 * total that UTC day. Credits already used earlier that UTC day count; anyone
 * who has already used >= 20 credits waits for the 00:00 UTC reset or uses paid
 * credits. Before 50%, the normal per-visitor and per-IP limits apply unchanged.
 *
 * Replaces the previous 80% newcomer-only reserve (a newcomer still gets up to
 * 20 credits that day, the same as everyone else). The 80% end-of-day request
 * taper (./taper) remains active on top so expensive single requests step aside
 * when the remaining shared pool gets small.
 */

import {
  HIGH_DEMAND_DAILY_LIMIT,
  HIGH_DEMAND_START_SHARE,
  POOL_EXHAUSTED_LEFT_SHARE,
} from "./constants";

export type PublicCapPhase = "normal" | "limited" | "exhausted";

/** True once what is left of the shared pool is too little to serve a request. */
export function poolExhausted(capAmount: number, spendToday: number): boolean {
  return (
    capAmount > 0 &&
    capAmount - spendToday < capAmount * POOL_EXHAUSTED_LEFT_SHARE
  );
}

/** True once the shared daily pool has reached HIGH_DEMAND_START_SHARE. */
export function highDemandActive(
  capAmount: number,
  spendToday: number,
): boolean {
  return capAmount > 0 && spendToday >= capAmount * HIGH_DEMAND_START_SHARE;
}

/** Current enforcement phase for the shared daily free-tier pool. */
export function publicCapPhase(
  capAmount: number,
  spendToday: number,
): PublicCapPhase {
  if (poolExhausted(capAmount, spendToday)) {
    return "exhausted";
  }
  return highDemandActive(capAmount, spendToday) ? "limited" : "normal";
}

/**
 * Free credits a visitor (or linked IP/account pool) may still use today once
 * high-demand mode is active. `usedToday` includes settled spend today plus
 * live in-flight reservations.
 */
export function highDemandCreditsLeft(usedToday: number): number {
  return Math.max(0, HIGH_DEMAND_DAILY_LIMIT - Math.max(0, usedToday));
}
