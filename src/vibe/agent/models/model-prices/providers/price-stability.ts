/**
 * Keeps refreshed prices stable where the provider's number is noisy, so a
 * price refresh never flip-flops between values that mean the same tariff.
 */

import { CREDIT_VALUE_USD } from "@/products/constants";

/** Float slack for decimal comparisons. */
const EPSILON = 1e-9;

/**
 * Credits per second implied by a cent-rounded clip quote.
 *
 * Venice's /video/quote rounds each clip price to the cent, so `usd / seconds`
 * carries rounding noise (a 45 s quote of $11.47 reads 25.4889 credits/s for a
 * 25.5 tariff). Every rate inside the rounding interval
 * [(usd - 0.005) / seconds, (usd + 0.005) / seconds] explains the quote; this
 * returns the one with the fewest decimals, and the highest of those, so the
 * result never sits below the true tariff and the same tariff always yields
 * the same number.
 */
export function rateFromCentRoundedQuote(usd: number, seconds: number): number {
  const lo = (usd - 0.005) / seconds / CREDIT_VALUE_USD;
  const hi = (usd + 0.005) / seconds / CREDIT_VALUE_USD;
  for (let decimals = 0; decimals <= 4; decimals++) {
    const factor = 10 ** decimals;
    const candidate = Math.floor(hi * factor + EPSILON) / factor;
    if (candidate > 0 && candidate >= lo - EPSILON) {
      return candidate;
    }
  }
  return Number((usd / seconds / CREDIT_VALUE_USD).toFixed(4));
}

/**
 * Replicate's p50 price is the median of recent runs and moves a cent either
 * way between refreshes ($0.049 / $0.050 / $0.051 for meta/musicgen within a
 * week). Within this band below the current price the current price stays.
 */
export const MEDIAN_PRICE_JITTER_BAND = 0.05;

/**
 * The price to store for a median-based provider price: rises always (never
 * bill under cost), falls only when the drop exceeds the jitter band.
 */
export function stickyMedianPrice(
  current: number | undefined,
  next: number,
): number {
  if (current === undefined || next >= current) {
    return next;
  }
  return next < current * (1 - MEDIAN_PRICE_JITTER_BAND) ? next : current;
}
