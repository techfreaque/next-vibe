/**
 * Bank balance types a feed stores, most trustworthy first (ISO 20022 codes):
 * CLBD closing booked, ITBD interim booked (booked so far today), XPCD expected
 * (booked plus pending, only when the bank offers nothing booked).
 */
export const bankBalanceTypes = ["CLBD", "ITBD", "XPCD"] as const;
export type BankBalanceType = (typeof bankBalanceTypes)[number];

export interface BankFeedBalance {
  /** Booking day the balance closes. */
  day: string;
  /** Signed amount with four decimals. */
  amount: string;
  currency: string;
  type: BankBalanceType;
}

export interface BankBalanceCandidate {
  type: string;
  day: string | null;
  amount: string;
  /** The bank reports the sign separately (a debit balance is an overdraft). */
  debit?: boolean;
  currency: string;
}

const dayPattern = /^\d{4}-\d{2}-\d{2}$/u;

/** Normalize a provider amount ("-1.5", "+20", "1234.56") to four decimals, or undefined. */
export function balanceAmount(
  value: string,
  debit = false,
): string | undefined {
  const match = /^([+-]?)(\d{1,10})(?:\.(\d{1,4}))?$/u.exec(value.trim());
  if (!match) {
    return undefined;
  }
  const [, sign, whole = "0", fraction = ""] = match;
  const negative = sign === "-" || debit;
  const digits = `${BigInt(whole).toString()}.${fraction.padEnd(4, "0")}`;
  return negative && /[1-9]/u.test(digits) ? `-${digits}` : digits;
}

/**
 * Pick the one balance a reconciliation can rely on: the best type in the feed currency, then
 * the latest day. Days after today (some banks date tomorrow's value) count as today.
 */
export function pickBankBalance(
  candidates: readonly BankBalanceCandidate[],
  currency: string | null,
  today: string,
): BankFeedBalance | undefined {
  let best: BankFeedBalance | undefined;
  let bestRank = Number.POSITIVE_INFINITY;
  for (const candidate of candidates) {
    const type = bankBalanceTypes.find((code) => code === candidate.type);
    if (!type || (currency && candidate.currency !== currency)) {
      continue;
    }
    const amount = balanceAmount(candidate.amount, candidate.debit);
    if (!amount) {
      continue;
    }
    const reported =
      candidate.day && dayPattern.test(candidate.day) ? candidate.day : today;
    const day = reported > today ? today : reported;
    const rank = bankBalanceTypes.indexOf(type);
    if (rank < bestRank || (rank === bestRank && best && day > best.day)) {
      best = { day, amount, currency: candidate.currency, type };
      bestRank = rank;
    }
  }
  return best;
}
