import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../env-availability";
import { ApiProvider, filterRoleModels } from "../models/models";
import {
  baseSpeechLanguage,
  isPortugueseVariant,
  normalizeSpeechLanguage,
  SPEECH_LOCALE_LANGUAGE,
  speechLanguageForLocale,
} from "../shared/speech-language";
import { ModelSelectionType } from "../skills/enum";
import type { SpeechToTextT } from "./i18n";
import {
  filterSttModels,
  sttModelDefinitions,
  SttModelId,
  type SttModelOption,
  sttModelOptions,
  type SttModelSelection,
} from "./models";

/** An automatic override leaves spoken-language detection to the provider. */
export function resolveSttLanguage(
  language: string | undefined,
  locale: CountryLanguage,
): string | undefined {
  if (!language || language === SPEECH_LOCALE_LANGUAGE) {
    return speechLanguageForLocale(locale);
  }
  return normalizeSpeechLanguage(language);
}

const DEEPGRAM_NOVA_2_LANGUAGES = new Set([
  "bg",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "en",
  "es",
  "et",
  "fi",
  "fr",
  "hi",
  "hu",
  "id",
  "it",
  "ja",
  "ko",
  "lt",
  "lv",
  "ms",
  "nl",
  "no",
  "pl",
  "pt",
  "ro",
  "ru",
  "sk",
  "sv",
  "th",
  "tr",
  "uk",
  "vi",
  "zh",
]);

const DEEPGRAM_NOVA_2_REGIONAL_CODES = new Set([
  "en-US",
  "en-GB",
  "en-AU",
  "en-IN",
  "es-419",
  "fr-CA",
  "de-CH",
  "nl-BE",
  "pt-PT",
  "pt-BR",
  "zh-Hans",
  "zh-Hant",
]);

const DEEPGRAM_NOVA_3_LANGUAGES = new Set([
  ...DEEPGRAM_NOVA_2_LANGUAGES,
  "ar",
  "be",
  "bn",
  "fa",
  "he",
  "is",
  "mk",
  "mr",
  "sr",
  "ta",
  "te",
  "ur",
  "yue",
]);

const NVIDIA_EUROPEAN_LANGUAGES = new Set([
  "bg",
  "cs",
  "da",
  "de",
  "el",
  "en",
  "es",
  "et",
  "fi",
  "fr",
  "hr",
  "hu",
  "it",
  "lt",
  "lv",
  "mt",
  "nl",
  "pl",
  "pt",
  "ro",
  "ru",
  "sk",
  "sl",
  "sv",
  "uk",
]);

export function supportsSttLanguage(
  model: SttModelOption,
  language: string | undefined,
): boolean {
  if (!language) {
    return true;
  }
  const base = baseSpeechLanguage(language);
  switch (model.id) {
    case SttModelId.DEEPGRAM_NOVA_2:
      return DEEPGRAM_NOVA_2_LANGUAGES.has(base);
    case SttModelId.DEEPGRAM_NOVA_3:
      return DEEPGRAM_NOVA_3_LANGUAGES.has(base);
    case SttModelId.PARAKEET_TDT_V3:
    case SttModelId.NEMOTRON_ASR:
    case SttModelId.NEMOTRON_3_5_TRANSCRIBE:
      return NVIDIA_EUROPEAN_LANGUAGES.has(base);
    case SttModelId.QWEN3_ASR_0_6B:
      // On the NanoGPT route it misidentified the Portuguese regression clip.
      return base !== "pt";
    default:
      return true;
  }
}

/** Deepgram accepts regional Portuguese; ISO-639 gateways expect the base code. */
export function sttProviderLanguage(
  provider: ApiProvider,
  language: string | undefined,
  modelId?: SttModelId,
): string | undefined {
  if (!language) {
    return undefined;
  }
  if (
    (provider === ApiProvider.DEEPGRAM &&
      DEEPGRAM_NOVA_2_REGIONAL_CODES.has(language)) ||
    (modelId === SttModelId.DEEPGRAM_NOVA_3 && isPortugueseVariant(language))
  ) {
    return language;
  }
  return baseSpeechLanguage(language);
}

export type SttRouteResolution =
  | { routes: SttModelOption[]; failureReason: null }
  | {
      routes: [];
      failureReason: "no-available-model" | "unsupported-language";
      /** The chosen model; undefined for a filter selection. */
      modelId: SttModelId | undefined;
      /** Models that transcribe the requested language (language failures only). */
      capableModelIds: SttModelId[];
    };

/** Models this server serves for the caller that transcribe `language`. */
export function sttModelsSpeaking(
  language: string,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): SttModelId[] {
  return [
    ...new Set(
      filterRoleModels(
        sttModelOptions.filter(
          (model) => model.apiProvider !== ApiProvider.UNBOTTLED,
        ),
        null,
        user,
        availability,
      )
        .filter((model) => supportsSttLanguage(model, language))
        .map((model) => model.id),
    ),
  ];
}

/** The model's own routes that take `language`, regional Portuguese first. */
function sameModelRoutes(
  modelId: SttModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  language: string,
): SttModelOption[] {
  const pool = sttModelOptions.filter(
    (model) =>
      model.id === modelId &&
      model.apiProvider !== ApiProvider.UNBOTTLED &&
      supportsSttLanguage(model, language),
  );
  const selection: SttModelSelection = {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: modelId,
  };
  const routes = [...new Set(pool.map((model) => model.apiProvider))].flatMap(
    (provider) =>
      filterRoleModels(
        pool.filter((model) => model.apiProvider === provider),
        selection,
        user,
        availability,
      )
        .filter((model) => model.id === modelId)
        .slice(0, 1),
  );
  // Honor the regional hint before an ISO-639-only route of the same model.
  const regional = (model: SttModelOption): boolean =>
    isPortugueseVariant(language) &&
    sttProviderLanguage(model.apiProvider, language, model.id) === language;
  return [...routes.filter(regional), ...routes.filter((m) => !regional(m))];
}

/**
 * The transcription model for this request, decided once before any charge,
 * and its own provider routes for failover. A chosen model is never swapped
 * for another one: when it cannot transcribe the language the request is
 * refused naming the models that can. Filters pick the best model in range
 * that takes the language (Deepgram first for regional Portuguese).
 */
export function resolveSttRoutes(
  selection: SttModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  language: string | undefined,
): SttRouteResolution {
  const manualId =
    selection.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  const pool = filterSttModels(selection, user, availability);
  // filterRoleModels falls through to the filter ranges when the chosen model
  // has no configured route; that is another model, never the chosen one.
  const candidates = manualId
    ? pool.filter((model) => model.id === manualId)
    : pool;
  const noModel: SttRouteResolution = {
    routes: [],
    failureReason: "no-available-model",
    modelId: manualId,
    capableModelIds: [],
  };
  const [first] = candidates;
  if (!first) {
    return noModel;
  }
  if (!language) {
    return { routes: [first], failureReason: null };
  }
  const speaking = candidates.filter((model) =>
    supportsSttLanguage(model, language),
  );
  const regionalModel = isPortugueseVariant(language)
    ? speaking.find(
        (model) =>
          model.id === SttModelId.DEEPGRAM_NOVA_2 ||
          model.id === SttModelId.DEEPGRAM_NOVA_3,
      )
    : undefined;
  const chosen = regionalModel ?? speaking[0];
  const routes = chosen
    ? sameModelRoutes(chosen.id, user, availability, language)
    : [];
  if (routes.length > 0) {
    return { routes, failureReason: null };
  }
  return chosen
    ? noModel
    : {
        routes: [],
        failureReason: "unsupported-language",
        modelId: manualId,
        capableModelIds: sttModelsSpeaking(language, user, availability),
      };
}

const MAX_LISTED_CAPABLE_MODELS = 6;

/**
 * The refusal for a model/language combination: names the chosen model, the
 * language and up to six models that transcribe it.
 */
export function sttLanguageRefusalMessage(
  t: SpeechToTextT,
  params: {
    modelId: SttModelId | undefined;
    language: string;
    capableModelIds: readonly SttModelId[];
  },
): ReturnType<SpeechToTextT> {
  const { modelId, language, capableModelIds } = params;
  if (!modelId) {
    return t("post.errors.unsupportedLanguage");
  }
  const model = sttModelDefinitions[modelId].name;
  if (capableModelIds.length === 0) {
    return t("post.errors.modelLanguageNoAlternative", { model, language });
  }
  return t("post.errors.modelLanguageMismatch", {
    model,
    language,
    models: capableModelIds
      .slice(0, MAX_LISTED_CAPABLE_MODELS)
      .map((id) => sttModelDefinitions[id].name)
      .join(", "),
  });
}
