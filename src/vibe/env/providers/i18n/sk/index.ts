import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Populárne modely",
      body: "Veľké chatovacie modely cez jeden kľúč.",
    },
    uncensored: {
      title: "Modely bez cenzúry",
      body: "Abliterované a naozaj necenzurované modely. Filter si vyberáte vy.",
    },
    media: {
      title: "Obrázky, video a hlas",
      body: "Tvorte obrázky, videá a hudbu. Čítajte nahlas a prepisujte.",
    },
    search: {
      title: "Vyhľadávanie a web",
      body: "Nech AI hľadá a číta web za vás.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Stovky populárnych a otvorených modelov cez jeden kľúč.",
    VENICE_AI_API_KEY: "Súkromné chatovacie a obrázkové modely bez cenzúry.",
    NANO_GPT_API_KEY:
      "GLM, DeepSeek a abliterované modely bez cenzúry. Platba kryptom.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, trénovaný na knihách a dokumentoch zakázaných v mainstreamovom internete.",
    OPENUNCENSORED_API_KEY:
      "Ďalšia cesta k abliterovaným modelom, keď je najlacnejšia.",
    COMPUTE_CHEAP_API_KEY:
      "Najlacnejšia cesta k DeepSeek V4.1 Flash Uncensored. Iba text.",
    GAB_AI_API_KEY: "Gab AI a jeho vlastné modely bez cenzúry.",
    FREEDOMGPT_API_KEY: "Necenzurované modely od FreedomGPT.",
    OPENAI_API_KEY: "Generovanie obrázkov cez gpt-image a DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL a video modely.",
    FAL_AI_API_KEY: "Rýchle generovanie obrázkov a videa.",
    MODELSLAB_API_KEY: "Generovanie hudby a videa z textu.",
    AIMLAPI_API_KEY:
      "Necenzurované videá Seedance, obrázky Seedream a špičkové chatovacie modely.",
    ELEVENLABS_API_KEY: "Prirodzené hlasy na čítanie textu.",
    DEEPGRAM_API_KEY: "Rýchly a presný prepis reči na text.",
    EDEN_AI_API_KEY: "Čítanie textu mnohými hlasovými enginmi.",
    BRAVE_SEARCH_API_KEY: "Vyhľadávanie na webe s odpoveďami a zdrojmi.",
    KAGI_API_KEY: "Prémiové vyhľadávanie bez reklám.",
    MOJEEK_API_KEY: "Nezávislý vyhľadávací index, filter obsahu vypnutý.",
    YEP_API_KEY: "Nezávislý webový index od Ahrefs.",
    SCRAPPEY_API_KEY: "Číta stránky, ktoré blokujú jednoduché scrapery.",
  },
  getKey: "Získať kľúč",
  optional: "Voliteľné",
  configured: "Uložené",
  check: {
    checking: "Overujem kľúč",
    valid: "Kľúč funguje",
    invalid: "Kľúč bol odmietnutý. Skontrolujte ho a skúste znova.",
    unknown: "Kľúč sa nepodarilo overiť. Uloží sa aj tak.",
  },
};
