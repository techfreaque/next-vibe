/**
 * Voice preview clips: one short sentence per voice and language, generated
 * once by `generate.ts` and committed to the repo as static files under
 * `public/voice-samples/` (listed in `manifest.ts`). Client-safe, no
 * dependencies.
 */

/** URL path the static clips are served from (`public/voice-samples`). */
export const VOICE_SAMPLE_PUBLIC_PATH = "/voice-samples" as const;

/** Repo folder holding the committed clips, relative to the repo root. */
export const VOICE_SAMPLE_PUBLIC_DIR = "public/voice-samples" as const;

/** Every clip is stored as MP3 (WAV-only engines are re-encoded). */
export const VOICE_SAMPLE_EXTENSION = "mp3" as const;
export const VOICE_SAMPLE_MIME_TYPE = "audio/mpeg" as const;

/** The sentence each voice reads, per base language. */
export const VOICE_SAMPLE_TEXTS = {
  en: "Hi, this is what my voice sounds like on unbottled.ai.",
  de: "Hallo, so klingt meine Stimme auf unbottled.ai.",
  pl: "Cześć, tak brzmi mój głos na unbottled.ai.",
  es: "Hola, así suena mi voz en unbottled.ai.",
  fr: "Bonjour, voici à quoi ressemble ma voix sur unbottled.ai.",
  it: "Ciao, ecco come suona la mia voce su unbottled.ai.",
  sk: "Ahoj, takto znie môj hlas na unbottled.ai.",
  hi: "नमस्ते, unbottled.ai पर मेरी आवाज़ ऐसी सुनाई देती है।",
  id: "Hai, beginilah suaraku terdengar di unbottled.ai.",
  pt: "Olá, é assim que a minha voz soa no unbottled.ai.",
} as const;

export type VoiceSampleLanguage = keyof typeof VOICE_SAMPLE_TEXTS;

export const VOICE_SAMPLE_LANGUAGES: readonly VoiceSampleLanguage[] = [
  "en",
  "de",
  "pl",
  "es",
  "fr",
  "it",
  "sk",
  "hi",
  "id",
  "pt",
];

export function isVoiceSampleLanguage(
  value: string,
): value is VoiceSampleLanguage {
  return Object.hasOwn(VOICE_SAMPLE_TEXTS, value);
}

/** A sentence edit invalidates cached previews even when the audio is reused. */
export function voiceSampleTextVersion(language: VoiceSampleLanguage): string {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(VOICE_SAMPLE_TEXTS[language])) {
    hash = Math.imul(hash ^ byte, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export type VoiceSampleManifest = Readonly<
  Partial<
    Record<string, Readonly<Partial<Record<VoiceSampleLanguage, string>>>>
  >
>;
