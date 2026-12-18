/**
 * Which preview clip a voice plays for a viewer (client-safe).
 *
 * Order: the voice itself in the viewer's language; another variant of the
 * same speaker in that language (what read-aloud uses, see
 * resolveTtsVoiceForLanguage); the voice in its own language; English; any
 * clip it has. Never a different speaker.
 */

import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { baseSpeechLanguage } from "../../shared/speech-language";
import { ttsSpeakerVariants } from "../language";
import { ttsModelDefinitions, TtsModelId } from "../models";
import {
  isVoiceSampleLanguage,
  VOICE_SAMPLE_STORAGE_NAMESPACE,
  voiceSampleFilename,
  type VoiceSampleLanguage,
} from "./constants";
import { VOICE_SAMPLE_MANIFEST } from "./manifest";

export interface VoiceSample {
  /** Voice whose clip plays (the requested one or its speaker's variant) */
  voiceId: string;
  language: VoiceSampleLanguage;
  /** Portable storage path; resolve with resolveMediaSrc before playing */
  url: string;
  /** False when the clip is in a fallback language */
  matchesRequestedLanguage: boolean;
}

type Manifest = Readonly<Partial<Record<string, string>>>;

function clipLanguages(
  manifest: Manifest,
  voiceId: string,
): VoiceSampleLanguage[] {
  return (manifest[voiceId] ?? "")
    .split(" ")
    .filter((language) => isVoiceSampleLanguage(language));
}

const TTS_MODEL_IDS: ReadonlyMap<string, TtsModelId> = new Map(
  Object.values(TtsModelId).map((id) => [id, id]),
);

function asTtsModelId(voiceId: string): TtsModelId | undefined {
  return TTS_MODEL_IDS.get(voiceId);
}

function sample(
  voiceId: string,
  language: VoiceSampleLanguage,
  matchesRequestedLanguage: boolean,
): VoiceSample {
  return {
    voiceId,
    language,
    url: buildStorageFilePath(
      VOICE_SAMPLE_STORAGE_NAMESPACE,
      voiceSampleFilename(voiceId, language),
    ),
    matchesRequestedLanguage,
  };
}

export function findVoiceSample(
  voiceId: string,
  language: string | undefined,
  manifest: Manifest = VOICE_SAMPLE_MANIFEST,
): VoiceSample | null {
  const own = clipLanguages(manifest, voiceId);
  const ttsId = asTtsModelId(voiceId);
  const requested = language ? baseSpeechLanguage(language) : undefined;

  if (requested && isVoiceSampleLanguage(requested)) {
    if (own.includes(requested)) {
      return sample(voiceId, requested, true);
    }
    const variant = ttsId
      ? ttsSpeakerVariants(ttsId).find((id) =>
          clipLanguages(manifest, id).includes(requested),
        )
      : undefined;
    if (variant) {
      return sample(variant, requested, true);
    }
  }
  if (own.length === 0) {
    return null;
  }
  const native = ttsId
    ? ttsModelDefinitions[ttsId].voiceMeta?.language
    : undefined;
  const nativeBase = native ? baseSpeechLanguage(native) : undefined;
  const fallback =
    own.find((clip) => clip === nativeBase) ??
    own.find((clip) => clip === "en") ??
    own[0];
  return sample(voiceId, fallback, false);
}

export function hasVoiceSample(
  voiceId: string,
  manifest: Manifest = VOICE_SAMPLE_MANIFEST,
): boolean {
  return clipLanguages(manifest, voiceId).length > 0;
}
