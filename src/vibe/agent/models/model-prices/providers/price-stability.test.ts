import { describe, expect, it } from "bun:test";

import {
  rateFromCentRoundedQuote,
  stickyMedianPrice,
} from "./price-stability";

describe("rateFromCentRoundedQuote", () => {
  // Real Venice /video/quote answers, 2026-12-18.
  it.each([
    [11.47, 45, 25.5], // happywan-prime 1080p
    [2.78, 45, 6.18], // happywan-prime 480p (20 s $1.24, 10 s $0.62 agree)
    [5.73, 45, 12.74], // happywan-prime 720p
    [8.19, 45, 18.2], // happywan 1080p
    [2.05, 45, 4.56], // happywan 480p (true 4.55 lies inside; the higher pick)
    [4.1, 45, 9.1], // happywan 720p
    [3.97, 30, 13.25], // seedance-2-5-flash 720p
    [1.77, 30, 5.9], // seedance-2-5-flash 480p
    [1.36, 30, 4.55], // wan-3-0 480p
    [0.32, 8, 4], // wan-2-2-enhanced 480p
    [0.64, 8, 8], // wan-2-2-enhanced 720p
  ])("$%p for %p s -> %p credits/s", (usd, seconds, credits) => {
    expect(rateFromCentRoundedQuote(usd, seconds)).toBe(credits);
  });

  it("always explains the quote it came from", () => {
    for (const [usd, seconds] of [
      [11.47, 45],
      [2.78, 45],
      [3.97, 30],
      [0.09, 2],
    ] as const) {
      const rate = rateFromCentRoundedQuote(usd, seconds);
      expect(Math.abs((rate / 100) * seconds - usd)).toBeLessThanOrEqual(
        0.005 + 1e-9,
      );
    }
  });

  it("still moves with a real price change", () => {
    // HappyWan's 12-17 quote ($11.70 for 45 s at 1080p) vs today's $8.19.
    expect(rateFromCentRoundedQuote(11.7, 45)).toBe(26);
  });
});

describe("stickyMedianPrice", () => {
  it("ignores median jitter downward but follows every rise", () => {
    expect(stickyMedianPrice(5.1, 5)).toBe(5.1);
    expect(stickyMedianPrice(5, 5.1)).toBe(5.1);
    expect(stickyMedianPrice(undefined, 4.9)).toBe(4.9);
  });

  it("follows a real price cut", () => {
    expect(stickyMedianPrice(5.1, 3.5)).toBe(3.5);
  });
});
