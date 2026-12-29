import { ApiProvider } from "../../models/models";
import {
  baseSpeechLanguage,
  elevenTtsLanguages,
} from "../shared/speech-language";
import {
  getTtsEngineId,
  ttsFamily,
  ttsModelDefinitions,
  TtsModelId,
  type TtsModelOption,
} from "./models";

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
const GEMINI_LANGUAGES = new Set([...OPENAI_LANGUAGES, "bn", "yue"]);
const ENGLISH_ONLY = new Set(["en"]);

// MiniMax Speech 2.8: the 40 languages of its language_boost list.
const MINIMAX_LANGUAGES = new Set([
  "af",
  "ar",
  "bg",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "en",
  "es",
  "fa",
  "fi",
  "fil",
  "fr",
  "he",
  "hi",
  "hr",
  "hu",
  "id",
  "it",
  "ja",
  "ko",
  "ml",
  "nl",
  "nn",
  "no",
  "pl",
  "pt",
  "ro",
  "ru",
  "sk",
  "sl",
  "sv",
  "ta",
  "th",
  "tr",
  "uk",
  "vi",
  "yue",
  "zh",
]);

/**
 * The route whose upstream model decides the languages. A relay route
 * (unbottled.ai) speaks like the voice's own upstream route.
 */
function languageRoute(
  model: TtsModelOption,
): Pick<TtsModelOption, "apiProvider" | "providerModel"> {
  if (model.apiProvider !== ApiProvider.UNBOTTLED) {
    return model;
  }
  return (
    ttsModelDefinitions[model.id].providers.find(
      (provider) => provider.apiProvider !== ApiProvider.UNBOTTLED,
    ) ?? model
  );
}

/**
 * Languages per gateway model. "voice" = the voice reads only its own
 * language (Kokoro, Deepgram Aura-2, Inworld Max and Voxtral voices and the
 * per-locale MAI-Voice speakers).
 */
const TTS_FAMILY_LANGUAGES: Partial<
  Record<string, ReadonlySet<string> | "voice">
> = {
  "elevenlabs/eleven-v4": ELEVEN_LANGUAGES,
  "elevenlabs/eleven-v4-turbo": ELEVEN_LANGUAGES,
  "elevenlabs/eleven-v3": ELEVEN_LANGUAGES,
  "minimax/speech-2.8-hd": MINIMAX_LANGUAGES,
  "microsoft/mai-voice-2.1": "voice",
  "Kokoro-82m": "voice",
  "hexgrad/kokoro-82m": "voice",
  "gpt-4o-mini-tts": OPENAI_LANGUAGES,
  "google/gemini-3.8-flash-lite-tts": GEMINI_LANGUAGES,
  "xai-tts": XAI_LANGUAGES,
  "x-ai/grok-voice-tts-1.0": XAI_LANGUAGES,
  "qwen/qwen3-tts-1.7b": QWEN_LANGUAGES,
  "canopylabs/orpheus-3b-0.1-ft": ENGLISH_ONLY,
  "deepgram/aura-2": "voice",
  "inworld-tts-1.5-max": "voice",
  "voxtral-mini-tts-3-0": "voice",
  "mistralai/voxtral-mini-tts-3-0": "voice",
};

/** Use the actual voice and model, since some voices are monolingual. */
export function supportsTtsLanguage(
  model: TtsModelOption,
  language: string | undefined,
): boolean {
  if (!language) {
    return true;
  }
  const base = baseSpeechLanguage(language);
  const route = languageRoute(model);
  if (
    route.apiProvider === ApiProvider.OPENAI_TTS ||
    route.apiProvider === ApiProvider.EDEN_AI_TTS
  ) {
    if (
      model.id === TtsModelId.POLLY_INES ||
      model.id === TtsModelId.POLLY_CAMILA
    ) {
      return language === model.voiceMeta?.language || language === "pt";
    }
    return OPENAI_LANGUAGES.has(base);
  }
  if (route.apiProvider === ApiProvider.ELEVENLABS) {
    return ELEVEN_LANGUAGES.has(base);
  }
  const familyRule = TTS_FAMILY_LANGUAGES[ttsFamily(route.providerModel)];
  if (familyRule === "voice") {
    const voiceLanguage = model.voiceMeta?.language;
    return (
      voiceLanguage !== undefined && baseSpeechLanguage(voiceLanguage) === base
    );
  }
  if (familyRule !== undefined) {
    return familyRule.has(base);
  }
  switch (model.id) {
    case TtsModelId.INWORLD_MINI_MAITE:
      return base === "pt" && language !== "pt-PT";
    case TtsModelId.INWORLD_MINI_ASHLEY:
    case TtsModelId.INWORLD_MINI_CRAIG:
      return INWORLD_LANGUAGES.has(base);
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

/**
 * One speaker across its per-language variants: "Grant (MAI-Voice, de-DE)"
 * and "Grant (MAI-Voice, en-US)" are the same chosen voice on the same engine.
 */
export function ttsSpeakerKey(voiceId: TtsModelId): string {
  const definition = ttsModelDefinitions[voiceId];
  const speaker = definition.name.replace(/\s*\(.*\)\s*$/, "");
  return `${getTtsEngineId(definition) ?? definition.by}|${speaker}`;
}

const SPEAKER_VARIANTS: ReadonlyMap<string, readonly TtsModelId[]> = (() => {
  const variants = new Map<string, TtsModelId[]>();
  for (const voiceId of Object.values(TtsModelId)) {
    const key = ttsSpeakerKey(voiceId);
    variants.set(key, [...(variants.get(key) ?? []), voiceId]);
  }
  return variants;
})();

/** Every per-language variant of the voice's speaker, the voice itself first. */
export function ttsSpeakerVariants(voiceId: TtsModelId): TtsModelId[] {
  const variants = SPEAKER_VARIANTS.get(ttsSpeakerKey(voiceId)) ?? [];
  return [voiceId, ...variants.filter((id) => id !== voiceId)];
}

/**
 * The chosen voice as it speaks `language`: the speaker's variant tagged with
 * exactly that language, else the voice itself when it speaks it, else
 * another variant of the same speaker that does. `routeFor` returns the
 * servable route of a voice (undefined = not servable here). Never another
 * speaker: undefined means this voice does not speak the language.
 */
export function resolveTtsVoiceForLanguage(
  voiceId: TtsModelId,
  language: string,
  routeFor: (voiceId: TtsModelId) => TtsModelOption | undefined,
): TtsModelOption | undefined {
  const routes = ttsSpeakerVariants(voiceId).flatMap((id) => {
    const route = routeFor(id);
    return route && supportsTtsLanguage(route, language) ? [route] : [];
  });
  return (
    routes.find((route) => route.voiceMeta?.language === language) ??
    routes.find((route) => route.id === voiceId) ??
    routes.find(
      (route) =>
        route.voiceMeta?.language !== undefined &&
        baseSpeechLanguage(route.voiceMeta.language) ===
          baseSpeechLanguage(language),
    ) ??
    routes[0]
  );
}
