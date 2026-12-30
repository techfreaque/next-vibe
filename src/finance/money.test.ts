import { describe, expect, it } from "bun:test";

import { roundToTwoDecimals } from "./money";

describe("two-decimal rounding", () => {
  it("preserves the rounding used for positive and negative filing totals", () => {
    expect(roundToTwoDecimals(1.125)).toBe(1.13);
    expect(roundToTwoDecimals(-1.125)).toBe(-1.12);
    expect(roundToTwoDecimals(1.005)).toBe(1);
    expect(roundToTwoDecimals(-0.005)).toBe(-0);
  });
});
