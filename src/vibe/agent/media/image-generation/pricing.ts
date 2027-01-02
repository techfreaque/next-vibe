import {
  chargeForRouteCredits,
  type ModelOptionImageBased,
} from "../../models/models";
import type { ImageDimensions } from "./image-dimensions";

/** Per-megapixel routes bill at most this many for one picture. */
const MAX_BILLED_MEGAPIXELS = 4;

/** A reference of this size is billed at the cap: for one nobody could measure. */
export const LARGEST_BILLED_REFERENCE: ImageDimensions = {
  width: 2048,
  height: 2048,
};

function billedMegapixels(size: ImageDimensions): number {
  return Math.min(
    MAX_BILLED_MEGAPIXELS,
    Math.max(1, Math.ceil((size.width * size.height) / (1024 * 1024))),
  );
}

/**
 * Calculate image generation credit cost with option-aware pricing.
 * Uses pricingBySize/pricingByQuality overrides when available,
 * falls back to base creditCostPerImage.
 *
 * `reference` is the measured input image of an edit, or true for a quote made
 * before it is measured (priced as one megapixel).
 */
export function priceImageGeneration(
  model: ModelOptionImageBased,
  size: string,
  quality: string,
  reference: ImageDimensions | boolean = false,
): { creditCost: number; catalogProviderCredits: number } {
  const imageCredits =
    model.pricingByQuality?.[quality] ??
    model.pricingBySize?.[size] ??
    model.creditCostPerImage;

  let referenceCredits = 0;
  if (reference) {
    referenceCredits = model.creditCostPerReferenceImage ?? 0;
    const perMegapixel = model.megapixelPricing;
    if (perMegapixel) {
      const megapixels = reference === true ? 1 : billedMegapixels(reference);
      referenceCredits +=
        megapixels * perMegapixel.reference +
        (megapixels - 1) * perMegapixel.extraOutput;
    }
  }

  const catalogProviderCredits = imageCredits + referenceCredits;
  return {
    creditCost: chargeForRouteCredits(model, catalogProviderCredits),
    catalogProviderCredits,
  };
}
