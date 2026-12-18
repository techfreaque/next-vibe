import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Modelli mainstream",
      body: "I grandi modelli di chat con una sola chiave.",
    },
    uncensored: {
      title: "Modelli senza censura",
      body: "Modelli abliterati e davvero senza censura. Il filtro lo scegli tu.",
    },
    media: {
      title: "Immagini, video e voce",
      body: "Genera immagini, video e musica. Lettura vocale e trascrizione.",
    },
    search: {
      title: "Ricerca e web",
      body: "L'IA cerca e legge il web per te.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Centinaia di modelli mainstream e aperti con una chiave.",
    VENICE_AI_API_KEY: "Modelli di chat e immagini privati e senza censura.",
    NANO_GPT_API_KEY:
      "GLM, DeepSeek e modelli abliterati senza censura. Paghi in crypto.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, addestrato su libri e documenti banditi dall'internet mainstream.",
    OPENUNCENSORED_API_KEY:
      "Percorso extra per i modelli abliterati, usato quando costa meno.",
    COMPUTE_CHEAP_API_KEY:
      "Il percorso più economico per DeepSeek V4.1 Flash Uncensored. Solo testo.",
    GAB_AI_API_KEY: "Gab AI e i suoi modelli senza censura.",
    FREEDOMGPT_API_KEY: "La gamma di modelli senza censura di FreedomGPT.",
    OPENAI_API_KEY: "Generazione di immagini con gpt-image e DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL e modelli video.",
    FAL_AI_API_KEY: "Generazione rapida di immagini e video.",
    MODELSLAB_API_KEY: "Generazione di musica e video da testo.",
    AIMLAPI_API_KEY:
      "Video Seedance e immagini Seedream senza censure, più i modelli chat di punta.",
    ELEVENLABS_API_KEY: "Voci naturali per leggere il testo.",
    DEEPGRAM_API_KEY: "Trascrizione vocale veloce e precisa.",
    EDEN_AI_API_KEY: "Lettura vocale con tanti motori di voce.",
    BRAVE_SEARCH_API_KEY: "Ricerca web con risposte e fonti.",
    KAGI_API_KEY: "Ricerca web premium senza pubblicità.",
    MOJEEK_API_KEY:
      "Indice di ricerca indipendente, senza filtro dei contenuti.",
    YEP_API_KEY: "Indice web indipendente di Ahrefs.",
    SCRAPPEY_API_KEY: "Legge le pagine che bloccano gli scraper semplici.",
  },
  getKey: "Ottieni una chiave",
  optional: "Facoltativo",
  configured: "Salvata",
  check: {
    checking: "Verifica della chiave",
    valid: "La chiave funziona",
    invalid: "Chiave rifiutata. Controllala e riprova.",
    unknown: "Impossibile verificare la chiave. Viene salvata comunque.",
  },
};
