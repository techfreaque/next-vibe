import { describe, expect, it } from "bun:test";

import { chooseReplenishmentPrice, type VendorPriceCandidate } from "./pick";

const DAY = "2026-12-11";

function price(
  vendorId: string,
  currency: string,
  amount: number,
): VendorPriceCandidate {
  return {
    id: `${vendorId}-${currency}`,
    vendorId,
    vendorName: vendorId,
    productId: "product",
    currency,
    price: amount,
    minQuantity: 0,
    leadTimeDays: 5,
    isPreferred: false,
    validFrom: null,
    validTo: null,
    isActive: true,
  };
}

describe("chooseReplenishmentPrice across currencies", () => {
  const toEur: Record<string, number> = { EUR: 1, JPY: 0.006, GBP: 1.18 };
  const inEur = (candidate: VendorPriceCandidate): number | null => {
    const rate = toEur[candidate.currency];
    return rate === undefined ? null : candidate.price * rate;
  };

  it("compares the converted price, not the raw number", () => {
    const chosen = chooseReplenishmentPrice(
      [price("tokyo", "JPY", 1000), price("london", "GBP", 100)],
      10,
      DAY,
      inEur,
    );
    // 1,000 JPY is about 6 EUR, 100 GBP about 118 EUR.
    expect(chosen?.price.vendorId).toBe("tokyo");
  });

  it("prefers a comparable price over one without a rate", () => {
    const chosen = chooseReplenishmentPrice(
      [price("zurich", "CHF", 1), price("berlin", "EUR", 50)],
      10,
      DAY,
      inEur,
    );
    expect(chosen?.price.vendorId).toBe("berlin");
  });

  it("still picks a vendor when no price can be converted", () => {
    const chosen = chooseReplenishmentPrice(
      [price("zurich", "CHF", 1)],
      10,
      DAY,
      inEur,
    );
    expect(chosen?.price.vendorId).toBe("zurich");
  });
});

describe("chooseReplenishmentPrice with minimum quantities", () => {
  it("ranks by order total, not unit price (no minimum-quantity trap)", () => {
    const bulk = { ...price("bulk", "EUR", 9), minQuantity: 100 };
    const small = { ...price("small", "EUR", 10), minQuantity: 1 };
    // Need 5: 5 x 10 = 50 beats 100 x 9 = 900.
    const chosen = chooseReplenishmentPrice([bulk, small], 5, DAY);
    expect(chosen?.price.vendorId).toBe("small");
    expect(chosen?.quantity).toBe(5);
  });

  it("still takes the bulk price when the need reaches its minimum", () => {
    const bulk = { ...price("bulk", "EUR", 9), minQuantity: 100 };
    const small = { ...price("small", "EUR", 10), minQuantity: 1 };
    const chosen = chooseReplenishmentPrice([bulk, small], 120, DAY);
    expect(chosen?.price.vendorId).toBe("bulk");
  });
});
