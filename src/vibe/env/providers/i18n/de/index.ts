import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Mainstream-Modelle",
      body: "Die großen Chatmodelle über einen einzigen Schlüssel.",
    },
    uncensored: {
      title: "Unzensierte Modelle",
      body: "Abliterierte und wirklich unzensierte Modelle. Den Filter bestimmst du.",
    },
    media: {
      title: "Bilder, Video und Stimme",
      body: "Bilder, Videos und Musik erzeugen. Vorlesen und transkribieren.",
    },
    search: {
      title: "Suche und Web",
      body: "Die KI sucht und liest im Web.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Hunderte Mainstream- und Open-Modelle mit einem Schlüssel.",
    VENICE_AI_API_KEY: "Private, unzensierte Chat- und Bildmodelle.",
    NANO_GPT_API_KEY:
      "Unzensierte GLM-, DeepSeek- und abliterierte Modelle. Zahlung mit Krypto.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, trainiert auf Büchern und Dokumenten, die das Mainstream-Internet verbannt hat.",
    OPENUNCENSORED_API_KEY:
      "Zusatzroute für abliterierte Modelle, genutzt, wenn sie am günstigsten ist.",
    COMPUTE_CHEAP_API_KEY:
      "Günstigster Weg zu DeepSeek V4.1 Flash Uncensored. Nur Text.",
    GAB_AI_API_KEY: "Gab AI mit eigenen unzensierten Modellen.",
    FREEDOMGPT_API_KEY: "Die unzensierte Modellauswahl von FreedomGPT.",
    OPENAI_API_KEY: "Bilderzeugung mit gpt-image und DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL und Videomodelle.",
    FAL_AI_API_KEY: "Schnelle Bild- und Videoerzeugung.",
    MODELSLAB_API_KEY: "Musikerzeugung und Text-zu-Video.",
    AIMLAPI_API_KEY:
      "Unzensierte Seedance-Videos, Seedream-Bilder und Frontier-Chatmodelle.",
    ELEVENLABS_API_KEY: "Natürliche Sprachausgabe.",
    DEEPGRAM_API_KEY: "Schnelle, präzise Spracherkennung.",
    EDEN_AI_API_KEY: "Sprachausgabe aus vielen Stimm-Engines.",
    BRAVE_SEARCH_API_KEY: "Websuche für Antworten mit Quellen.",
    KAGI_API_KEY: "Werbefreie Premium-Websuche.",
    MOJEEK_API_KEY: "Unabhängiger Suchindex, SafeSearch aus.",
    YEP_API_KEY: "Unabhängiger Websuchindex von Ahrefs.",
    SCRAPPEY_API_KEY: "Liest Seiten, die einfache Scraper blockieren.",
  },
  getKey: "Schlüssel holen",
  optional: "Optional",
  configured: "Gespeichert",
  check: {
    checking: "Schlüssel wird geprüft",
    valid: "Schlüssel funktioniert",
    invalid: "Schlüssel abgelehnt. Bitte prüfen und erneut versuchen.",
    unknown:
      "Schlüssel konnte nicht geprüft werden. Er wird trotzdem gespeichert.",
  },
};
