import { ApiProvider } from "../models/models";
import {
  baseSpeechLanguage,
  elevenTtsLanguages,
} from "../shared/speech-language";
import { TtsModelId, type TtsModelOption } from "./models";

const ELEVEN_LANGUAGES = new Set(elevenTtsLanguages);
const INWORLD_LANGUAGES = new Set([
  "ar",
  "de",
  "en",
  "es",
  "fr",
  "he",
  "hi",
  "it",
  "ja",
  "ko",
  "nl",
  "pl",
  "pt",
  "ru",
  "tr",
  "zh",
]);
const XAI_LANGUAGES = new Set([
  "ar",
  "bn",
  "de",
  "en",
  "es",
  "fr",
  "hi",
  "id",
  "it",
  "ja",
  "ko",
  "pt",
  "ru",
  "tr",
  "vi",
  "zh",
]);
const QWEN_LANGUAGES = new Set([
  "de",
  "en",
  "es",
  "fr",
  "it",
  "ja",
  "ko",
  "pt",
  "ru",
  "zh",
]);
const OPENAI_LANGUAGES = new Set([
  "af",
  "ar",
  "az",
  "be",
  "bg",
  "bs",
  "ca",
  "cs",
  "cy",
  "da",
  "de",
  "el",
  "en",
  "es",
  "et",
  "fa",
  "fi",
  "fr",
  "gl",
  "he",
  "hi",
  "hr",
  "hu",
  "hy",
  "id",
  "is",
  "it",
  "ja",
  "kk",
  "kn",
  "ko",
  "lt",
  "lv",
  "mi",
  "mk",
  "mr",
  "ms",
  "ne",
  "nl",
  "no",
  "pl",
  "pt",
  "ro",
  "ru",
  "sk",
  "sl",
  "sr",
  "sv",
  "sw",
  "ta",
  "th",
  "tl",
  "tr",
  "uk",
  "ur",
  "vi",
  "zh",
]);

/** Use the actual voice and model, since some voices are monolingual. */
export function supportsTtsLanguage(
  model: TtsModelOption,
  language: string | undefined,
): boolean {
  if (!language) {
    return true;
  }
  const base = baseSpeechLanguage(language);
  if (
    model.apiProvider === ApiProvider.OPENAI_TTS ||
    model.apiProvider === ApiProvider.EDEN_AI_TTS
  ) {
    if (
      model.id === TtsModelId.POLLY_INES ||
      model.id === TtsModelId.POLLY_CAMILA
    ) {
      return language === model.voiceMeta?.language || language === "pt";
    }
    return OPENAI_LANGUAGES.has(base);
  }
  if (model.apiProvider === ApiProvider.ELEVENLABS) {
    return ELEVEN_LANGUAGES.has(base);
  }
  switch (model.id) {
    case TtsModelId.INWORLD_MINI_MAITE:
      return base === "pt" && language !== "pt-PT";
    case TtsModelId.INWORLD_MINI_ASHLEY:
    case TtsModelId.INWORLD_MINI_CRAIG:
      return INWORLD_LANGUAGES.has(base);
    case TtsModelId.GEMINI_PUCK:
    case TtsModelId.GEMINI_ZEPHYR:
      return OPENAI_LANGUAGES.has(base) || base === "bn" || base === "yue";
    case TtsModelId.XAI_EVE:
      return XAI_LANGUAGES.has(base);
    case TtsModelId.QWEN3_TTS_RYAN:
      return QWEN_LANGUAGES.has(base);
    default:
      return base === "en";
  }
}

export function supportsTtsPortugueseVariant(
  model: TtsModelOption,
  language: string,
): boolean {
  return (
    model.voiceMeta?.language === language ||
    (model.apiProvider === ApiProvider.NANO_GPT &&
      model.providerModel.startsWith("google/gemini-"))
  );
}
