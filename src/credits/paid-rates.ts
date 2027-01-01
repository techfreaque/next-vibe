/**
 * Which token prices explain what people were charged. A route's listed price
 * is right for most models, so it is checked first and kept when it explains
 * the charges. Otherwise the rates are worked out from tokens and charge.
 */

import type {
  PaidTokenPrices,
  TokenPrices,
} from "next-vibe/agent/models/pricing/token-prices";

/** One answer: tokens by how they are priced, and its charge in credits. */
export interface ChargedAnswer {
  /** Neither read before nor stored. */
  read: number;
  again: number;
  store: number;
  write: number;
  credits: number;
}

const KINDS = ["read", "again", "store", "write"] as const;
type Rates = Record<(typeof KINDS)[number], number>;

/** Fewer say too little about four rates. */
export const MIN_CHARGES = 20;
/** The listed price is right when it explains the middle charge this well. */
const LISTED_TOLERANCE = 0.05;
/** Worked out rates have to explain most charges this well. */
const FIT_TOLERANCE = 0.15;
/** The worst charges are left out: stopped, repeated or partly waived ones. */
const COUNTED = 0.8;
/** How firmly a rate stays at its listed price when the charges don't show it. */
const LISTED_PULL = 1e-3;
const ROUNDS = 12;
const SWEEPS = 400;

const PER_MILLION = 1e-6;

function price(rates: Rates, answer: ChargedAnswer): number {
  return KINDS.reduce(
    (sum, kind) => sum + rates[kind] * answer[kind] * PER_MILLION,
    0,
  );
}

/** How far off the rates are for each charge, best first. */
function errorsOf(rates: Rates, answers: readonly ChargedAnswer[]): number[] {
  return answers
    .map((answer) => Math.abs(price(rates, answer) / answer.credits - 1))
    .toSorted((a, b) => a - b);
}

function errorOf(rates: Rates, answers: readonly ChargedAnswer[]): number {
  const counted = errorsOf(rates, answers).slice(
    0,
    Math.ceil(answers.length * COUNTED),
  );
  return counted.reduce((sum, error) => sum + error, 0) / counted.length;
}

/** Rates of 0 or more with the smallest squared relative error. */
function leastSquares(
  answers: readonly ChargedAnswer[],
  weights: readonly number[],
  list: Rates,
): Rates {
  const shares = answers.map((answer) =>
    KINDS.map((kind) => (answer[kind] * PER_MILLION) / answer.credits),
  );
  const sum = (term: (share: readonly number[]) => number): number =>
    shares.reduce((all, share, i) => all + (weights[i] ?? 0) * term(share), 0);
  const places = [...KINDS.keys()];
  const both = places.map((a) =>
    places.map((b) => sum((share) => (share[a] ?? 0) * (share[b] ?? 0))),
  );
  const own = places.map((a) => sum((share) => share[a] ?? 0));
  const pull = LISTED_PULL * weights.reduce((all, weight) => all + weight, 0);
  for (const [a, kind] of KINDS.entries()) {
    const row = both[a];
    if (row && list[kind] > 0) {
      row[a] = (row[a] ?? 0) + pull / list[kind] ** 2;
      own[a] = (own[a] ?? 0) + pull / list[kind];
    }
  }
  const rates = KINDS.map(() => 0);
  for (let sweep = 0; sweep < SWEEPS; sweep++) {
    for (const a of places) {
      const self = both[a]?.[a] ?? 0;
      if (self > 0) {
        const others = rates.reduce(
          (all, rate, b) => (a === b ? all : all + rate * (both[a]?.[b] ?? 0)),
          0,
        );
        rates[a] = Math.max(0, ((own[a] ?? 0) - others) / self);
      }
    }
  }
  const [read = 0, again = 0, store = 0, write = 0] = rates;
  return { read, again, store, write };
}

/** Single odd charges must not move the rates, so they lose weight. */
function workOut(
  answers: readonly ChargedAnswer[],
  start: Rates,
  list: Rates,
): Rates {
  let best = start;
  let current = start;
  for (let round = 0; round < ROUNDS; round++) {
    const from = current;
    current = leastSquares(
      answers,
      answers.map(
        (answer) =>
          1 /
          Math.max(0.01, Math.abs(price(from, answer) / answer.credits - 1)),
      ),
      list,
    );
    if (errorOf(current, answers) < errorOf(best, answers)) {
      best = current;
    }
  }
  return best;
}

const threeDigits = (value: number): number => Number(value.toPrecision(3));

/** Null where the listed price is right, or the charges say too little. */
export function paidTokenPrices(
  answers: readonly ChargedAnswer[],
  listed: TokenPrices,
): PaidTokenPrices | null {
  const charged = answers.filter(({ credits }) => credits > 0);
  if (charged.length < MIN_CHARGES) {
    return null;
  }
  const list: Rates = {
    read: listed.read,
    again: listed.again ?? listed.read,
    store: listed.store ?? listed.read,
    write: listed.write,
  };
  const errors = errorsOf(list, charged);
  if ((errors[errors.length >> 1] ?? 0) <= LISTED_TOLERANCE) {
    return null;
  }
  // Two starts: the listed price, and one that knows nothing of it.
  const even = leastSquares(
    charged,
    charged.map(() => 1),
    list,
  );
  const [fitted = list] = [list, even]
    .map((start) => workOut(charged, start, list))
    .toSorted((a, b) => errorOf(a, charged) - errorOf(b, charged));
  if (errorOf(fitted, charged) > FIT_TOLERANCE) {
    return null;
  }
  const read = threeDigits(fitted.read);
  return {
    read,
    ...(listed.again !== undefined && {
      again: Math.min(read, threeDigits(fitted.again)),
    }),
    ...(listed.store !== undefined && { store: threeDigits(fitted.store) }),
    write: threeDigits(fitted.write),
  };
}
