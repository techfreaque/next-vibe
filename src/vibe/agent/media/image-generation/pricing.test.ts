import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../models/models";
import { getImageGenRoutes, ImageGenModelId } from "./models";
import { priceImageGeneration } from "./pricing";

function providerCredits(
  reference: { width: number; height: number } | boolean,
): number {
  const route = getImageGenRoutes(ImageGenModelId.FLUX_2_PRO).find(
    (entry) => entry.apiProvider === ApiProvider.OPENROUTER,
  );
  if (route?.creditCostPerImage === undefined) {
    return Number.NaN;
  }
  return priceImageGeneration(route, "1024x1024", "standard", reference)
    .catalogProviderCredits;
}

describe("per-megapixel image routes", () => {
  // OpenRouter receipts for black-forest-labs/flux.2-pro, 2027-01-02, in cents.
  it.each([
    [512, 768, 4.5],
    [1200, 1600, 7.5],
    [2048, 2048, 13.5],
    [3000, 3000, 13.5],
  ])("holds what a %ix%i edit is billed", (width, height, cents) => {
    expect(providerCredits({ width, height })).toBe(cents);
  });

  it("never holds less than a wide edit is billed (10.5 cents)", () => {
    expect(
      providerCredits({ width: 2560, height: 1440 }),
    ).toBeGreaterThanOrEqual(10.5);
  });

  it("prices a picture without a reference as one megapixel", () => {
    expect(providerCredits(false)).toBe(3);
  });
});
