import { describe, expect, it } from "bun:test";

import { formatCreditPrice } from "@/products/credit-money";

import { roundPrice } from "./precision";

describe("roundPrice", () => {
  it("keeps three significant digits at every size, rounded up", () => {
    for (const [exact, price] of [
      [14.196751, 14.2],
      [113.574005, 114],
      [0.432187, 0.433],
      [0.0051682, 0.00517],
      [2.0004, 2.01],
      [9.991, 10],
      [99.91, 100],
      [0.9991, 1],
      [1001, 1010],
    ] as const) {
      expect(roundPrice(exact), String(exact)).toBe(price);
    }
  });

  it("leaves a price alone that already has three digits, float noise included", () => {
    for (const price of [0.00517, 0.1, 1, 1.1, 7.1, 14.2, 100, 114, 1010]) {
      expect(roundPrice(price)).toBe(price);
      expect(roundPrice(roundPrice(price))).toBe(price);
    }
    expect(roundPrice(2.0000000001)).toBe(2);
    expect(roundPrice(0.1 + 0.2)).toBe(0.3);
    expect(roundPrice(1.1 * 3)).toBe(3.3);
  });

  it("never lowers a price and never raises it by 1 %", () => {
    for (let exact = 0.00012; exact < 5000; exact *= 1.00037) {
      const price = roundPrice(exact);
      expect(price).toBeGreaterThanOrEqual(exact * (1 - 1e-9));
      expect(price / exact).toBeLessThan(1.01);
    }
  });

  it("prices nothing at zero", () => {
    for (const none of [0, -1, Number.NaN, Infinity]) {
      expect(roundPrice(none)).toBe(0);
    }
  });
});

describe("formatCreditPrice", () => {
  it("shows the charged number in the viewer's language, without trailing zeros", () => {
    expect(formatCreditPrice(14, "en-US")).toBe("14");
    expect(formatCreditPrice(0.4, "en-US")).toBe("0.4");
    expect(formatCreditPrice(14.2, "de-DE")).toBe("14,2");
    expect(formatCreditPrice(0.00517, "de-DE")).toBe("0,00517");
    expect(formatCreditPrice(0, "en-US")).toBe("0");
  });

  it("rounds an exact token charge for reading and a long total to whole credits", () => {
    expect(formatCreditPrice(0.688868, "en-US")).toBe("0.689");
    expect(formatCreditPrice(1402.6, "en-US")).toBe("1,403");
  });
});
