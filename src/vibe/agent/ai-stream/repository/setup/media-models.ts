/** Which models make pictures, music, video and speech in a turn. */

import "server-only";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { getEnvAvailability } from "../../../availability/env-availability";
import {
  getBestImageGenModel,
  type ImageGenModelSelection,
} from "../../../media/image-generation/models";
import {
  getBestMusicGenModel,
  type MusicGenModelSelection,
} from "../../../media/music-generation/models";
import type { VoiceModelSelection } from "../../../media/text-to-speech/models";
import {
  getBestVideoGenModel,
  type VideoGenModelSelection,
} from "../../../media/video-generation/models";
import type { MediaCapabilitiesParams } from "../../system-prompt/types";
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
    mediaModelSources,
  };
}
