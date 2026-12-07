import {
  chargeForProviderCredits,
  type ModelOptionImageBased,
} from "../models/models";

/**
 * Calculate image generation credit cost with option-aware pricing.
 * Uses pricingBySize/pricingByQuality overrides when available,
 * falls back to base creditCostPerImage.
 */
export function priceImageGeneration(
  model: ModelOptionImageBased,
  size: string,
  quality: string,
): { creditCost: number; catalogProviderCredits: number } {
  const catalogProviderCredits =
    model.pricingByQuality?.[quality] ??
    model.pricingBySize?.[size] ??
    model.creditCostPerImage;

  return {
    creditCost: chargeForProviderCredits(
      catalogProviderCredits,
      model.apiProvider,
    ),
    catalogProviderCredits,
  };
}
