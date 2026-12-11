/**
 * Minimum cash reserve, pure.
 *
 * Required reserve = the larger of the policy floor and N months of average
 * running costs. Over the horizon, planned bill payments (with a safety
 * margin) leave the bank and a chosen share of receivables due comes in. The
 * day-by-day walk shows the lowest balance and the first day the balance
 * would fall under the reserve.
 */

export interface ReservePolicyInput {
  reserveMonths: number;
  minimumCents: number;
  horizonDays: number;
  outflowBufferPercent: number;
  receivablesPercent: number;
}

export interface DatedCents {
  date: string;
  cents: number;
}

export interface ReserveDay {
  date: string;
  outflowCents: number;
  inflowCents: number;
  balanceCents: number;
}

export type ReserveState = "ok" | "tight" | "short";

export interface ReserveResult {
  requiredCents: number;
  costBasedCents: number;
  outflowCents: number;
  bufferedOutflowCents: number;
  inflowCents: number;
  countedInflowCents: number;
  projectedCents: number;
  headroomCents: number;
  /** Cash that can be spent today without touching the reserve. */
  freeCashCents: number;
  state: ReserveState;
  breachDate: string | null;
  lowestCents: number;
  lowestDate: string;
  days: ReserveDay[];
}

function percentOf(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}

export function computeCashReserve(params: {
  cashCents: number;
  monthlyCostCents: number;
  policy: ReservePolicyInput;
  outflows: readonly DatedCents[];
  inflows: readonly DatedCents[];
  today: string;
}): ReserveResult {
  const { policy, today } = params;
  const costBasedCents = Math.round(
    Math.max(0, params.monthlyCostCents) * policy.reserveMonths,
  );
  const requiredCents = Math.max(policy.minimumCents, costBasedCents);
  const multiplier = 1 + policy.outflowBufferPercent / 100;

  const byDay = new Map<string, { out: number; in: number }>();
  const dayOf = (date: string): string => (date < today ? today : date);
  for (const row of params.outflows) {
    const day = byDay.get(dayOf(row.date)) ?? { out: 0, in: 0 };
    day.out += Math.round(row.cents * multiplier);
    byDay.set(dayOf(row.date), day);
  }
  for (const row of params.inflows) {
    const day = byDay.get(dayOf(row.date)) ?? { out: 0, in: 0 };
    day.in += percentOf(row.cents, policy.receivablesPercent);
    byDay.set(dayOf(row.date), day);
  }

  let balance = params.cashCents;
  let lowestCents = balance;
  let lowestDate = today;
  let breachDate: string | null = balance < requiredCents ? today : null;
  const days: ReserveDay[] = [];
  for (const [date, flow] of [...byDay.entries()].toSorted(([a], [b]) =>
    a.localeCompare(b),
  )) {
    balance += flow.in - flow.out;
    days.push({
      date,
      outflowCents: flow.out,
      inflowCents: flow.in,
      balanceCents: balance,
    });
    if (balance < lowestCents) {
      lowestCents = balance;
      lowestDate = date;
    }
    if (breachDate === null && balance < requiredCents) {
      breachDate = date;
    }
  }

  const outflowCents = params.outflows.reduce((sum, row) => sum + row.cents, 0);
  const inflowCents = params.inflows.reduce((sum, row) => sum + row.cents, 0);
  const bufferedOutflowCents = days.reduce((sum, d) => sum + d.outflowCents, 0);
  const countedInflowCents = days.reduce((sum, d) => sum + d.inflowCents, 0);
  const projectedCents =
    params.cashCents - bufferedOutflowCents + countedInflowCents;
  // The lowest point decides: the final balance is never below it.
  const headroomCents = lowestCents - requiredCents;
  const state: ReserveState =
    params.cashCents < requiredCents
      ? "short"
      : breachDate !== null
        ? "tight"
        : "ok";
  return {
    requiredCents,
    costBasedCents,
    outflowCents,
    bufferedOutflowCents,
    inflowCents,
    countedInflowCents,
    projectedCents,
    headroomCents,
    freeCashCents: Math.max(0, headroomCents),
    state,
    breachDate,
    lowestCents,
    lowestDate,
    days,
  };
}

/** Average of the month totals; months without bookings count as zero. */
export function averageMonthlyCents(monthTotals: readonly number[]): number {
  if (monthTotals.length === 0) {
    return 0;
  }
  return Math.round(
    monthTotals.reduce((sum, value) => sum + value, 0) / monthTotals.length,
  );
}
