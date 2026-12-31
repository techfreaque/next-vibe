import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Popularne modele",
      body: "Największe modele czatu pod jednym kluczem.",
    },
    uncensored: {
      title: "Modele bez cenzury",
      body: "Modele abliterowane i naprawdę bez cenzury. Ty wyznaczasz granice.",
    },
    media: {
      title: "Obrazy, wideo i głos",
      body: "Twórz obrazy, wideo i muzykę. Czytaj na głos i transkrybuj.",
    },
    search: {
      title: "Wyszukiwanie i sieć",
      body: "AI sama szuka i czyta strony.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Setki popularnych i otwartych modeli pod jednym kluczem.",
    VENICE_AI_API_KEY: "Prywatne modele czatu i obrazów bez cenzury.",
    NANO_GPT_API_KEY:
      "GLM, DeepSeek i modele abliterowane bez cenzury. Płatność kryptowalutą.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie.",
    OPENUNCENSORED_API_KEY:
      "Dodatkowa trasa do modeli abliterowanych, gdy jest najtańsza.",
    COMPUTE_CHEAP_API_KEY:
      "Najtańsza droga do DeepSeek V4.1 Flash Uncensored. Tylko tekst.",
    GAB_AI_API_KEY: "Gab AI i jego własne modele bez cenzury.",
    FREEDOMGPT_API_KEY: "Modele bez cenzury od FreedomGPT.",
    OPENAI_API_KEY: "Generowanie obrazów z gpt-image i DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL i modele wideo.",
    FAL_AI_API_KEY: "Szybkie generowanie obrazów i wideo.",
    MODELSLAB_API_KEY: "Generowanie muzyki i wideo z tekstu.",
    AIMLAPI_API_KEY:
      "Wideo Seedance i obrazy Seedream bez cenzury oraz czołowe modele czatu.",
    ELEVENLABS_API_KEY: "Naturalne głosy do czytania tekstu.",
    DEEPGRAM_API_KEY: "Szybka i dokładna zamiana mowy na tekst.",
    EDEN_AI_API_KEY: "Czytanie tekstu wieloma silnikami głosu.",
    BRAVE_SEARCH_API_KEY: "Wyszukiwanie w sieci z podaniem źródeł.",
    KAGI_API_KEY: "Wyszukiwarka premium bez reklam.",
    MOJEEK_API_KEY: "Niezależny indeks, filtr treści wyłączony.",
    YEP_API_KEY: "Niezależny indeks wyszukiwania od Ahrefs.",
    SCRAPPEY_API_KEY: "Czyta strony, które blokują proste scrapery.",
  },
  getKey: "Zdobądź klucz",
  optional: "Opcjonalnie",
  configured: "Zapisano",
  check: {
    checking: "Sprawdzam klucz",
    valid: "Klucz działa",
    invalid: "Klucz odrzucony. Sprawdź go i spróbuj ponownie.",
    unknown: "Nie udało się sprawdzić klucza. I tak zostanie zapisany.",
  },
};
