/**
 * Which media models an API key's user can call, per /v1 media endpoint. Same
 * pools + per-user filtering the media tools use (provider key configured,
 * admin-only routes hidden); a model is servable only when the route its tool
 * actually runs on is available, so /v1/models never lists a model the call
 * would then reject.
 */

import "server-only";

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  filterImageGenModels,
  getImageGenModelById,
  getImageModelRetirement,
  ImageGenModelId,
  type ImageGenModelOption,
  imageGenModelOptions,
} from "next-vibe/agent/media/image-generation/models";
import {
  filterMusicGenModels,
  getMusicGenModelById,
  MusicGenModelId,
  type MusicGenModelOption,
  musicGenModelOptions,
} from "next-vibe/agent/media/music-generation/models";
import {
  filterSttModels,
  SttModelId,
  type SttModelOption,
} from "next-vibe/agent/media/speech-to-text/models";
import {
  getTtsEngineId,
  ttsModelDefinitions,
  TtsModelId,
  type TtsModelOption,
  ttsModelOptions,
} from "next-vibe/agent/media/text-to-speech/models";
import {
  filterVideoGenModels,
  getVideoGenModelById,
  getVideoModelRetirement,
  VideoGenModelId,
  type VideoGenModelOption,
  videoGenModelOptions,
} from "next-vibe/agent/media/video-generation/models";
import {
  ApiProvider,
  calculateCreditCost,
  calculateSttCreditCost,
  calculateTtsCreditCost,
  chargeForRouteCredits,
  filterRoleModels,
  type ModelOptionBase,
} from "next-vibe/agent/models/models";
import type { ModelRetirement } from "next-vibe/agent/models/selection/requested-model";
import { ModelSelectionType } from "next-vibe/agent/skills/enum";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

/** What a model does on the /v1 surface (the `modality` field of /v1/models). */
export type V1Modality =
  | "chat"
  | "image"
  | "video"
  | "music"
  | "speech"
  | "transcription"
  | "embedding";

/** The /v1 paths a modality is called on. */
export const V1_MODALITY_ENDPOINTS: Record<V1Modality, readonly string[]> = {
  chat: ["/v1/chat/completions", "/v1/responses", "/v1/messages"],
  image: ["/v1/images/generations", "/v1/images/edits"],
  video: ["/v1/videos"],
  music: ["/v1/music"],
  speech: ["/v1/audio/speech"],
  transcription: ["/v1/audio/transcriptions"],
  embedding: ["/v1/embeddings"],
};

/** One media model as GET /v1/models reports it. */
export interface V1MediaModel {
  id: string;
  name: string;
  /** model maker (OpenAI, Black Forest Labs, ...) */
  ownedBy: string;
  modality: Exclude<V1Modality, "chat">;
  endpoints: readonly string[];
  inputs: ModelOptionBase["inputs"];
  outputs: ModelOptionBase["outputs"];
  content: ModelOptionBase["content"];
  /** listed price in credits (1 credit = $0.01); real cost x markup may differ */
  pricing: Record<string, number | null>;
}

function manual<TId extends string>(
  id: TId,
): { selectionType: typeof ModelSelectionType.MANUAL; manualModelId: TId } {
  return { selectionType: ModelSelectionType.MANUAL, manualModelId: id };
}

function enumValue<TEnum extends string>(
  values: readonly TEnum[],
  requested: string,
): TEnum | undefined {
  const lower = requested.trim().toLowerCase();
  return values.find((value) => value === requested || value === lower);
}

/** The route `indexed` runs on is among what the user may call right now. */
function routeServable<TOption extends ModelOptionBase>(
  indexed: TOption | undefined,
  available: TOption[],
): indexed is TOption {
  return (
    indexed !== undefined &&
    available.some(
      (option) =>
        option.id === indexed.id && option.apiProvider === indexed.apiProvider,
    )
  );
}

export function getV1MediaModelRetirement(
  modality: "image" | "video",
  requested: string,
): ModelRetirement | undefined {
  const name = stripVendor(requested);
  if (modality === "image") {
    const id = enumValue(Object.values(ImageGenModelId), name);
    return id && getImageModelRetirement(id);
  }
  const id = enumValue(Object.values(VideoGenModelId), name);
  return id && getVideoModelRetirement(id);
}

// ---------------------------------------------------------------- images

export function resolveV1ImageModel(
  requested: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ImageGenModelOption | undefined {
  const id = enumValue(Object.values(ImageGenModelId), stripVendor(requested));
  if (!id) {
    return undefined;
  }
  const indexed = getImageGenModelById(id);
  const available = filterImageGenModels(manual(id), user, availability);
  return routeServable(indexed, available)
    ? indexed
    : available.find(
        (option) =>
          option.id === id && option.apiProvider !== ApiProvider.UNBOTTLED,
      );
}

// ---------------------------------------------------------------- videos

export function resolveV1VideoModel(
  requested: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): VideoGenModelOption | undefined {
  const id = enumValue(Object.values(VideoGenModelId), stripVendor(requested));
  if (!id) {
    return undefined;
  }
  const indexed = getVideoGenModelById(id);
  return routeServable(
    indexed,
    filterVideoGenModels(manual(id), user, availability),
  )
    ? indexed
    : undefined;
}

// ---------------------------------------------------------------- music

export function resolveV1MusicModel(
  requested: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): MusicGenModelOption | undefined {
  const id = enumValue(Object.values(MusicGenModelId), stripVendor(requested));
  if (!id) {
    return undefined;
  }
  const indexed = getMusicGenModelById(id);
  return routeServable(
    indexed,
    filterMusicGenModels(manual(id), user, availability),
  )
    ? indexed
    : undefined;
}

// ---------------------------------------------------------------- speech

/** Public engine spellings that differ from their catalog ID or preset prefix. */
const speechEngines = new Map([
  ["tts-1", { engine: "tts-1", prefix: "openai" }],
  ["openai/tts-1", { engine: "tts-1", prefix: "openai" }],
  ["gpt-4o-mini-tts", { engine: "gpt-4o-mini-tts", prefix: "openai-mini" }],
  [
    "openai/gpt-4o-mini-tts",
    { engine: "gpt-4o-mini-tts", prefix: "openai-mini" },
  ],
  ["kokoro", { engine: "hexgrad/kokoro-82m", prefix: "kokoro" }],
  ["hexgrad/kokoro-82m", { engine: "hexgrad/kokoro-82m", prefix: "kokoro" }],
]);
const speechIds = new Map<string, TtsModelId>(
  Object.values(TtsModelId).map((id) => [id, id]),
);
const speechRoutes = new Map<TtsModelId, TtsModelOption[]>();
for (const option of ttsModelOptions) {
  const routes = speechRoutes.get(option.id);
  if (routes) {
    routes.push(option);
  } else {
    speechRoutes.set(option.id, [option]);
  }
}

/**
 * The voice a /v1/audio/speech request runs: our voice id in `model`
 * ("openai-nova", "kokoro-bella"), or a family + voice pair: OpenAI's
 * `model: "tts-1", voice: "nova"` -> openai-nova, `model: "kokoro",
 * voice: "bella"` -> kokoro-bella. A full preset id in `voice` must belong
 * to the requested engine.
 * Returns the route the TTS tool will run (cheapest available provider).
 */
/** The catalog voice a client means, whether or not it may run here. */
export function v1SpeechVoiceId(
  model: string,
  voice: string | undefined,
): TtsModelId | undefined {
  const modelName = model.trim().toLowerCase();
  const voiceName = voice?.trim().toLowerCase();
  let id = speechIds.get(modelName);
  if (!id && voiceName) {
    const engine = speechEngines.get(modelName);
    const preset =
      speechIds.get(voiceName) ??
      (engine && speechIds.get(`${engine.prefix}-${voiceName}`));
    if (
      preset &&
      getTtsEngineId(ttsModelDefinitions[preset]) ===
        (engine?.engine ?? modelName)
    ) {
      id = preset;
    }
  }
  return id;
}

export function resolveV1SpeechVoice(
  model: string,
  voice: string | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): TtsModelOption | undefined {
  const id = v1SpeechVoiceId(model, voice);
  const routes = id && speechRoutes.get(id);
  return id && routes
    ? filterRoleModels(routes, manual(id), user, availability)[0]
    : undefined;
}

// ---------------------------------------------------------- transcription

/** Vendor names clients send for our transcription models. */
const STT_ALIASES: Partial<Record<string, SttModelId>> = {
  "whisper-1": SttModelId.OPENAI_WHISPER,
  whisper: SttModelId.OPENAI_WHISPER,
  "gpt-4o-mini-transcribe": SttModelId.GPT4O_MINI_TRANSCRIBE,
  "nova-2": SttModelId.DEEPGRAM_NOVA_2,
};

export function resolveV1TranscriptionModel(
  requested: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): SttModelOption | undefined {
  const name = stripVendor(requested).toLowerCase();
  const id = enumValue(Object.values(SttModelId), name) ?? STT_ALIASES[name];
  if (!id) {
    return undefined;
  }
  const [route] = filterSttModels(manual(id), user, availability);
  return route?.id === id ? route : undefined;
}

/** "openai/whisper-1" -> "whisper-1" */
function stripVendor(requested: string): string {
  return requested.trim().replace(/^[a-z0-9-]+\//i, "");
}

// ---------------------------------------------------------------- listing

function entry(
  option: ModelOptionBase,
  modality: V1MediaModel["modality"],
  pricing: V1MediaModel["pricing"],
): V1MediaModel {
  return {
    id: option.id,
    name: option.name,
    ownedBy: option.provider,
    modality,
    endpoints: V1_MODALITY_ENDPOINTS[modality],
    inputs: option.inputs,
    outputs: option.outputs,
    content: option.content,
    pricing,
  };
}

/** Every media model this user can call right now, one entry per id. */
export function listUserMediaModels(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): V1MediaModel[] {
  const models: V1MediaModel[] = [];
  for (const option of imageGenModelOptions) {
    const available = resolveV1ImageModel(option.id, user, availability);
    if (available?.id !== option.id) {
      continue;
    }
    models.push(
      entry(available, "image", {
        credits_per_image:
          available.creditCostPerImage !== undefined
            ? calculateCreditCost(available, 0, 0)
            : null,
      }),
    );
  }
  for (const option of videoGenModelOptions) {
    if (resolveV1VideoModel(option.id, user, availability)?.id !== option.id) {
      continue;
    }
    models.push(
      entry(option, "video", {
        credits_per_second: chargeForRouteCredits(
          option,
          option.creditCostPerSecond,
        ),
      }),
    );
  }
  for (const option of musicGenModelOptions) {
    if (resolveV1MusicModel(option.id, user, availability)?.id !== option.id) {
      continue;
    }
    models.push(
      entry(option, "music", {
        credits_per_clip: calculateCreditCost(option, 0, 0),
      }),
    );
  }
  for (const id of Object.values(TtsModelId)) {
    const route = resolveV1SpeechVoice(id, undefined, user, availability);
    if (route) {
      models.push(
        entry(route, "speech", {
          credits_per_1k_characters: calculateTtsCreditCost(route, 1000),
        }),
      );
    }
  }
  for (const id of Object.values(SttModelId)) {
    const route = resolveV1TranscriptionModel(id, user, availability);
    if (route) {
      models.push(
        entry(route, "transcription", {
          credits_per_minute: calculateSttCreditCost(route, 60),
        }),
      );
    }
  }
  return models;
}
