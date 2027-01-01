/** Which models make pictures, music, video and speech in a turn. */

import "server-only";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { getEnvAvailability } from "../../../availability/env-availability";
import {
  filterImageGenModels,
  getBestImageGenModel,
  type ImageGenModelOption,
  type ImageGenModelSelection,
} from "../../../media/image-generation/models";
import { imageGenReferenceSupport } from "../../../media/image-generation/models";
import { IMAGE_PROMPT_LIMITS } from "../../../media/image-generation/prompt-limits";
import {
  filterMusicGenModels,
  getBestMusicGenModel,
  type MusicGenModelOption,
  type MusicGenModelSelection,
} from "../../../media/music-generation/models";
import { getMusicPromptLimit } from "../../../media/music-generation/prompt-limits";
import type { VoiceModelSelection } from "../../../media/text-to-speech/models";
import {
  filterVideoGenModels,
  getBestVideoGenModel,
  type VideoGenModelOption,
  type VideoGenModelSelection,
} from "../../../media/video-generation/models";
import { videoGenModelRequiresImage } from "../../../media/video-generation/models";
import { getVideoPromptLimit } from "../../../media/video-generation/prompt-limits";
import { getModelPrice } from "../../../models/models";
import { mediaRefusalQuote } from "../../../models/pricing/media-refusal";
import type { ChatModelOption } from "../../models";
import type { MediaCapabilitiesParams } from "../../system-prompt/types";
import {
  imageChoices,
  type MediaChoice,
  musicChoices,
  videoChoices,
} from "../context/media-choices";
import {
  type BridgeContext,
  ModalityResolver,
} from "../model-choice/modality-resolver";

/**
 * Resolve bridge model selections via cascade: favorite → skill variant → system default.
 * Returns TTS/media-gen selections plus the models resolved once for system-prompt
 * mediaCapabilities (name display only). Media-gen client overrides win when present.
 */
export function resolveBridgeModelSelections(params: {
  bridgeContext: BridgeContext;
  mediaModelOverrides:
    | {
        musicGenModelSelection?: MusicGenModelSelection;
        videoGenModelSelection?: VideoGenModelSelection;
        imageGenModelSelection?: ImageGenModelSelection;
      }
    | undefined;
  user: JwtPayloadType;
  availability: Awaited<ReturnType<typeof getEnvAvailability>>;
  logger: EndpointLogger;
}): {
  resolvedTtsSelection: VoiceModelSelection;
  effectiveImageGenModel: ReturnType<typeof getBestImageGenModel>;
  effectiveMusicGenModel: ReturnType<typeof getBestMusicGenModel>;
  effectiveVideoGenModel: ReturnType<typeof getBestVideoGenModel>;
  effectiveImageGenSelection: ImageGenModelSelection;
  effectiveMusicGenSelection: MusicGenModelSelection;
  effectiveVideoGenSelection: VideoGenModelSelection;
  /** Other models to offer before credits are spent. */
  mediaChoices: {
    image: MediaChoice<ImageGenModelOption>[];
    video: MediaChoice<VideoGenModelOption>[];
    music: MediaChoice<MusicGenModelOption>[];
  };
  mediaModelSources: MediaCapabilitiesParams["modelSources"];
} {
  const { bridgeContext, mediaModelOverrides, user, availability, logger } =
    params;

  // Resolve TTS selection via cascade (favorite → skill → default). The voice
  // is never client-supplied — it lives in the active favorite/skill.
  const resolvedTtsSelection =
    ModalityResolver.resolveTtsSelection(bridgeContext);

  // Resolve media gen selections via cascade - actual models resolved at tool execution time
  const imageGenPick = ModalityResolver.resolveImageGenPick(bridgeContext);
  const musicGenPick = ModalityResolver.resolveMusicGenPick(bridgeContext);
  const videoGenPick = ModalityResolver.resolveVideoGenPick(bridgeContext);
  const effectiveImageGenSelection: ImageGenModelSelection =
    mediaModelOverrides?.imageGenModelSelection ?? imageGenPick.selection;
  const effectiveMusicGenSelection: MusicGenModelSelection =
    mediaModelOverrides?.musicGenModelSelection ?? musicGenPick.selection;
  const effectiveVideoGenSelection: VideoGenModelSelection =
    mediaModelOverrides?.videoGenModelSelection ?? videoGenPick.selection;
  // An override is the pick of the favorite the client sent along.
  const mediaModelSources: MediaCapabilitiesParams["modelSources"] = {
    image: mediaModelOverrides?.imageGenModelSelection
      ? "favorite"
      : imageGenPick.source,
    music: mediaModelOverrides?.musicGenModelSelection
      ? "favorite"
      : musicGenPick.source,
    video: mediaModelOverrides?.videoGenModelSelection
      ? "favorite"
      : videoGenPick.source,
  };

  // Resolve models once for system-prompt mediaCapabilities (name display only).
  const effectiveImageGenModel = getBestImageGenModel(
    effectiveImageGenSelection,
    user,
    availability,
  );
  const effectiveMusicGenModel = getBestMusicGenModel(
    effectiveMusicGenSelection,
    user,
    availability,
  );
  const effectiveVideoGenModel = getBestVideoGenModel(
    effectiveVideoGenSelection,
    user,
    availability,
  );

  logger.debug("[Setup] Bridge models resolved via cascade", {
    ttsSelectionType: resolvedTtsSelection.selectionType,
    sttModelId:
      ModalityResolver.resolveSttModel(bridgeContext, user, availability)?.id ??
      null,
    imageVisionModelId:
      ModalityResolver.resolveImageVisionModel(
        bridgeContext,
        user,
        availability,
      )?.id ?? null,
    imageGenModelId: effectiveImageGenModel?.id ?? null,
    musicGenModelId: effectiveMusicGenModel?.id ?? null,
    videoGenModelId: effectiveVideoGenModel?.id ?? null,
  });

  return {
    resolvedTtsSelection,
    effectiveImageGenModel,
    effectiveMusicGenModel,
    effectiveVideoGenModel,
    effectiveImageGenSelection,
    effectiveMusicGenSelection,
    effectiveVideoGenSelection,
    mediaChoices: {
      image: effectiveImageGenModel
        ? imageChoices(
            effectiveImageGenModel,
            filterImageGenModels(null, user, availability),
          )
        : [],
      video: effectiveVideoGenModel
        ? videoChoices(
            effectiveVideoGenModel,
            filterVideoGenModels(null, user, availability),
          )
        : [],
      music: effectiveMusicGenModel
        ? musicChoices(
            effectiveMusicGenModel,
            filterMusicGenModels(null, user, availability),
          )
        : [],
    },
    mediaModelSources,
  };
}

export type TurnMediaModels = ReturnType<typeof resolveBridgeModelSelections>;

/** What the prompt says about the models that make media in this turn. */
export function describeMediaModels(
  modelConfig: ChatModelOption,
  {
    effectiveImageGenModel,
    effectiveMusicGenModel,
    effectiveVideoGenModel,
    mediaModelSources,
  }: TurnMediaModels,
): MediaCapabilitiesParams {
  return {
    nativeOutputs: modelConfig.outputs ?? [],
    imageGenModelName: effectiveImageGenModel?.name ?? null,
    musicGenModelName: effectiveMusicGenModel?.name ?? null,
    videoGenModelName: effectiveVideoGenModel?.name ?? null,
    modelSources: mediaModelSources,
    imageGenCreditCost: effectiveImageGenModel
      ? getModelPrice(effectiveImageGenModel)
      : null,
    musicGenCreditCost: effectiveMusicGenModel
      ? getModelPrice(effectiveMusicGenModel)
      : null,
    videoGenCreditCost: effectiveVideoGenModel
      ? getModelPrice(effectiveVideoGenModel)
      : null,
    imageGenPromptLimit: effectiveImageGenModel
      ? IMAGE_PROMPT_LIMITS[effectiveImageGenModel.id]
      : null,
    imageGenReference: effectiveImageGenModel
      ? imageGenReferenceSupport(effectiveImageGenModel)
      : null,
    musicGenPromptLimit: effectiveMusicGenModel
      ? getMusicPromptLimit(effectiveMusicGenModel.id)
      : null,
    videoGenPromptLimit: effectiveVideoGenModel
      ? getVideoPromptLimit(effectiveVideoGenModel.id)
      : null,
    imageGenIsSameAsChatModel:
      !!effectiveImageGenModel && modelConfig.outputs.includes("image"),
    musicGenIsSameAsChatModel:
      !!effectiveMusicGenModel && modelConfig.outputs.includes("audio"),
    videoGenIsSameAsChatModel:
      !!effectiveVideoGenModel && modelConfig.outputs.includes("video"),
    videoGenCapabilities: effectiveVideoGenModel
      ? {
          requiresImage: videoGenModelRequiresImage(effectiveVideoGenModel.id),
          supportedDurations: effectiveVideoGenModel.supportedDurations,
          supportedAspectRatios: effectiveVideoGenModel.supportedAspectRatios,
          supportedResolutions: effectiveVideoGenModel.supportedResolutions,
          supportedFrameImages: effectiveVideoGenModel.supportedFrameImages,
          allowedPassthroughParameters:
            effectiveVideoGenModel.allowedPassthroughParameters,
          billedRefusal: mediaRefusalQuote(effectiveVideoGenModel),
        }
      : null,
  };
}

// Remove media generation tools when:
// 1. No model is configured for that modality (tool would fail at runtime)
// 2. The active chat model IS the configured gen model - native output is better,
//    the tool would just be a slower detour through the same model.
//    Note: if a different specialized gen model is configured (e.g. Flux when using Gemini),
//    the tool stays - the user explicitly picked a different model for generation.
export function withoutUnavailableMediaTools<T extends { toolId: string }>(
  tools: T[] | null | undefined,
  chatModelId: string,
  {
    effectiveImageGenModel,
    effectiveMusicGenModel,
    effectiveVideoGenModel,
  }: TurnMediaModels,
): T[] | null | undefined {
  if (!tools) {
    return tools;
  }
  // Separate enums whose values can match: compared as plain strings.
  return tools.filter((t) => {
    if (t.toolId === "generate_image") {
      if (!effectiveImageGenModel) {
        return false;
      }
      const imageGenIdStr: string = effectiveImageGenModel.id;
      if (imageGenIdStr === chatModelId) {
        return false; // active model IS the image gen model - use native output
      }
    }
    if (t.toolId === "generate_music") {
      if (!effectiveMusicGenModel) {
        return false;
      }
      const musicGenIdStr: string = effectiveMusicGenModel.id;
      if (musicGenIdStr === chatModelId) {
        return false; // active model IS the music gen model - use native output
      }
    }
    if (t.toolId === "generate_video") {
      if (!effectiveVideoGenModel) {
        return false;
      }
      const videoGenIdStr: string = effectiveVideoGenModel.id;
      if (videoGenIdStr === chatModelId) {
        return false; // active model IS the video gen model - use native output
      }
    }
    return true;
  });
}
