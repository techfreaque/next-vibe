import "server-only";

import { chatModelDefinitions } from "next-vibe/agent/ai-stream/models";
import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "next-vibe/agent/availability/env-availability";
import { isRouteProviderPaused } from "next-vibe/agent/availability/route-availability";
import {
  getImageGenModelById,
  imageGenModelDefinitions,
  ImageGenModelId,
  imageGenModelOptions,
} from "next-vibe/agent/media/image-generation/models";
import {
  DEFAULT_UPSCALE_FACTOR,
  IMAGE_UPSCALER,
  isImageUpscaleAvailable,
  upscaleCredits,
} from "next-vibe/agent/media/image-upscale/models";
import type { CreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import { quoteStudioVideo } from "next-vibe/agent/media/media-studio/studio-quote";
import {
  matchEnumValue,
  type StudioModel,
  type StudioVoice,
} from "next-vibe/agent/media/media-studio/studio-types";
import {
  musicGenModelDefinitions,
  musicGenModelOptions,
} from "next-vibe/agent/media/music-generation/models";
import {
  baseSpeechLanguage,
  elevenTtsLanguages,
} from "next-vibe/agent/media/shared/speech-language";
import {
  availableSoundEffectModels,
  type SoundEffectModel,
  soundEffectModels,
  soundEffectRatePerSecond,
} from "next-vibe/agent/media/sound-effects/models";
import {
  sttModelDefinitions,
  sttModelOptions,
} from "next-vibe/agent/media/speech-to-text/models";
import { supportsTtsLanguage } from "next-vibe/agent/media/text-to-speech/language";
import {
  ttsModelDefinitions,
  type TtsModelOption,
  ttsModelOptions,
} from "next-vibe/agent/media/text-to-speech/models";
import {
  videoGenModelDefinitions,
  videoGenModelOptions,
  videoGenModelRequiresImage,
} from "next-vibe/agent/media/video-generation/models";
import type { CommercialUseInfo } from "next-vibe/agent/models/commercial-use/enum";
import { ModelUtility } from "next-vibe/agent/models/enum";
import {
  getModelPrice,
  isLegacyModel,
  type ModelDefinition,
  type ModelOptionBase,
  modelProviders,
} from "next-vibe/agent/models/models";
import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import type { ModelRequest } from "next-vibe/agent/models/selection/requested-model";
import { requiresModelConsent } from "next-vibe/agent/models/uncensored-consent/constants";
import { ContentLevel, IntelligenceLevel } from "next-vibe/agent/skills/enum";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { MODEL_CHANGELOG_EVENTS } from "@/generated/model-changelog";
import {
  listUserMediaModels,
  resolveV1SpeechVoice,
  resolveV1TranscriptionModel,
} from "@/v1/shared/media-models";

type MediaOption = Pick<
  ModelOptionBase,
  "icon" | "provider" | "intelligence" | "utilities" | "commercialUse"
>;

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
  snapshot?: AgentEnvAvailability,
): Promise<Map<CreateKind, StudioModel[]>> {
  const availability = snapshot ?? (await getEnvAvailability());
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
    const video = kind === "video" ? quoteStudioVideo(entry.id) : undefined;
    const rate =
      video?.rate ??
      Object.values(entry.pricing)[0] ??
      (image ? getModelPrice(image) : 0);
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
      isLowestRate: video?.isLowestRate ?? false,
      isTokenPriced,
      requiresImage:
        (entry.inputs.includes("image") && !entry.inputs.includes("text")) ||
        (kind === "video" && videoGenModelRequiresImage(entry.id)),
      acceptsImage: entry.inputs.includes("image"),
      providerRate:
        speech?.creditCostPerCharacter ?? stt?.creditCostPerSecond ?? 0,
      providerApi: speech?.apiProvider ?? stt?.apiProvider ?? null,
      transcriptionPrice: stt && {
        apiProvider: stt.apiProvider,
        creditCostPerSecond: stt.creditCostPerSecond,
        minimumCreditsPerRequest: stt.minimumCreditsPerRequest,
        roundUpAudioSeconds: stt.roundUpAudioSeconds,
      },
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
      if (!isRouteProviderPaused(model, availability)) {
        sound.set(model.id, soundStudioModel(model));
      }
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
    isLowestRate: false,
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
export function studioUpscaler(
  availability: AgentEnvAvailability,
): StudioModel | null {
  if (
    !isImageUpscaleAvailable(availability) ||
    isRouteProviderPaused(IMAGE_UPSCALER, availability)
  ) {
    return null;
  }
  return {
    id: IMAGE_UPSCALER.id,
    name: IMAGE_UPSCALER.name,
    detailPath: null,
    content: ContentLevel.OPEN,
    requiresConsent: false,
    rate: upscaleCredits(DEFAULT_UPSCALE_FACTOR),
    isLowestRate: false,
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

const imageDefinitionsById = new Map<string, ModelDefinition>([
  ...Object.entries(chatModelDefinitions),
  ...Object.entries(imageGenModelDefinitions),
]);

const studioDefinitions = {
  image: Object.fromEntries(
    Object.values(ImageGenModelId).map((id) => [
      id,
      imageDefinitionsById.get(id),
    ]),
  ),
  video: videoGenModelDefinitions,
  music: musicGenModelDefinitions,
  speech: ttsModelDefinitions,
  transcribe: sttModelDefinitions,
};

export function studioModelRequests(
  kind: CreateKind,
  availability: AgentEnvAvailability,
): Record<string, ModelRequest> {
  const entries: {
    id: string;
    name: string;
    routes: readonly { apiProvider: string; providerModel?: string }[];
  }[] =
    kind === "sound"
      ? Object.values(soundEffectModels).map((model) => ({
          id: model.id,
          name: model.name,
          routes: [model],
        }))
      : Object.entries(studioDefinitions[kind]).flatMap(([id, model]) =>
          model
            ? [
                {
                  id,
                  name: model.name,
                  routes: model.providers,
                },
              ]
            : [],
        );
  if (kind === "image") {
    entries.push({
      id: IMAGE_UPSCALER.id,
      name: IMAGE_UPSCALER.name,
      routes: [IMAGE_UPSCALER],
    });
  }
  return Object.fromEntries(
    entries.map(({ id, name, routes }) => {
      const holds = routes.flatMap(({ apiProvider, providerModel }) => {
        if (!providerModel) {
          return [];
        }
        const held = isRouteProviderPaused(
          { apiProvider, providerModel },
          availability,
        );
        return held ? [held.until] : [];
      });
      return [
        id,
        { name, ...(holds.length > 0 && { pausedUntil: Math.min(...holds) }) },
      ];
    }),
  );
}
