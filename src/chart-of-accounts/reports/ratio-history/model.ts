/**
 * Ratio history, pure: which ratios, how they are read from the financial
 * analysis model, which way is better, and how a series is compared
 * (change to the previous period, history average, trend).
 */

import { changePercent, linearFit } from "@/finance/ledger-trends/model";

import type { FinancialAnalysisComputation } from "../financial-analysis/model";
import { RatioDirection, type RatioDirectionValue } from "./enum";

/**
 * Bump when a formula in financial-analysis/model.ts changes meaning, so
 * saved snapshots of the old formulas are compared as such.
 */
export const RATIO_FORMULA_VERSION = "fa-1";

/** Ratios kept in the history; "percent" ones are shares shown x100. */
export const RATIO_KEYS = [
  "currentRatio",
  "quickRatio",
  "cashRatio",
  "grossMargin",
  "operatingMargin",
  "netMargin",
  "roa",
  "roe",
  "debtRatio",
  "equityRatio",
  "debtToEquity",
  "interestCoverage",
  "assetTurnover",
  "dso",
  "dpo",
  "dio",
] as const;
export type RatioKey = (typeof RATIO_KEYS)[number];

export const AMOUNT_KEYS = [
  "revenue",
  "netProfit",
  "totalAssets",
  "totalEquity",
  "cash",
] as const;
export type AmountKey = (typeof AMOUNT_KEYS)[number];

/** +1 when higher is better, -1 when lower is better. */
export const RATIO_POLARITY: Record<RatioKey, 1 | -1> = {
  currentRatio: 1,
  quickRatio: 1,
  cashRatio: 1,
  grossMargin: 1,
  operatingMargin: 1,
  netMargin: 1,
  roa: 1,
  roe: 1,
  debtRatio: -1,
  equityRatio: 1,
  debtToEquity: -1,
  interestCoverage: 1,
  assetTurnover: 1,
  dso: -1,
  dpo: 1,
  dio: -1,
};

export const RATIO_UNIT: Record<RatioKey, "ratio" | "percent" | "days"> = {
  currentRatio: "ratio",
  quickRatio: "ratio",
  cashRatio: "ratio",
  grossMargin: "percent",
  operatingMargin: "percent",
  netMargin: "percent",
  roa: "percent",
  roe: "percent",
  debtRatio: "percent",
  equityRatio: "percent",
  debtToEquity: "ratio",
  interestCoverage: "ratio",
  assetTurnover: "ratio",
  dso: "days",
  dpo: "days",
  dio: "days",
};

export function readRatios(
  analysis: FinancialAnalysisComputation,
): Record<RatioKey, number | null> {
  const { liquidity, profitability, debt, efficiency } = analysis;
  return {
    currentRatio: liquidity.currentRatio.current,
    quickRatio: liquidity.quickRatio.current,
    cashRatio: liquidity.cashRatio.current,
    grossMargin: profitability.grossMargin.current,
    operatingMargin: profitability.operatingMargin.current,
    netMargin: profitability.netMargin.current,
    roa: profitability.roa.current,
    roe: profitability.roe.current,
    debtRatio: debt.debtRatio.current,
    equityRatio: debt.equityRatio.current,
    debtToEquity: debt.debtToEquity.current,
    interestCoverage: debt.interestCoverage.current,
    assetTurnover: efficiency.assetTurnover.current,
    dso: efficiency.dso.current,
    dpo: efficiency.dpo.current,
    dio: efficiency.dio.current,
  };
}

export function readAmounts(
  analysis: FinancialAnalysisComputation,
): Record<AmountKey, number> {
  const totals = analysis.baseTotals.current;
  return {
    revenue: totals.revenue,
    netProfit: totals.netProfit,
    totalAssets: totals.totalAssets,
    totalEquity: totals.totalEquity,
    cash: totals.cash,
  };
}

export interface SeriesComparison {
  latest: number | null;
  previous: number | null;
  changePercent: number | null;
  average: number | null;
  /** Latest minus average, in the ratio's own unit. */
  vsAverage: number | null;
  direction: RatioDirectionValue;
}

/** Known values needed before a direction is shown. */
const MIN_TREND_POINTS = 3;
/** Below 2 % of the average level per period counts as stable. */
const STABLE_SHARE = 0.02;

/**
 * Compare the newest known value of a series with the one before, with the
 * average of all known values, and the least-squares trend over them read
 * through the ratio's polarity. Needs 3 known values for a direction.
 */
export function compareSeries(
  values: readonly (number | null)[],
  polarity: 1 | -1,
): SeriesComparison {
  const known = values.filter((value): value is number => value !== null);
  const latest = known.at(-1) ?? null;
  const previous = known.length >= 2 ? (known.at(-2) ?? null) : null;
  const average =
    known.length > 0
      ? known.reduce((sum, value) => sum + value, 0) / known.length
      : null;
  let direction: RatioDirectionValue = RatioDirection.UNKNOWN;
  if (known.length >= MIN_TREND_POINTS && average !== null) {
    const { slope } = linearFit(known);
    const scale = Math.abs(average);
    if (
      (scale === 0 && slope === 0) ||
      (scale > 0 && Math.abs(slope) < scale * STABLE_SHARE)
    ) {
      direction = RatioDirection.STABLE;
    } else {
      direction =
        slope * polarity > 0
          ? RatioDirection.IMPROVING
          : RatioDirection.WORSENING;
    }
  }
  return {
    latest,
    previous,
    changePercent:
      latest !== null && previous !== null
        ? changePercent(latest, previous)
        : null,
    average: average === null ? null : Math.round(average * 10_000) / 10_000,
    vsAverage:
      latest !== null && average !== null
        ? Math.round((latest - average) * 10_000) / 10_000
        : null,
    direction,
  };
}

export interface PeriodSpan {
  label: string;
  start: string;
  end: string;
  /** The current period, only booked up to today. */
  partial: boolean;
}

function iso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * The last `count` periods of a kind, oldest first, ending with the period
 * that contains `today` (partial, up to today).
 */
export function periodSpans(
  kind: "year" | "quarter" | "month",
  count: number,
  today: string,
): PeriodSpan[] {
  const now = new Date(`${today}T00:00:00.000Z`);
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const stepMonths = kind === "year" ? 12 : kind === "quarter" ? 3 : 1;
  const firstMonth =
    kind === "year" ? 0 : kind === "quarter" ? month - (month % 3) : month;
  const spans: PeriodSpan[] = [];
  for (let back = count - 1; back >= 0; back -= 1) {
    const start = new Date(Date.UTC(year, firstMonth - back * stepMonths, 1));
    const next = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + stepMonths, 1),
    );
    const end = new Date(next.getTime() - 86_400_000);
    const partial = back === 0;
    const startYear = start.getUTCFullYear();
    const label =
      kind === "year"
        ? String(startYear)
        : kind === "quarter"
          ? `${startYear}-Q${Math.floor(start.getUTCMonth() / 3) + 1}`
          : iso(start).slice(0, 7);
    spans.push({
      label,
      start: iso(start),
      end: partial ? today : iso(end),
      partial,
    });
  }
  return spans;
}
