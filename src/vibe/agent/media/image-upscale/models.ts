/**
 * Image upscaling route: Venice's upscaler, priced per output at the
 * provider's list price for the factor (no markup here). The Studio estimate,
 * the AI tool and the charge all go through upscaleCredits().
 *
 * Client-safe: no server-only imports.
 */

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { isModelApproved } from "../../models/access/rules";
import {
  commercialUse,
  type CommercialUseInfo,
  CommercialUseReason,
} from "../../models/commercial-use/enum";
import {
  ApiProvider,
  chargeForRouteCredits,
  isApiProviderAvailable,
} from "../../models/models";

export enum ImageUpscaleModelId {
  VENICE_UPSCALER = "venice-upscaler",
}

export const UPSCALE_FACTORS = [2, 4] as const;
export type UpscaleFactor = (typeof UPSCALE_FACTORS)[number];
export const DEFAULT_UPSCALE_FACTOR: UpscaleFactor = 2;

export interface ImageUpscaleModel {
  id: ImageUpscaleModelId;
  name: string;
  /** Model maker (modelProviders key) */
  by: string;
  apiProvider: ApiProvider;
  providerModel: string;
  /** Provider list price in credits per upscaled image, per factor (no markup). */
  creditCostByFactor: Readonly<Record<UpscaleFactor, number>>;
  /** Smallest input the provider accepts, in pixels (width x height); a smaller one is enlarged here first. */
  minInputPixels: number;
  /** Largest output the provider renders, in pixels; bigger 4x inputs are scaled down first. */
  maxOutputPixels: number;
  /** Largest input file the provider accepts, in bytes. */
  maxInputBytes: number;
  commercialUse: CommercialUseInfo;
}

export const IMAGE_UPSCALER: ImageUpscaleModel = {
  id: ImageUpscaleModelId.VENICE_UPSCALER,
  name: "Venice Upscaler",
  by: "veniceAI",
  apiProvider: ApiProvider.VENICE_AI,
  providerModel: "upscaler",
  creditCostByFactor: {
    2: 2, // updated: 2026-12-06 from venice-api ($0.02 per 2x upscale)
    4: 8, // updated: 2026-12-06 from venice-api ($0.08 per 4x upscale)
  },
  minInputPixels: 65_536,
  maxOutputPixels: 16_777_216,
  maxInputBytes: 25 * 1024 * 1024,
  commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
};

export function isUpscaleFactor(value: number): value is UpscaleFactor {
  return UPSCALE_FACTORS.some((factor) => factor === value);
}

/** Credits one upscale costs: list price plus markup, rounded like every price. */
export function upscaleCredits(
  factor: UpscaleFactor,
  model: ImageUpscaleModel = IMAGE_UPSCALER,
): number {
  return chargeForRouteCredits(model, model.creditCostByFactor[factor]);
}

/** Output size the provider will deliver for an input of width x height. */
export function upscaledSize(
  width: number,
  height: number,
  factor: UpscaleFactor,
  model: ImageUpscaleModel = IMAGE_UPSCALER,
): { width: number; height: number } {
  const scaled = width * factor * height * factor;
  const shrink =
    scaled > model.maxOutputPixels
      ? Math.sqrt(model.maxOutputPixels / scaled)
      : 1;
  return {
    width: Math.floor(width * factor * shrink),
    height: Math.floor(height * factor * shrink),
  };
}

export function isImageUpscaleAvailable(
  availability: AgentEnvAvailability,
  model: ImageUpscaleModel = IMAGE_UPSCALER,
): boolean {
  return (
    isModelApproved(model.id, availability.installationModels) &&
    isApiProviderAvailable(model.apiProvider, availability)
  );
}

/**
 * Exact output size for an upscale with target sides: both given = that
 * size; one given = the other follows the source shape. null = no target.
 */
export function upscaleTargetSize(
  source: { width: number; height: number },
  target: { width?: number; height?: number },
): { width: number; height: number } | null {
  if (target.width !== undefined && target.height !== undefined) {
    return { width: target.width, height: target.height };
  }
  if (target.width !== undefined) {
    return {
      width: target.width,
      height: Math.max(
        1,
        Math.round((target.width * source.height) / source.width),
      ),
    };
  }
  if (target.height !== undefined) {
    return {
      width: Math.max(
        1,
        Math.round((target.height * source.width) / source.height),
      ),
      height: target.height,
    };
  }
  return null;
}

/**
 * Smallest AI factor whose output covers the target on both sides; 4 when
 * none does (the rest is plain resizing). null = the target is not larger
 * than the source on either side: plain resizing, no AI step, no charge.
 */
export function pickUpscaleFactor(
  source: { width: number; height: number },
  target: { width: number; height: number },
  model: ImageUpscaleModel = IMAGE_UPSCALER,
): UpscaleFactor | null {
  if (target.width <= source.width && target.height <= source.height) {
    return null;
  }
  for (const factor of UPSCALE_FACTORS) {
    const output = upscaledSize(source.width, source.height, factor, model);
    if (output.width >= target.width && output.height >= target.height) {
      return factor;
    }
  }
  return 4;
}
