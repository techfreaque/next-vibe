import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../env-availability";
import { ApiProvider, filterRoleModels } from "../models/models";
import {
  baseSpeechLanguage,
  isPortugueseVariant,
  normalizeSpeechLanguage,
  SPEECH_LOCALE_LANGUAGE,
} from "../shared/speech-language";
import { ModelSelectionType } from "../skills/enum";
import { STT_MULTILINGUAL_MODEL_IDS } from "./constants";
import {
  getBestSttModel,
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
    return getLanguageFromLocale(locale);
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

export function sttLanguageRoutes(
  selection: SttModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
  language: string | undefined,
): SttModelOption[] {
  const preferred = getBestSttModel(selection, user, availability);
  if (!preferred) {
    return [];
  }
  if (!language) {
    return [preferred];
  }

  const pool = sttModelOptions.filter(
    (model) =>
      model.apiProvider !== ApiProvider.UNBOTTLED &&
      supportsSttLanguage(model, language),
  );
  const fallbackSelection = {
    ...selection,
    selectionType: ModelSelectionType.FILTERS,
  };
  const providers = [...new Set(pool.map((model) => model.apiProvider))];
  const variants = providers.flatMap((provider) => {
    const routes = pool.filter((model) => model.apiProvider === provider);
    const same = filterRoleModels(
      routes.filter((model) => model.id === preferred.id),
      selection,
      user,
      availability,
    );
    const others = filterRoleModels(
      routes.filter((model) => model.id !== preferred.id),
      fallbackSelection,
      user,
      availability,
    );
    return [...same, ...others];
  });
  const ordered = [
    ...variants.filter((model) => model.id === preferred.id),
    ...variants.filter((model) => model.id === SttModelId.DEEPGRAM_NOVA_2),
    ...STT_MULTILINGUAL_MODEL_IDS.flatMap((id) =>
      variants.filter((model) => model.id === id),
    ),
    ...variants,
  ];
  const exactPortuguese = isPortugueseVariant(language)
    ? variants.filter(
        (model) =>
          model.id === SttModelId.DEEPGRAM_NOVA_2 ||
          model.id === SttModelId.DEEPGRAM_NOVA_3,
      )
    : [];
  const seen = new Set<ApiProvider>();
  // Honor the regional hint before falling back to an ISO-639-only route.
  return [...exactPortuguese, preferred, ...ordered].filter((model) => {
    if (!pool.includes(model) || seen.has(model.apiProvider)) {
      return false;
    }
    seen.add(model.apiProvider);
    return true;
  });
}
