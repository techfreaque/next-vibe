import { describe, expect, it } from "bun:test";
import type { TokenPrices } from "next-vibe/agent/models/pricing/token-prices";

import {
  type ChargedAnswer,
  MIN_CHARGES,
  paidTokenPrices,
} from "./paid-rates";

const LISTED: TokenPrices = { read: 100, again: 10, store: 125, write: 500 };

/** Answers of all lengths, charged at the cheapest of these price lists. */
function charges(
  count: number,
  ...lists: (typeof LISTED)[]
): ChargedAnswer[] {
  return Array.from({ length: count }, (_, i) => {
    const tokens = {
      read: 2000 + ((i * 7919) % 30_000),
      again: (i * 4787) % 20_000,
      store: (i * 3571) % 9000,
      write: 100 + ((i * 1299) % 4000),
    };
    const price = (list: typeof LISTED): number =>
      (tokens.read * list.read +
        tokens.again * (list.again ?? 0) +
        tokens.store * (list.store ?? 0) +
        tokens.write * list.write) /
      1e6;
    return { ...tokens, credits: Math.min(...lists.map(price)) };
  });
}

describe("token prices people pay", () => {
  it("keeps a listed price that explains the charges", () => {
    const answers = charges(60, LISTED);
    expect(paidTokenPrices(answers, LISTED)).toBeNull();
    // A few odd charges say nothing about the price.
    const odd = answers.map((answer, i) =>
      i % 6 === 0 ? { ...answer, credits: answer.credits / 5 } : answer,
    );
    expect(paidTokenPrices(odd, LISTED)).toBeNull();
  });

  it("finds the price of a host that bills less than it lists", () => {
    const paid = { read: 70, again: 7, store: 87.5, write: 350 };
    const found = paidTokenPrices(charges(60, paid), LISTED);
    for (const kind of ["read", "again", "store", "write"] as const) {
      expect(found?.[kind]).toBeCloseTo(paid[kind], -1);
    }
  });

  it("explains charges of two hosts that take turns", () => {
    const answers = charges(
      200,
      { read: 31, again: 31, store: 0, write: 3200 },
      { read: 105, again: 49, store: 0, write: 2150 },
    );
    const found = paidTokenPrices(answers, {
      read: 39,
      again: 37,
      write: 3200,
    });
    const total = answers.reduce(
      (sum, answer) =>
        sum +
        (answer.read * (found?.read ?? 0) +
          answer.again * (found?.again ?? 0) +
          answer.write * (found?.write ?? 0)) /
          1e6,
      0,
    );
    const charged = answers.reduce((sum, { credits }) => sum + credits, 0);
    expect(Math.abs(total / charged - 1)).toBeLessThan(0.1);
  });

  it("says nothing without enough charges, or when no price fits them", () => {
    const paid = { read: 70, again: 7, store: 87.5, write: 350 };
    expect(paidTokenPrices(charges(MIN_CHARGES - 1, paid), LISTED)).toBeNull();
    const noise = charges(60, LISTED).map((answer, i) => ({
      ...answer,
      credits: answer.credits * (1 + (i % 7) * 2),
    }));
    expect(paidTokenPrices(noise, LISTED)).toBeNull();
  });
});
