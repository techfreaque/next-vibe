import { aspectRatioToImageSize } from "next-vibe/agent/media/image-generation/aspect-ratio";
import { ImageSize } from "next-vibe/agent/media/image-generation/enum";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "next-vibe/agent/media/image-generation/models";
import { priceImageGeneration } from "next-vibe/agent/media/image-generation/pricing";
import {
  matchEnumValue,
  type StudioModel,
} from "next-vibe/agent/media/media-studio/studio-types";
import {
  getVideoGenModelById,
  resolveVideoGenRouteForFrames,
  resolveVideoRequest,
  videoFrameNeeds,
  VideoGenModelId,
  type VideoGenModelOption,
} from "next-vibe/agent/media/video-generation/models";
import {
  type MediaRefusalQuote,
  mediaRefusalQuote,
} from "next-vibe/agent/models/pricing/media-refusal";

/** What one model costs with the settings of the Studio form. */
export interface StudioModelQuote {
  /** Credits of the whole run. */
  cost: number;
  /** Credits per unit: image, or second of video. */
  rate: number;
  /** The rate is the model's lowest: no resolution it offers is chosen. */
  isLowestRate: boolean;
  refusal?: MediaRefusalQuote;
}

interface StudioVideoSettings {
  duration?: number;
  resolution?: string;
  frameReferences?: Parameters<typeof videoFrameNeeds>[0];
}

export function resolveStudioVideoQuote(
  route: VideoGenModelOption,
  settings: StudioVideoSettings,
): ReturnType<typeof resolveVideoRequest> {
  return resolveVideoRequest(route, {
    saveToStudio: true,
    duration: settings.duration ?? route.defaultDurationSeconds,
    resolution: route.supportedResolutions?.find(
      (item) => item === settings.resolution,
    ),
    frameReferences: settings.frameReferences,
  });
}

export function quoteStudioVideo(
  id: string,
  settings: StudioVideoSettings = {},
): StudioModelQuote | undefined {
  const modelId = matchEnumValue(Object.values(VideoGenModelId), id);
  const listed = modelId && getVideoGenModelById(modelId);
  if (!listed) {
    return undefined;
  }
  const frames = settings.frameReferences;
  // The route that takes the attached frames, as the generator picks it.
  const route = frames?.length
    ? (resolveVideoGenRouteForFrames(listed, videoFrameNeeds(frames)) ?? listed)
    : listed;
  const resolutions = route.supportedResolutions ?? [];
  const resolution = resolutions.find((item) => item === settings.resolution);
  const quoteAt = (
    value: string | undefined,
  ): ReturnType<typeof resolveVideoRequest> =>
    resolveStudioVideoQuote(route, {
      ...settings,
      resolution: value,
    });
  const quote = quoteAt(resolution);
  return {
    cost: quote.creditCost,
    rate: quote.creditsPerSecond,
    isLowestRate:
      resolution === undefined &&
      resolutions.some(
        (item) => quoteAt(item).creditsPerSecond > quote.creditsPerSecond,
      ),
    refusal: mediaRefusalQuote(route, quote.catalogProviderCredits),
  };
}

export function quoteStudioImage(
  model: Pick<StudioModel, "id" | "rate">,
  settings: {
    size: string;
    quality: string;
    aspectRatio?: string;
    hasReference: boolean;
  },
): StudioModelQuote {
  const modelId = matchEnumValue(Object.values(ImageGenModelId), model.id);
  const route = modelId && getImageGenModelById(modelId);
  // Token-priced images have no fixed price: the catalog estimate stays.
  if (!route || route.creditCostPerImage === undefined) {
    return { cost: model.rate, rate: model.rate, isLowestRate: false };
  }
  const quote = priceImageGeneration(
    route,
    settings.aspectRatio && settings.size === ImageSize.SQUARE_1024
      ? aspectRatioToImageSize(settings.aspectRatio, route.supportedSizes)
      : settings.size,
    settings.quality,
    settings.hasReference,
  );
  return {
    cost: quote.creditCost,
    rate: quote.creditCost,
    isLowestRate: false,
    refusal: mediaRefusalQuote(route, quote.catalogProviderCredits),
  };
}
