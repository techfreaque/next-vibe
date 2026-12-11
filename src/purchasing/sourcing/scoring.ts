/**
 * Supplier scoring and quote comparison. Pure: no database, no locale.
 *
 * Money is exact: decimals are parsed into integer units (4 decimals) and
 * multiplied as BigInt, then rounded half-up to cents.
 */

import {
  RfqVendorStatus,
  type RfqVendorStatusValue,
  VendorRating,
  type VendorRatingValue,
} from "./enum";

export interface ScoreRules {
  onTimeWeight: number;
  fillRateWeight: number;
  billAccuracyWeight: number;
  responseWeight: number;
  atRiskBelow: number;
  watchBelow: number;
  quotePriceWeight: number;
  quoteLeadTimeWeight: number;
  quotePerformanceWeight: number;
}

/** Used until a company saves its own rules. */
export const DEFAULT_SCORE_RULES: ScoreRules = {
  onTimeWeight: 40,
  fillRateWeight: 30,
  billAccuracyWeight: 20,
  responseWeight: 10,
  atRiskBelow: 60,
  watchBelow: 80,
  quotePriceWeight: 60,
  quoteLeadTimeWeight: 20,
  quotePerformanceWeight: 20,
};

/** A bill line is accurate when its unit price is within 0.5 % of the order price. */
export const BILL_PRICE_TOLERANCE = 0.005;

const SCALE = BigInt(10_000);

/** Decimal string or number into integer units of 1/10,000. */
export function toUnits(value: string | number): bigint {
  const text = typeof value === "number" ? value.toFixed(4) : value.trim();
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
  if (!match) {
    return BigInt(0);
  }
  const fraction = (match[3] ?? "").padEnd(5, "0");
  let units = BigInt(match[2]) * SCALE + BigInt(fraction.slice(0, 4));
  if (Number(fraction[4]) >= 5) {
    units += BigInt(1);
  }
  return match[1] === "-" ? -units : units;
}

/** quantity x unit price, rounded half-up to cents. */
export function lineAmountCents(
  quantity: string | number,
  unitPrice: string | number,
): bigint {
  const product = toUnits(quantity) * toUnits(unitPrice);
  // product has 8 decimals; cents have 2.
  const divisor = BigInt(1_000_000);
  const half = divisor / BigInt(2);
  return product >= BigInt(0)
    ? (product + half) / divisor
    : -((-product + half) / divisor);
}

export function centsToDecimal(cents: bigint): string {
  const negative = cents < BigInt(0);
  const abs = negative ? -cents : cents;
  const whole = abs / BigInt(100);
  const rest = (abs % BigInt(100)).toString().padStart(2, "0");
  return `${negative ? "-" : ""}${whole.toString()}.${rest}`;
}

/** Share as 0..1, or null when there is nothing to measure. */
export function rate(part: number, whole: number): number | null {
  return whole > 0 ? part / whole : null;
}

export interface VendorKpis {
  onTimeRate: number | null;
  fillRate: number | null;
  billAccuracyRate: number | null;
  responseRate: number | null;
}

/**
 * Weighted 0-100 score over the KPIs that have data. A KPI without data does
 * not count as zero: its weight is left out, so a new supplier is not punished
 * for a missing history. No KPI with data -> null.
 */
export function performanceScore(
  kpis: VendorKpis,
  rules: ScoreRules,
): number | null {
  const parts: Array<[number | null, number]> = [
    [kpis.onTimeRate, rules.onTimeWeight],
    [kpis.fillRate, rules.fillRateWeight],
    [kpis.billAccuracyRate, rules.billAccuracyWeight],
    [kpis.responseRate, rules.responseWeight],
  ];
  let weighted = 0;
  let weights = 0;
  for (const [value, weight] of parts) {
    if (value !== null && weight > 0) {
      weighted += value * weight;
      weights += weight;
    }
  }
  return weights > 0 ? Math.round((weighted / weights) * 1000) / 10 : null;
}

export function ratingFor(
  score: number | null,
  rules: ScoreRules,
): VendorRatingValue {
  if (score === null) {
    return VendorRating.NO_DATA;
  }
  if (score < rules.atRiskBelow) {
    return VendorRating.AT_RISK;
  }
  if (score < rules.watchBelow) {
    return VendorRating.WATCH;
  }
  return VendorRating.GOOD;
}

export interface CompareLine {
  id: string;
  quantity: string;
}

export interface CompareQuote {
  vendorId: string;
  status: RfqVendorStatusValue;
  leadTimeDays: number | null;
  validUntil: string | null;
  /** Unit price per RFQ line id. */
  prices: ReadonlyMap<string, string>;
  /** Supplier performance score 0-100, null when there is no history. */
  performanceScore: number | null;
}

export interface CompareWeights {
  price: number;
  leadTime: number;
  performance: number;
}

export interface QuoteRanking {
  vendorId: string;
  totalCents: bigint;
  quotedLines: number;
  complete: boolean;
  expired: boolean;
  priceScore: number | null;
  leadTimeScore: number | null;
  performanceScore: number | null;
  weightedScore: number | null;
  rank: number | null;
}

/**
 * Ranks the quotes of one RFQ. Only complete, still valid quotes are ranked
 * (a partial quote cannot be compared on total price). Each criterion scores
 * 0..1 relative to the best eligible quote; criteria without data drop out
 * of that supplier's weighting.
 */
export function compareQuotes(
  lines: readonly CompareLine[],
  quotes: readonly CompareQuote[],
  weights: CompareWeights,
  today: string,
): { rankings: QuoteRanking[]; bestPriceByLine: Map<string, string> } {
  const bestPriceByLine = new Map<string, string>();
  const bestUnitsByLine = new Map<string, bigint>();
  const base = quotes
    .filter((quote) => quote.status === RfqVendorStatus.QUOTED)
    .map((quote) => {
      let totalCents = BigInt(0);
      let quotedLines = 0;
      for (const line of lines) {
        const price = quote.prices.get(line.id);
        if (price === undefined) {
          continue;
        }
        quotedLines += 1;
        totalCents += lineAmountCents(line.quantity, price);
        const units = toUnits(price);
        const best = bestUnitsByLine.get(line.id);
        if (best === undefined || units < best) {
          bestUnitsByLine.set(line.id, units);
          bestPriceByLine.set(line.id, quote.vendorId);
        }
      }
      const expired = quote.validUntil !== null && quote.validUntil < today;
      return {
        quote,
        totalCents,
        quotedLines,
        complete: lines.length > 0 && quotedLines === lines.length,
        expired,
      };
    });

  const eligible = base.filter((entry) => entry.complete && !entry.expired);
  const minTotal = eligible.reduce<bigint | null>(
    (min, entry) =>
      min === null || entry.totalCents < min ? entry.totalCents : min,
    null,
  );
  const leadTimes = eligible
    .map((entry) => entry.quote.leadTimeDays)
    .filter((days): days is number => days !== null);
  const minLead = leadTimes.length > 0 ? Math.min(...leadTimes) : null;

  const scored = base.map((entry): QuoteRanking => {
    const eligibleEntry = entry.complete && !entry.expired;
    const priceScore =
      eligibleEntry && minTotal !== null
        ? entry.totalCents === BigInt(0)
          ? 1
          : Number(minTotal) / Number(entry.totalCents)
        : null;
    const leadTimeScore =
      eligibleEntry && minLead !== null && entry.quote.leadTimeDays !== null
        ? (minLead + 1) / (entry.quote.leadTimeDays + 1)
        : null;
    const perf =
      eligibleEntry && entry.quote.performanceScore !== null
        ? entry.quote.performanceScore / 100
        : null;
    let weighted = 0;
    let total = 0;
    for (const [value, weight] of [
      [priceScore, weights.price],
      [leadTimeScore, weights.leadTime],
      [perf, weights.performance],
    ] as const) {
      if (value !== null && weight > 0) {
        weighted += value * weight;
        total += weight;
      }
    }
    return {
      vendorId: entry.quote.vendorId,
      totalCents: entry.totalCents,
      quotedLines: entry.quotedLines,
      complete: entry.complete,
      expired: entry.expired,
      priceScore: round3(priceScore),
      leadTimeScore: round3(leadTimeScore),
      performanceScore: entry.quote.performanceScore,
      weightedScore:
        eligibleEntry && total > 0
          ? Math.round((weighted / total) * 1000) / 10
          : null,
      rank: null,
    };
  });

  const ranked = scored
    .filter((entry) => entry.weightedScore !== null)
    .toSorted(
      (left, right) =>
        (right.weightedScore ?? 0) - (left.weightedScore ?? 0) ||
        Number(left.totalCents - right.totalCents),
    );
  ranked.forEach((entry, index) => {
    entry.rank = index + 1;
  });
  return {
    rankings: scored.toSorted(
      (left, right) =>
        (left.rank ?? Number.MAX_SAFE_INTEGER) -
          (right.rank ?? Number.MAX_SAFE_INTEGER) ||
        Number(left.totalCents - right.totalCents),
    ),
    bestPriceByLine,
  };
}

function round3(value: number | null): number | null {
  return value === null ? null : Math.round(value * 1000) / 1000;
}
