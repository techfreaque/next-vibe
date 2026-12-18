import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Modèles grand public",
      body: "Les grands modèles de chat avec une seule clé.",
    },
    uncensored: {
      title: "Modèles non censurés",
      body: "Modèles ablitérés et vraiment non censurés. Vous choisissez le filtre.",
    },
    media: {
      title: "Images, vidéo et voix",
      body: "Générez images, vidéos et musique. Lecture vocale et transcription.",
    },
    search: {
      title: "Recherche et web",
      body: "L'IA cherche et lit le web pour vous.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Des centaines de modèles grand public et ouverts avec une clé.",
    VENICE_AI_API_KEY: "Modèles de chat et d'image privés et non censurés.",
    NANO_GPT_API_KEY:
      "GLM, DeepSeek et modèles ablitérés non censurés. Paiement en crypto.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, entraîné sur des livres et documents bannis de l'internet grand public.",
    OPENUNCENSORED_API_KEY:
      "Route en plus pour les modèles ablitérés, utilisée quand elle coûte le moins.",
    COMPUTE_CHEAP_API_KEY:
      "L’accès le moins cher à DeepSeek V4.1 Flash Uncensored. Texte uniquement.",
    GAB_AI_API_KEY: "Gab AI et ses propres modèles non censurés.",
    FREEDOMGPT_API_KEY: "La gamme de modèles non censurés de FreedomGPT.",
    OPENAI_API_KEY: "Génération d'images avec gpt-image et DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL et modèles vidéo.",
    FAL_AI_API_KEY: "Génération rapide d'images et de vidéos.",
    MODELSLAB_API_KEY: "Génération de musique et texte en vidéo.",
    AIMLAPI_API_KEY:
      "Vidéos Seedance et images Seedream sans censure, plus les grands modèles de chat.",
    ELEVENLABS_API_KEY: "Voix naturelles pour lire le texte.",
    DEEPGRAM_API_KEY: "Transcription vocale rapide et précise.",
    EDEN_AI_API_KEY: "Lecture vocale avec de nombreux moteurs de voix.",
    BRAVE_SEARCH_API_KEY: "Recherche web avec réponses sourcées.",
    KAGI_API_KEY: "Recherche web premium sans publicité.",
    MOJEEK_API_KEY: "Index de recherche indépendant, sans filtre de contenu.",
    YEP_API_KEY: "Index web indépendant par Ahrefs.",
    SCRAPPEY_API_KEY: "Lit les pages qui bloquent les scrapers simples.",
  },
  getKey: "Obtenir une clé",
  optional: "Facultatif",
  configured: "Enregistrée",
  check: {
    checking: "Vérification de la clé",
    valid: "La clé fonctionne",
    invalid: "Clé refusée. Vérifiez-la et réessayez.",
    unknown: "Impossible de vérifier la clé. Elle est enregistrée quand même.",
  },
};
