import "server-only";

import {
  ChatModelId,
  resolveChatModelSuccessor,
} from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/env-availability";
import {
  getImageGenModelById,
  ImageGenModelId,
  imageGenModelOptions,
  resolveImageGenModelSuccessor,
} from "next-vibe/agent/image-generation/models";
import {
  DEFAULT_UPSCALE_FACTOR,
  IMAGE_UPSCALER,
  isImageUpscaleAvailable,
  upscaleCredits,
} from "next-vibe/agent/image-upscale/models";
import type { CommercialUseInfo } from "next-vibe/agent/models/commercial-use/enum";
import { ModelUtility } from "next-vibe/agent/models/enum";
import { mediaRefusalQuote } from "next-vibe/agent/models/media-refusal";
import {
  getModelPrice,
  isLegacyModel,
  type ModelOptionBase,
  modelProviders,
} from "next-vibe/agent/models/models";
import { requiresModelConsent } from "next-vibe/agent/models/uncensored-consent/constants";
import { musicGenModelOptions } from "next-vibe/agent/music-generation/models";
import {
  baseSpeechLanguage,
  elevenTtsLanguages,
} from "next-vibe/agent/shared/speech-language";
import { ContentLevel, IntelligenceLevel } from "next-vibe/agent/skills/enum";
import {
  availableSoundEffectModels,
  type SoundEffectModel,
  soundEffectRatePerSecond,
} from "next-vibe/agent/sound-effects/models";
import { sttModelOptions } from "next-vibe/agent/speech-to-text/models";
import { supportsTtsLanguage } from "next-vibe/agent/text-to-speech/language";
import {
  type TtsModelOption,
  ttsModelOptions,
} from "next-vibe/agent/text-to-speech/models";
import {
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "next-vibe/agent/video-generation/models";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { listMediaFacts } from "@/_pages/models/_shared/model-media-facts";
import { MODEL_CHANGELOG_EVENTS } from "@/generated/model-changelog";
import {
  listUserMediaModels,
  resolveV1SpeechVoice,
  resolveV1TranscriptionModel,
} from "@/v1/shared/media-models";

import type { CreateKind } from "./create-kinds";
import {
  matchEnumValue,
  type StudioModel,
  type StudioVoice,
} from "./studio-types";

type MediaOption = Pick<
  ModelOptionBase,
  "icon" | "provider" | "intelligence" | "utilities" | "commercialUse"
> &
  Parameters<typeof mediaRefusalQuote>[0];

let catalog:
  | {
      optionsById: Map<string, MediaOption>;
      commercialUseById: Map<string, CommercialUseInfo>;
    }
  | undefined;
let addedById: Map<string, string> | undefined;

function catalogOptions(): NonNullable<typeof catalog> {
  if (catalog === undefined) {
    const optionsById = new Map<string, MediaOption>();
    const commercialUseById = new Map<string, CommercialUseInfo>();
    for (const option of [
      ...imageGenModelOptions,
      ...videoGenModelOptions,
      ...musicGenModelOptions,
      ...ttsModelOptions,
      ...sttModelOptions,
    ]) {
      if (!optionsById.has(option.id)) {
        optionsById.set(option.id, option);
      }
      if (option.commercialUse && !commercialUseById.has(option.id)) {
        commercialUseById.set(option.id, option.commercialUse);
      }
    }
    catalog = { optionsById, commercialUseById };
  }
  return catalog;
}

let voiceLanguages: string[] | undefined;
const voiceFacetsByRoute = new WeakMap<TtsModelOption, StudioVoice>();

/**
 * Languages the voice filter offers: the site's languages, every language a
 * voice was recorded in and the ElevenLabs set, as base codes.
 */
function candidateVoiceLanguages(): string[] {
  voiceLanguages ??= [
    ...new Set([
      ...LanguagesArr.map((language) => baseSpeechLanguage(language)),
      ...ttsModelOptions.flatMap((option) =>
        option.voiceMeta?.language
          ? [baseSpeechLanguage(option.voiceMeta.language)]
          : [],
      ),
      ...elevenTtsLanguages,
    ]),
  ];
  return voiceLanguages;
}

/**
 * Voice facets of a served TTS route. Family comes from the voice name's
 * model part ("Grant (MAI-Voice, de-DE)" -> MAI-Voice), led by the maker
 * when the name does not carry it; languages from supportsTtsLanguage.
 */
function voiceFacets(route: TtsModelOption): StudioVoice {
  const cached = voiceFacetsByRoute.get(route);
  if (cached) {
    return cached;
  }
  const maker = modelProviders[route.provider]?.name ?? route.provider;
  const part = /\(([^,)]+)/.exec(route.name)?.[1]?.trim();
  const brand = maker.split(" ")[0] ?? maker;
  const family = !part
    ? maker
    : part.toLowerCase().includes(brand.toLowerCase())
      ? part
      : `${maker} ${part}`;
  const native = route.voiceMeta?.language;
  const facets: StudioVoice = {
    gender: route.voiceMeta?.gender ?? null,
    nativeLanguage: native ? baseSpeechLanguage(native) : null,
    languages: candidateVoiceLanguages().filter((language) =>
      supportsTtsLanguage(route, language),
    ),
    family,
  };
  voiceFacetsByRoute.set(route, facets);
  return facets;
}

/** Date each model first joined the catalog, from the generated changelog. */
function addedAtFor(id: string): string | null {
  if (addedById === undefined) {
    addedById = new Map();
    // Newest first: the last "added" seen is the first time it joined
    for (const event of MODEL_CHANGELOG_EVENTS) {
      if (event.type === "added") {
        addedById.set(event.modelId, event.date);
      }
    }
  }
  return addedById.get(id) ?? null;
}

export async function studioModelLists(
  user: JwtPayloadType,
  kinds: readonly CreateKind[],
): Promise<Map<CreateKind, StudioModel[]>> {
  const availability = await getEnvAvailability();
  const { optionsById, commercialUseById } = catalogOptions();
  const detailPaths = new Map<string, string>(
    listMediaFacts(availability).map(({ modelId, slug }) => [
      modelId,
      `/models/${slug}`,
    ]),
  );
  const modelsByKind = new Map<CreateKind, Map<string, StudioModel>>(
    kinds.map((kind) => [kind, new Map()]),
  );
  for (const entry of listUserMediaModels(user, availability)) {
    // Embeddings are API-only: the studio has no page for them.
    if (entry.modality === "embedding") {
      continue;
    }
    const kind =
      entry.modality === "transcription" ? "transcribe" : entry.modality;
    const models = modelsByKind.get(kind);
    if (models === undefined || models.has(entry.id)) {
      continue;
    }
    const option = optionsById.get(entry.id);
    // Same visibility as the chat/skill pickers: legacy models stay callable
    // by id (API, saved picks via the successor map) but are never offered.
    if (option && isLegacyModel(option)) {
      continue;
    }
    const isTokenPriced =
      kind === "image" && entry.pricing.credits_per_image === null;
    const id = isTokenPriced
      ? matchEnumValue(Object.values(ImageGenModelId), entry.id)
      : undefined;
    const image = id && getImageGenModelById(id);
    const rate =
      Object.values(entry.pricing)[0] ?? (image ? getModelPrice(image) : 0);
    const speech =
      kind === "speech"
        ? resolveV1SpeechVoice(entry.id, undefined, user, availability)
        : undefined;
    const stt =
      kind === "transcribe"
        ? resolveV1TranscriptionModel(entry.id, user, availability)
        : undefined;
    models.set(entry.id, {
      id: entry.id,
      name: entry.name,
      detailPath: detailPaths.get(entry.id) ?? null,
      content: entry.content,
      requiresConsent: requiresModelConsent(entry.content, option?.utilities),
      rate,
      isTokenPriced,
      requiresImage:
        (entry.inputs.includes("image") && !entry.inputs.includes("text")) ||
        (kind === "video" && videoGenModelRequiresImage(entry.id)),
      acceptsImage: entry.inputs.includes("image"),
      refusalQuote: option ? mediaRefusalQuote(option) : undefined,
      providerRate:
        speech?.creditCostPerCharacter ?? stt?.creditCostPerSecond ?? 0,
      providerApi: speech?.apiProvider ?? stt?.apiProvider ?? null,
      commercialUse: commercialUseById.get(entry.id),
      icon: option?.icon ?? "sparkles",
      provider: option?.provider ?? entry.ownedBy,
      intelligence: option?.intelligence ?? IntelligenceLevel.SMART,
      fast: option?.utilities.includes(ModelUtility.FAST) ?? false,
      addedAt: addedAtFor(entry.id),
      voice: speech ? voiceFacets(speech) : undefined,
    });
  }
  const sound = modelsByKind.get("sound");
  if (sound) {
    for (const model of availableSoundEffectModels(availability)) {
      sound.set(model.id, soundStudioModel(model));
    }
  }
  return new Map(
    [...modelsByKind].map(([kind, models]) => [
      kind,
      [...models.values()].toSorted(
        (a, b) => a.rate - b.rate || a.name.localeCompare(b.name),
      ),
    ]),
  );
}

/** Studio row of a sound effect route; rate = credits per second. */
function soundStudioModel(model: SoundEffectModel): StudioModel {
  return {
    id: model.id,
    name: model.name,
    detailPath: null,
    content: model.content,
    requiresConsent: requiresModelConsent(model.content),
    rate: soundEffectRatePerSecond(model),
    isTokenPriced: false,
    requiresImage: false,
    acceptsImage: false,
    providerRate: model.creditCostPerSecond,
    providerApi: model.apiProvider,
    commercialUse: model.commercialUse,
    icon: "volume-2",
    provider: model.by,
    intelligence: model.intelligence,
    fast: false,
    addedAt: null,
  };
}

/** The image page's Upscale mode route, or null when its provider is not configured. */
export async function studioUpscaler(): Promise<StudioModel | null> {
  if (!isImageUpscaleAvailable(await getEnvAvailability())) {
    return null;
  }
  return {
    id: IMAGE_UPSCALER.id,
    name: IMAGE_UPSCALER.name,
    detailPath: null,
    content: ContentLevel.OPEN,
    requiresConsent: false,
    rate: upscaleCredits(DEFAULT_UPSCALE_FACTOR),
    isTokenPriced: false,
    requiresImage: true,
    acceptsImage: true,
    providerRate: IMAGE_UPSCALER.creditCostByFactor[DEFAULT_UPSCALE_FACTOR],
    providerApi: IMAGE_UPSCALER.apiProvider,
    commercialUse: IMAGE_UPSCALER.commercialUse,
    icon: "maximize",
    provider: IMAGE_UPSCALER.by,
    intelligence: IntelligenceLevel.SMART,
    fast: true,
    addedAt: null,
  };
}

export async function studioModels(
  user: JwtPayloadType,
  kind: CreateKind,
): Promise<StudioModel[]> {
  return (await studioModelLists(user, [kind])).get(kind) ?? [];
}

/**
 * Where a link or "Run again" preset naming a model this tool no longer offers
 * lands: the first successor in the image or chat successor map that the
 * visitor can use. Only image models have successor maps; other kinds fall
 * back to the tool's default model.
 */
export function studioModelSuccessors(
  kind: CreateKind,
  models: readonly StudioModel[],
): Record<string, string> {
  if (kind !== "image") {
    return {};
  }
  const offered = new Set(models.map((model) => model.id));
  const successors: Record<string, string> = {};
  for (const id of Object.values(ImageGenModelId)) {
    if (offered.has(id)) {
      continue;
    }
    const chatId = matchEnumValue(Object.values(ChatModelId), id);
    const candidates = [
      resolveImageGenModelSuccessor(id),
      chatId ? resolveChatModelSuccessor(chatId) : undefined,
    ];
    const next = candidates.find(
      (candidate) => candidate !== undefined && offered.has(candidate),
    );
    if (next) {
      successors[id] = next;
    }
  }
  return successors;
}
