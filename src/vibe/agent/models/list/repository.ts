/**
 * Models List Repository
 * Reads model definitions (static, no DB) and applies search + filter.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { formatCreditAmount } from "@/products/credit-money";

import { chatModelOptions, chatModelOptionsPool } from "../../ai-stream/models";
import { getEnvAvailability } from "../../availability/env-availability";
import { scopedTranslation as agentScopedTranslation } from "../../i18n";
import {
  filterImageGenModels,
  imageGenModelOptions,
} from "../../media/image-generation/models";
import {
  filterMusicGenModels,
  musicGenModelOptions,
} from "../../media/music-generation/models";
import {
  filterSttModels,
  sttModelOptions,
} from "../../media/speech-to-text/models";
import {
  filterTtsModels,
  ttsModelOptions,
} from "../../media/text-to-speech/models";
import {
  filterVideoGenModels,
  videoGenModelDefinitions,
  videoGenModelOptions,
} from "../../media/video-generation/models";
import { IntelligenceLevelDB } from "../../skills/enum";
import { rowName } from "../access/approval-list.server";
import { allModelDefinitions } from "../all-models";
import { type Modality, ModelUtility } from "../enum";
import { scopedTranslation as modelsScopedTranslation } from "../i18n";
import type { AnyModelOption, ModelDefinition } from "../models";
import {
  filterRoleModels,
  getModelPrice,
  getModelPriceBasis,
  modelProviders,
} from "../models";
import {
  answerPrice,
  type PageAnswers,
  roundAnswerPrice,
} from "../pricing/answer-price";
import type { ModelListGetResponseOutput, ModelListItem } from "./definition";
import { type ModelListT, scopedTranslation } from "./i18n";

// Flat list of all model options across all roles
const allModelOptions: AnyModelOption[] = [
  ...chatModelOptions,
  ...imageGenModelOptions,
  ...musicGenModelOptions,
  ...videoGenModelOptions,
  ...ttsModelOptions,
  ...sttModelOptions,
];

const ttsNames = new Set(ttsModelOptions.map(({ name }) => name));

// Lookup map: model name → richest video capabilities (aggregated across all providers)
interface VideoCapabilities {
  supportedDurations?: readonly string[];
  supportedAspectRatios?: readonly string[];
  supportedResolutions?: readonly string[];
  supportedFrameImages?: readonly string[];
  generateAudio?: boolean;
  supportedSizes?: readonly string[];
  allowedPassthroughParameters?: readonly string[];
}
const videoCapabilitiesByName = new Map<string, VideoCapabilities>();
for (const def of Object.values(videoGenModelDefinitions)) {
  const caps: VideoCapabilities = {};
  for (const p of def.providers) {
    if (
      typeof p.creditCostPerSecond !== "number" ||
      typeof p.defaultDurationSeconds !== "number"
    ) {
      continue;
    }
    caps.supportedDurations ??= p.supportedDurations;
    caps.supportedAspectRatios ??= p.supportedAspectRatios;
    caps.supportedResolutions ??= p.supportedResolutions;
    caps.supportedFrameImages ??= p.supportedFrameImages;
    caps.generateAudio ??= p.generateAudio;
    caps.supportedSizes ??= p.supportedSizes;
    caps.allowedPassthroughParameters ??= p.allowedPassthroughParameters;
  }
  videoCapabilitiesByName.set(def.name, caps);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getModelType(
  def: ModelDefinition,
): "text" | "image" | "video" | "audio" {
  if (def.outputs.includes("image")) {
    return "image";
  }
  if (def.outputs.includes("video")) {
    return "video";
  }
  // Audio-only input (STT) is an audio model; multimodal chat LLMs that also
  // accept audio alongside text are text models.
  if (
    def.outputs.includes("audio") ||
    (def.inputs.includes("audio") && !def.inputs.includes("text"))
  ) {
    return "audio";
  }
  return "text";
}

function getProviderDisplayName(def: ModelDefinition): string {
  const providerConfig = modelProviders[def.by];
  return providerConfig?.name ?? def.by;
}

/**
 * What `price` buys, in the caller's language. Without it a voice's "8.8"
 * (600 characters) reads as the price of 1,000 characters.
 */
function describePriceUnit(
  option: AnyModelOption,
  t: ModelListT,
  locale: CountryLanguage,
): string {
  const basis = getModelPriceBasis(option);
  switch (basis.unit) {
    case "characters":
      return t("get.priceUnit.characters", {
        amount: formatCreditAmount(basis.amount, locale),
        per1k: formatCreditAmount(basis.per1kCharacters, locale),
      });
    case "audioSeconds":
      return t("get.priceUnit.audioSeconds", {
        amount: formatCreditAmount(basis.amount, locale),
      });
    case "image":
      return t("get.priceUnit.image");
    case "clip":
      return basis.seconds === null
        ? t("get.priceUnit.clip")
        : t("get.priceUnit.clipSeconds", {
            seconds: formatCreditAmount(basis.seconds, locale),
          });
    case "request":
      return t("get.priceUnit.request");
    case "message":
      return t("get.priceUnit.message");
    default: {
      const exhaustive: never = basis;
      return exhaustive;
    }
  }
}

/** Extract human-readable label from a translation key, e.g. "enums.intelligence.quick" → "quick" */
function keyToLabel(key: string): string {
  const parts = key.split(".");
  return parts[parts.length - 1] ?? key;
}

function mapDefinitionToItem(
  def: ModelDefinition,
  /** What `price` and `id` stand for: the option a call of this model runs. */
  option: AnyModelOption,
  measured: PageAnswers,
  t: ReturnType<typeof agentScopedTranslation.scopedT>["t"],
  listT: ModelListT,
  locale: CountryLanguage,
): ModelListItem {
  const videoCaps = videoCapabilitiesByName.get(def.name);

  return {
    id: option.id,
    name: def.name,
    provider: getProviderDisplayName(def),
    type: getModelType(def),
    ...(ttsNames.has(def.name) ? { engine: rowName("voice", def) } : {}),
    description: t(def.description),
    contextWindow: def.contextWindow ?? null,
    parameterCount: def.parameterCount ?? null,
    intelligence: keyToLabel(def.intelligence),
    content: keyToLabel(def.content),
    price:
      getModelPriceBasis(option).unit === "message"
        ? roundAnswerPrice(answerPrice(option, measured))
        : getModelPrice(option),
    priceUnit: describePriceUnit(option, listT, locale),
    supportsTools: def.supportsTools,
    utilities: def.utilities.map(keyToLabel),
    inputs: def.inputs,
    outputs: def.outputs,
    supportedDurations: videoCaps?.supportedDurations
      ? [...videoCaps.supportedDurations]
      : null,
    supportedAspectRatios: videoCaps?.supportedAspectRatios
      ? [...videoCaps.supportedAspectRatios]
      : null,
    supportedResolutions: videoCaps?.supportedResolutions
      ? [...videoCaps.supportedResolutions]
      : null,
    supportedFrameImages: videoCaps?.supportedFrameImages
      ? [...videoCaps.supportedFrameImages]
      : null,
    generateAudio: videoCaps?.generateAudio ?? null,
    supportedSizes: videoCaps?.supportedSizes
      ? [...videoCaps.supportedSizes]
      : null,
    allowedPassthroughParameters: videoCaps?.allowedPassthroughParameters
      ? [...videoCaps.allowedPassthroughParameters]
      : null,
  };
}

// ── Search ───────────────────────────────────────────────────────────────────

/** "image to image" and "image_editing" are read like "image-to-image" and two words. */
function searchWords(query: string): string[] {
  return query
    .toLowerCase()
    .replaceAll(/(\w+)\s+to\s+(\w+)/g, "$1-to-$2")
    .split(/[\s,;/_"'()]+/)
    .filter(Boolean);
}

/**
 * Everything a person or a model may call this model by: its names, what it
 * turns into what ("image-to-image"), and its labels in English and in the
 * caller's language.
 */
function searchText(
  def: ModelDefinition,
  id: string,
  locale: CountryLanguage,
): string {
  const { t: listT } = scopedTranslation.scopedT(locale);
  const { t: modelT } = modelsScopedTranslation.scopedT(locale);
  const type = getModelType(def);
  const editsImages =
    def.inputs.includes("image") && def.outputs.includes("image");
  return [
    def.name,
    id,
    getProviderDisplayName(def),
    type,
    listT(`enums.modelType.${type}`),
    ...def.inputs.flatMap((input) =>
      def.outputs.map((output) => `${input}-to-${output}`),
    ),
    ...def.utilities.flatMap((utility) => [
      keyToLabel(utility),
      modelT(utility),
    ]),
    keyToLabel(def.content),
    keyToLabel(def.intelligence),
    ...(editsImages
      ? [
          scopedTranslation
            .scopedT(defaultLocale)
            .t("get.searchWords.imageEditing"),
          listT("get.searchWords.imageEditing"),
        ]
      : []),
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * The models that match every word, else those that match the most of them:
 * one word nobody uses ("image editing tool") must not empty the list.
 */
function search(
  defs: ModelDefinition[],
  query: string,
  idOf: (def: ModelDefinition) => string,
  locale: CountryLanguage,
): { found: ModelDefinition[]; exact: boolean } {
  const words = searchWords(query);
  const scored = defs.map((def) => {
    const text = searchText(def, idOf(def), locale);
    return { def, score: words.filter((word) => text.includes(word)).length };
  });
  const best = Math.max(0, ...scored.map(({ score }) => score));
  return {
    found:
      words.length > 0 && best === 0
        ? []
        : scored.filter(({ score }) => score === best).map(({ def }) => def),
    exact: best === words.length,
  };
}

// ── Filtering ─────────────────────────────────────────────────────────────────

function applyFilters(
  defs: ModelDefinition[],
  params: {
    modelType?: string;
    inputType?: Modality;
    contentLevel?: string;
    intelligence?: string;
  },
): ModelDefinition[] {
  return defs.filter((def) => {
    if (params.modelType) {
      if (getModelType(def) !== params.modelType) {
        return false;
      }
    }

    if (params.inputType && !def.inputs.includes(params.inputType)) {
      return false;
    }

    if (params.contentLevel) {
      if (def.content !== params.contentLevel) {
        return false;
      }
    }

    if (params.intelligence) {
      const order: readonly string[] = IntelligenceLevelDB;
      const minIdx = order.indexOf(params.intelligence);
      const defIdx = order.indexOf(def.intelligence);
      if (minIdx !== -1 && defIdx !== -1 && defIdx < minIdx) {
        return false;
      }
    }

    return true;
  });
}

/**
 * A chat model reads the first 48,000 characters of a tool result
 * (tool-result-bound.ts). 124 text models are 99,000, so it never saw the rest.
 */
const MODELS_PER_PAGE = 40;

function pageOf<T>(
  found: T[],
  page: number,
): { rows: T[]; from: number; to: number; next: number | null } {
  const last = Math.max(1, Math.ceil(found.length / MODELS_PER_PAGE));
  const current = Math.min(page, last);
  const start = (current - 1) * MODELS_PER_PAGE;
  const rows = found.slice(start, start + MODELS_PER_PAGE);
  return {
    rows,
    from: start + 1,
    to: start + rows.length,
    next: current < last ? current + 1 : null,
  };
}

// ── Public interface ──────────────────────────────────────────────────────────

export const ModelsListRepository = {
  async getModels(
    data: {
      query?: string;
      modelType?: string;
      inputType?: Modality;
      contentLevel?: string;
      intelligence?: string;
      page?: number;
    },
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    platform: Platform,
  ): Promise<ResponseType<ModelListGetResponseOutput>> {
    logger.debug("ModelsListRepository.getModels", { ...data, locale });

    const isAdmin =
      !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);

    // What the tools themselves accept from this user here. A listed model
    // without a route is picked by the model reading the list and refused.
    const availability = await getEnvAvailability();
    const servable = new Set<string>(
      [
        ...filterRoleModels(chatModelOptionsPool, null, user, availability),
        ...filterImageGenModels(null, user, availability),
        ...filterMusicGenModels(null, user, availability),
        ...filterVideoGenModels(null, user, availability),
        ...filterTtsModels(null, user, availability),
        ...filterSttModels(null, user, availability),
      ].map(({ id }) => id),
    );
    const optionByName = new Map<string, AnyModelOption>();
    for (const option of allModelOptions) {
      if (!optionByName.has(option.name) && (isAdmin || !option.adminOnly)) {
        optionByName.set(option.name, option);
      }
    }
    const catalog = allModelDefinitions.filter(
      (def) =>
        optionByName.has(def.name) &&
        !def.utilities.includes(ModelUtility.LEGACY) &&
        def.providers.some(({ id }) => servable.has(id)),
    );

    const { t } = agentScopedTranslation.scopedT(locale);
    const { t: listT } = scopedTranslation.scopedT(locale);
    const inFilters = applyFilters(catalog, data);
    const query = data.query?.trim();
    const { found: filtered, exact } = query
      ? search(
          inFilters,
          query,
          (def) => optionByName.get(def.name)?.id ?? "",
          locale,
        )
      : { found: inFilters, exact: true };
    const searchHint =
      inFilters.length === 0
        ? listT("get.hints.noneInFilters")
        : !query || exact
          ? undefined
          : filtered.length === 0
            ? listT("get.hints.none", { query, count: inFilters.length })
            : listT("get.hints.closest", { query });
    // Screens and the CLI show the whole list, unless they ask for a page.
    const paged =
      data.page !== undefined || platform === Platform.AI
        ? pageOf(filtered, data.page ?? 1)
        : null;
    const pageHint =
      paged && filtered.length > MODELS_PER_PAGE
        ? paged.next
          ? listT("get.hints.page", {
              from: paged.from,
              to: paged.to,
              count: filtered.length,
              next: paged.next,
            })
          : listT("get.hints.lastPage", {
              from: paged.from,
              to: paged.to,
              count: filtered.length,
            })
        : undefined;
    const hint = [searchHint, pageHint].filter(Boolean).join(" ") || undefined;
    const models = (paged?.rows ?? filtered).flatMap((def) => {
      const option = optionByName.get(def.name);
      return option
        ? [
            mapDefinitionToItem(
              def,
              option,
              availability.measuredAnswers,
              t,
              listT,
              locale,
            ),
          ]
        : [];
    });

    return success({
      models,
      totalCount: catalog.length,
      hint,
    });
  },
};
