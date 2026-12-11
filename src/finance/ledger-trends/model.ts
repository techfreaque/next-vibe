/**
 * Ledger trend and forecast model (pure).
 *
 * Input is a contiguous run of calendar months with booked revenue and
 * expenses (company ledger, closing journals left out). The trend side
 * returns per-month figures with year-over-year and 3-month moving averages,
 * a least-squares slope per metric, a direction and the accounts that moved
 * most between the last three months and the three before. The forecast side
 * projects revenue and expenses: linear trend, with a calendar-month seasonal
 * index once two full years exist, an 80 % band from the fit residuals, a
 * backtest on the last three known months, and contracted recurring revenue
 * as a floor. Everything is deterministic and explainable from the inputs.
 */

import {
  ForecastMethod,
  type ForecastMethodType,
  TrendDirection,
  type TrendDirectionType,
} from "./enum";

export interface MonthAmounts {
  /** "YYYY-MM" */
  month: string;
  revenue: number;
  expenses: number;
}

export interface AccountMonthAmount {
  month: string;
  accountId: string;
  code: string;
  name: string;
  /** Positive = revenue earned or expense incurred. */
  amount: number;
  isRevenue: boolean;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/** "YYYY-MM" of a date (UTC). */
export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** First day (UTC) of a "YYYY-MM" month shifted by `offset` months. */
export function monthStart(month: string, offset = 0): Date {
  const [year, mon] = month.split("-").map(Number);
  return new Date(Date.UTC(year, mon - 1 + offset, 1));
}

/** `count` consecutive months ending with `lastMonth` (inclusive). */
export function monthRange(lastMonth: string, count: number): string[] {
  const months: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    months.push(monthKey(monthStart(lastMonth, -i)));
  }
  return months;
}

/** The `count` months after `lastMonth`. */
export function nextMonths(lastMonth: string, count: number): string[] {
  const months: string[] = [];
  for (let i = 1; i <= count; i += 1) {
    months.push(monthKey(monthStart(lastMonth, i)));
  }
  return months;
}

/** Fill gaps with zero so every month in `months` has a row. */
export function fillMonths(
  months: readonly string[],
  rows: readonly MonthAmounts[],
): MonthAmounts[] {
  const byMonth = new Map(rows.map((row) => [row.month, row]));
  return months.map(
    (month) => byMonth.get(month) ?? { month, revenue: 0, expenses: 0 },
  );
}

export interface LinearFit {
  intercept: number;
  slope: number;
}

/** Ordinary least squares on x = 0..n-1. */
export function linearFit(values: readonly number[]): LinearFit {
  const n = values.length;
  if (n === 0) {
    return { intercept: 0, slope: 0 };
  }
  if (n === 1) {
    return { intercept: values[0], slope: 0 };
  }
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((sum, v) => sum + v, 0) / n;
  let num = 0;
  let den = 0;
  values.forEach((v, x) => {
    num += (x - meanX) * (v - meanY);
    den += (x - meanX) ** 2;
  });
  const slope = den === 0 ? 0 : num / den;
  return { intercept: meanY - slope * meanX, slope };
}

/** Slope below 1 % of the average level per month counts as flat. */
const FLAT_SHARE = 0.01;

export function trendDirection(
  slope: number,
  average: number,
): TrendDirectionType {
  const scale = Math.abs(average);
  if (scale === 0) {
    return slope > 0
      ? TrendDirection.UP
      : slope < 0
        ? TrendDirection.DOWN
        : TrendDirection.FLAT;
  }
  if (Math.abs(slope) < scale * FLAT_SHARE) {
    return TrendDirection.FLAT;
  }
  return slope > 0 ? TrendDirection.UP : TrendDirection.DOWN;
}

export function changePercent(current: number, base: number): number | null {
  if (base === 0) {
    return null;
  }
  return round2(((current - base) / Math.abs(base)) * 100);
}

export interface MetricSummary {
  total: number;
  average: number;
  slopePerMonth: number;
  slopePercentOfAverage: number | null;
  direction: TrendDirectionType;
  lastMonth: number;
  monthOverMonthPercent: number | null;
  yearOverYearPercent: number | null;
}

export interface TrendMonthRow {
  month: string;
  revenue: number;
  expenses: number;
  result: number;
  marginPercent: number | null;
  revenueYoyPercent: number | null;
  expensesYoyPercent: number | null;
  revenueMovingAverage: number | null;
  expensesMovingAverage: number | null;
}

export interface TrendMover {
  accountId: string;
  code: string;
  name: string;
  isRevenue: boolean;
  recent: number;
  prior: number;
  change: number;
  changePercent: number | null;
}

export interface TrendResult {
  months: TrendMonthRow[];
  revenue: MetricSummary;
  expenses: MetricSummary;
  result: MetricSummary;
  movers: TrendMover[];
}

function summarize(
  values: readonly number[],
  priorYear: readonly (number | null)[],
): MetricSummary {
  const total = values.reduce((sum, v) => sum + v, 0);
  const average = values.length ? total / values.length : 0;
  const { slope } = linearFit(values);
  const last = values.at(-1) ?? 0;
  const previous = values.length > 1 ? values[values.length - 2] : null;
  const lastPriorYear = priorYear.at(-1) ?? null;
  return {
    total: round2(total),
    average: round2(average),
    slopePerMonth: round2(slope),
    slopePercentOfAverage:
      average === 0 ? null : round2((slope / Math.abs(average)) * 100),
    direction: trendDirection(slope, average),
    lastMonth: round2(last),
    monthOverMonthPercent:
      previous === null ? null : changePercent(last, previous),
    yearOverYearPercent:
      lastPriorYear === null ? null : changePercent(last, lastPriorYear),
  };
}

function movingAverage(
  values: readonly number[],
  index: number,
  span: number,
): number | null {
  if (index + 1 < span) {
    return null;
  }
  let sum = 0;
  for (let i = index - span + 1; i <= index; i += 1) {
    sum += values[i];
  }
  return round2(sum / span);
}

/**
 * Trend over `window` (filled, oldest first). `priorYear` holds the same
 * months one year earlier, or null where the books did not reach back.
 */
export function computeTrend(
  span: readonly MonthAmounts[],
  priorYear: readonly (MonthAmounts | null)[],
  accountMonths: readonly AccountMonthAmount[],
  moverLimit = 10,
  /** First month with bookings: earlier empty months stay out of the statistics. */
  firstBookedMonth: string | null = null,
): TrendResult {
  const revenue = span.map((m) => m.revenue);
  const expenses = span.map((m) => m.expenses);
  const result = span.map((m) => m.revenue - m.expenses);
  const statsStart = firstBookedMonth
    ? Math.max(
        0,
        span.findIndex((m) => m.month >= firstBookedMonth),
      )
    : 0;
  const stats = (values: readonly number[]): number[] =>
    values.slice(statsStart);
  const priorStats = <T>(values: readonly T[]): T[] => values.slice(statsStart);
  const months = span.map((m, index): TrendMonthRow => {
    const prior = priorYear[index] ?? null;
    return {
      month: m.month,
      revenue: round2(m.revenue),
      expenses: round2(m.expenses),
      result: round2(m.revenue - m.expenses),
      marginPercent:
        m.revenue === 0
          ? null
          : round2(((m.revenue - m.expenses) / m.revenue) * 100),
      revenueYoyPercent: prior ? changePercent(m.revenue, prior.revenue) : null,
      expensesYoyPercent: prior
        ? changePercent(m.expenses, prior.expenses)
        : null,
      revenueMovingAverage: movingAverage(revenue, index, 3),
      expensesMovingAverage: movingAverage(expenses, index, 3),
    };
  });

  return {
    months,
    revenue: summarize(
      stats(revenue),
      priorStats(priorYear.map((p) => (p ? p.revenue : null))),
    ),
    expenses: summarize(
      stats(expenses),
      priorStats(priorYear.map((p) => (p ? p.expenses : null))),
    ),
    result: summarize(
      stats(result),
      priorStats(priorYear.map((p) => (p ? p.revenue - p.expenses : null))),
    ),
    movers: topMovers(
      span.map((m) => m.month),
      accountMonths,
      moverLimit,
    ),
  };
}

/** Accounts with the largest change: last 3 months against the 3 before. */
export function topMovers(
  months: readonly string[],
  accountMonths: readonly AccountMonthAmount[],
  limit: number,
): TrendMover[] {
  if (months.length < 6) {
    return [];
  }
  const recentMonths = new Set(months.slice(-3));
  const priorMonths = new Set(months.slice(-6, -3));
  const byAccount = new Map<string, TrendMover>();
  for (const row of accountMonths) {
    const inRecent = recentMonths.has(row.month);
    const inPrior = priorMonths.has(row.month);
    if (!inRecent && !inPrior) {
      continue;
    }
    const mover = byAccount.get(row.accountId) ?? {
      accountId: row.accountId,
      code: row.code,
      name: row.name,
      isRevenue: row.isRevenue,
      recent: 0,
      prior: 0,
      change: 0,
      changePercent: null,
    };
    if (inRecent) {
      mover.recent += row.amount;
    } else {
      mover.prior += row.amount;
    }
    byAccount.set(row.accountId, mover);
  }
  return [...byAccount.values()]
    .map((mover) => ({
      ...mover,
      recent: round2(mover.recent),
      prior: round2(mover.prior),
      change: round2(mover.recent - mover.prior),
      changePercent: changePercent(mover.recent, mover.prior),
    }))
    .filter((mover) => mover.change !== 0)
    .toSorted(
      (a, b) =>
        Math.abs(b.change) - Math.abs(a.change) || a.code.localeCompare(b.code),
    )
    .slice(0, limit);
}

/** Months of history needed before a seasonal index is used. */
export const SEASONAL_MIN_MONTHS = 24;
/** Months with bookings needed for a trend; fewer gives a plain average. */
export const TREND_MIN_MONTHS = 6;
/** z for a two-sided 80 % band. */
const BAND_Z = 1.2816;

export interface SeriesProjection {
  method: ForecastMethodType;
  values: number[];
  low: number[];
  high: number[];
}

/**
 * Seasonal index per calendar month: actual / fitted trend, averaged over
 * the years, normalised to a mean of 1. Months without a usable fitted value
 * keep 1.
 */
function seasonalIndex(
  history: readonly number[],
  months: readonly string[],
  fit: LinearFit,
): number[] {
  const sums = Array.from({ length: 12 }, () => 0);
  const counts = Array.from({ length: 12 }, () => 0);
  history.forEach((value, x) => {
    const fitted = fit.intercept + fit.slope * x;
    if (fitted <= 0) {
      return;
    }
    const calendarMonth = Number(months[x].slice(5, 7)) - 1;
    sums[calendarMonth] += value / fitted;
    counts[calendarMonth] += 1;
  });
  const raw = sums.map((sum, i) => (counts[i] ? sum / counts[i] : 1));
  const mean = raw.reduce((s, v) => s + v, 0) / 12;
  return mean > 0 ? raw.map((v) => v / mean) : raw.map(() => 1);
}

/** Project one series `horizon` months past the end of `history`. */
export function projectSeries(
  history: readonly number[],
  months: readonly string[],
  horizon: number,
): SeriesProjection {
  const booked = history.filter((v) => v !== 0).length;
  const lastMonth = months.at(-1) ?? monthKey(new Date());
  const futureMonths = nextMonths(lastMonth, horizon);

  if (booked < TREND_MIN_MONTHS) {
    const recent = history.slice(-Math.max(1, Math.min(3, history.length)));
    const average = recent.length
      ? recent.reduce((s, v) => s + v, 0) / recent.length
      : 0;
    const spread = stdDev(recent.map((v) => v - average));
    const value = Math.max(0, average);
    return {
      method: ForecastMethod.AVERAGE,
      values: futureMonths.map(() => round2(value)),
      low: futureMonths.map(() => round2(Math.max(0, value - BAND_Z * spread))),
      high: futureMonths.map(() => round2(value + BAND_Z * spread)),
    };
  }

  const fit = linearFit(history);
  const seasonal = history.length >= SEASONAL_MIN_MONTHS;
  const index = seasonal
    ? seasonalIndex(history, months, fit)
    : Array.from({ length: 12 }, () => 1);
  const factor = (month: string): number =>
    index[Number(month.slice(5, 7)) - 1];
  const residuals = history.map(
    (value, x) => value - (fit.intercept + fit.slope * x) * factor(months[x]),
  );
  const spread = stdDev(residuals);
  const values: number[] = [];
  const low: number[] = [];
  const high: number[] = [];
  futureMonths.forEach((month, i) => {
    const x = history.length + i;
    const point = Math.max(0, (fit.intercept + fit.slope * x) * factor(month));
    values.push(round2(point));
    low.push(round2(Math.max(0, point - BAND_Z * spread)));
    high.push(round2(point + BAND_Z * spread));
  });
  return {
    method: seasonal ? ForecastMethod.SEASONAL : ForecastMethod.LINEAR,
    values,
    low,
    high,
  };
}

function stdDev(values: readonly number[]): number {
  if (values.length < 2) {
    return 0;
  }
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance =
    values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Mean absolute percentage error when the last `holdout` months are
 * forecast from the months before them. Null when there is too little
 * history or the held-out months are all zero.
 */
export function backtestError(
  history: readonly number[],
  months: readonly string[],
  holdout = 3,
): number | null {
  if (history.length < TREND_MIN_MONTHS + holdout) {
    return null;
  }
  const train = history.slice(0, -holdout);
  const actual = history.slice(-holdout);
  const projection = projectSeries(train, months.slice(0, -holdout), holdout);
  let sum = 0;
  let count = 0;
  actual.forEach((value, i) => {
    if (value === 0) {
      return;
    }
    sum += Math.abs((value - projection.values[i]) / value);
    count += 1;
  });
  return count ? round2((sum / count) * 100) : null;
}

function sumOf(values: readonly number[]): number {
  return round2(values.reduce((acc, v) => acc + v, 0));
}

function averageOf(values: readonly number[]): number {
  return values.length ? round2(sumOf(values) / values.length) : 0;
}

export interface ForecastMonthRow {
  month: string;
  revenue: number;
  revenueLow: number;
  revenueHigh: number;
  contractedRevenue: number;
  expenses: number;
  expensesLow: number;
  expensesHigh: number;
  result: number;
}

export interface ForecastResult {
  revenueMethod: ForecastMethodType;
  expensesMethod: ForecastMethodType;
  revenueBacktestErrorPercent: number | null;
  expensesBacktestErrorPercent: number | null;
  historyAverageRevenue: number;
  historyAverageExpenses: number;
  totalRevenue: number;
  totalExpenses: number;
  totalResult: number;
  contractedFloorMonths: number;
  months: ForecastMonthRow[];
}

/**
 * Forecast from `history` (filled, oldest first). `contracted` maps a future
 * "YYYY-MM" to revenue already scheduled by recurring invoices; the revenue
 * forecast never goes below it.
 */
export function computeForecast(
  history: readonly MonthAmounts[],
  horizon: number,
  contracted: ReadonlyMap<string, number>,
): ForecastResult {
  const months = history.map((m) => m.month);
  const revenueHistory = history.map((m) => m.revenue);
  const expenseHistory = history.map((m) => m.expenses);
  const revenue = projectSeries(revenueHistory, months, horizon);
  const expenses = projectSeries(expenseHistory, months, horizon);
  const lastMonth = months.at(-1) ?? monthKey(new Date());

  let floorMonths = 0;
  const rows = revenue.values.map((value, i): ForecastMonthRow => {
    const month = monthKey(monthStart(lastMonth, i + 1));
    const floor = round2(contracted.get(month) ?? 0);
    const floored = Math.max(value, floor);
    if (floor > value) {
      floorMonths += 1;
    }
    return {
      month,
      revenue: round2(floored),
      revenueLow: round2(Math.max(revenue.low[i], floor)),
      revenueHigh: round2(Math.max(revenue.high[i], floor)),
      contractedRevenue: floor,
      expenses: expenses.values[i],
      expensesLow: expenses.low[i],
      expensesHigh: expenses.high[i],
      result: round2(floored - expenses.values[i]),
    };
  });

  return {
    revenueMethod: revenue.method,
    expensesMethod: expenses.method,
    revenueBacktestErrorPercent: backtestError(revenueHistory, months),
    expensesBacktestErrorPercent: backtestError(expenseHistory, months),
    historyAverageRevenue: averageOf(revenueHistory),
    historyAverageExpenses: averageOf(expenseHistory),
    totalRevenue: sumOf(rows.map((r) => r.revenue)),
    totalExpenses: sumOf(rows.map((r) => r.expenses)),
    totalResult: sumOf(rows.map((r) => r.result)),
    contractedFloorMonths: floorMonths,
    months: rows,
  };
}

/** Net amount of one run of a recurring schedule. */
export function recurringRunAmount(
  lines: readonly { quantity: number; unitPrice: number }[],
): number {
  return round2(lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0));
}

/**
 * Revenue per future month from one schedule: runs from `nextRunDate`
 * every 1/3/12 months, until `endDate`, inside `months`.
 */
export function scheduleRunsByMonth(
  schedule: {
    frequency: "MONTHLY" | "QUARTERLY" | "YEARLY";
    nextRunDate: string;
    endDate: string | null;
    amount: number;
  },
  months: readonly string[],
  into: Map<string, number>,
): void {
  const step =
    schedule.frequency === "MONTHLY"
      ? 1
      : schedule.frequency === "QUARTERLY"
        ? 3
        : 12;
  const wanted = new Set(months);
  const last = months.at(-1);
  if (!last) {
    return;
  }
  const endMonth = schedule.endDate ? schedule.endDate.slice(0, 7) : null;
  let month = schedule.nextRunDate.slice(0, 7);
  for (let guard = 0; guard < 400 && month <= last; guard += 1) {
    if (endMonth && month > endMonth) {
      break;
    }
    if (wanted.has(month)) {
      into.set(month, round2((into.get(month) ?? 0) + schedule.amount));
    }
    month = monthKey(monthStart(month, step));
  }
}
