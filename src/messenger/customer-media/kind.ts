import { IMAGE_GEN_ALIAS } from "next-vibe/agent/media/image-generation/constants";
import { ImageGenModelId } from "next-vibe/agent/media/image-generation/models";
import { UPSCALE_IMAGE_ALIAS } from "next-vibe/agent/media/image-upscale/constants";
import { ImageUpscaleModelId } from "next-vibe/agent/media/image-upscale/models";
import {
  CREATE_KINDS,
  type CreateKind,
} from "next-vibe/agent/media/media-studio/create-kinds";
import { MUSIC_GEN_ALIAS } from "next-vibe/agent/media/music-generation/constants";
import { MusicGenModelId } from "next-vibe/agent/media/music-generation/models";
import { SOUND_EFFECT_ALIAS } from "next-vibe/agent/media/sound-effects/constants";
import { SoundEffectModelId } from "next-vibe/agent/media/sound-effects/models";
import { TRANSCRIBE_AUDIO_ALIAS } from "next-vibe/agent/media/speech-to-text/constants";
import { SttModelId } from "next-vibe/agent/media/speech-to-text/models";
import { TEXT_TO_SPEECH_ALIAS } from "next-vibe/agent/media/text-to-speech/constants";
import { TtsModelId } from "next-vibe/agent/media/text-to-speech/models";
import { VoiceCloneModelId } from "next-vibe/agent/media/text-to-speech/voices/clone-models";
import { VIDEO_GEN_ALIAS } from "next-vibe/agent/media/video-generation/constants";
import { VideoGenModelId } from "next-vibe/agent/media/video-generation/models";

import { CreditFeature } from "@/credits/enum";
import { normalizeCreditFeature } from "@/credits/feature-label";

const features = new Map<string, CreateKind>([
  [IMAGE_GEN_ALIAS, "image"],
  [UPSCALE_IMAGE_ALIAS, "image"],
  [VIDEO_GEN_ALIAS, "video"],
  [MUSIC_GEN_ALIAS, "music"],
  [SOUND_EFFECT_ALIAS, "sound"],
  [TEXT_TO_SPEECH_ALIAS, "speech"],
  [CreditFeature.TEXT_TO_SPEECH, "speech"],
  [TRANSCRIBE_AUDIO_ALIAS, "transcribe"],
  [CreditFeature.SPEECH_TO_TEXT, "transcribe"],
]);
export const mediaFeatureIds = [...features.keys()];

const modelIds: Record<CreateKind, readonly string[]> = {
  image: [
    ...Object.values(ImageGenModelId),
    ...Object.values(ImageUpscaleModelId),
  ],
  video: Object.values(VideoGenModelId),
  music: Object.values(MusicGenModelId),
  sound: Object.values(SoundEffectModelId),
  speech: [...Object.values(TtsModelId), ...Object.values(VoiceCloneModelId)],
  transcribe: Object.values(SttModelId),
};
const models = new Map(
  CREATE_KINDS.flatMap((kind) =>
    modelIds[kind].map((id): [string, CreateKind] => [id, kind]),
  ),
);

export function ledgerMediaKind(
  feature: string | null,
  modelId: string | null,
): CreateKind | undefined {
  const featureKind = feature
    ? features.get(normalizeCreditFeature(feature))
    : undefined;
  if (featureKind) {
    return featureKind;
  }
  return modelId ? models.get(modelId) : undefined;
}
