import { bankUnits, formatUnits } from "../../bank/reconciliation-plan";

export interface BalanceSnapshot {
  day: string;
  amount: string;
}

/** Day totals in four-decimal amount strings, keyed by booking day. */
export interface DayTotals {
  ledger: ReadonlyMap<string, string>;
  private: ReadonlyMap<string, { amount: string; count: number }>;
  /** Bank lines saved but not booked to the ledger yet. */
  open: ReadonlyMap<string, string>;
  /** Movements waiting for the owner's business or private decision. */
  pending: ReadonlyMap<string, string>;
}

export interface BalancePeriod {
  /** Exclusive: the day of the previous bank balance. */
  after: string;
  through: string;
  openingBalance: string;
  closingBalance: string;
  bankChange: string;
  ledgerChange: string;
  privateSum: string;
  privateCount: number;
  openLines: string;
  pendingReview: string;
  /** Bank change minus everything explained by the books. Zero means the period reconciles. */
  difference: string;
}

function within(day: string, after: string, through: string): boolean {
  return day > after && day <= through;
}

function sumWithin(
  totals: ReadonlyMap<string, string>,
  after: string,
  through: string,
): bigint {
  let sum = BigInt(0);
  for (const [day, amount] of totals) {
    if (within(day, after, through)) {
      sum += bankUnits(amount) ?? BigInt(0);
    }
  }
  return sum;
}

/**
 * Compare the bank's balance change between two stored balances with what explains it:
 * ledger movement on the bank account + private and skipped movements + bank lines not booked
 * yet + movements waiting for review. Every day between the two balances counts once.
 */
export function reconcilePeriod(
  opening: BalanceSnapshot,
  closing: BalanceSnapshot,
  totals: DayTotals,
): BalancePeriod | undefined {
  const start = bankUnits(opening.amount);
  const end = bankUnits(closing.amount);
  if (start === null || end === null || closing.day <= opening.day) {
    return undefined;
  }
  const after = opening.day;
  const through = closing.day;
  const ledger = sumWithin(totals.ledger, after, through);
  const open = sumWithin(totals.open, after, through);
  const pending = sumWithin(totals.pending, after, through);
  let privateUnits = BigInt(0);
  let privateCount = 0;
  for (const [day, total] of totals.private) {
    if (within(day, after, through)) {
      privateUnits += bankUnits(total.amount) ?? BigInt(0);
      privateCount += total.count;
    }
  }
  const change = end - start;
  return {
    after,
    through,
    openingBalance: formatUnits(start),
    closingBalance: formatUnits(end),
    bankChange: formatUnits(change),
    ledgerChange: formatUnits(ledger),
    privateSum: formatUnits(privateUnits),
    privateCount,
    openLines: formatUnits(open),
    pendingReview: formatUnits(pending),
    difference: formatUnits(change - ledger - privateUnits - open - pending),
  };
}

/** One period per pair of neighbouring balances, oldest first, plus the whole span. */
export function reconcileBalances(
  snapshots: readonly BalanceSnapshot[],
  totals: DayTotals,
): { periods: BalancePeriod[]; total: BalancePeriod | undefined } {
  const ordered = snapshots.toSorted((a, b) => a.day.localeCompare(b.day));
  const periods: BalancePeriod[] = [];
  for (let index = 1; index < ordered.length; index++) {
    const opening = ordered[index - 1];
    const closing = ordered[index];
    const period =
      opening && closing
        ? reconcilePeriod(opening, closing, totals)
        : undefined;
    if (period) {
      periods.push(period);
    }
  }
  const first = ordered[0];
  const last = ordered.at(-1);
  return {
    periods,
    total:
      periods.length > 1 && first && last
        ? reconcilePeriod(first, last, totals)
        : undefined,
  };
}
