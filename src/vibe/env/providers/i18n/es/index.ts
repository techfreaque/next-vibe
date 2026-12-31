import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Modelos populares",
      body: "Los grandes modelos de chat con una sola clave.",
    },
    uncensored: {
      title: "Modelos sin censura",
      body: "Modelos abliterados y realmente sin censura. Tú pones los límites.",
    },
    media: {
      title: "Imagen, vídeo y voz",
      body: "Genera imágenes, vídeo y música. Lee en voz alta y transcribe.",
    },
    search: {
      title: "Búsqueda y web",
      body: "Deja que la IA busque y lea la web.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Cientos de modelos populares y abiertos con una clave.",
    VENICE_AI_API_KEY: "Modelos privados de chat e imagen sin censura.",
    NANO_GPT_API_KEY:
      "GLM, DeepSeek y modelos abliterados sin censura. Pago con cripto.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM, entrenado con libros y documentos vetados en el internet convencional.",
    OPENUNCENSORED_API_KEY:
      "Ruta extra para modelos abliterados, usada cuando es la más barata.",
    COMPUTE_CHEAP_API_KEY:
      "La vía más barata para DeepSeek V4.1 Flash Uncensored. Solo texto.",
    GAB_AI_API_KEY: "Gab AI y sus propios modelos sin censura.",
    FREEDOMGPT_API_KEY: "La gama de modelos sin censura de FreedomGPT.",
    OPENAI_API_KEY: "Generación de imágenes con gpt-image y DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL y modelos de vídeo.",
    FAL_AI_API_KEY: "Generación rápida de imagen y vídeo.",
    MODELSLAB_API_KEY: "Generación de música y vídeo a partir de texto.",
    AIMLAPI_API_KEY:
      "Vídeo Seedance y fotos Seedream sin censura, más modelos de chat punteros.",
    ELEVENLABS_API_KEY: "Voces naturales para leer texto.",
    DEEPGRAM_API_KEY: "Voz a texto rápida y precisa.",
    EDEN_AI_API_KEY: "Lectura de texto con muchos motores de voz.",
    BRAVE_SEARCH_API_KEY: "Búsqueda web con respuestas y fuentes.",
    KAGI_API_KEY: "Búsqueda web premium sin anuncios.",
    MOJEEK_API_KEY:
      "Índice de búsqueda independiente, sin filtro de contenido.",
    YEP_API_KEY: "Índice web independiente de Ahrefs.",
    SCRAPPEY_API_KEY: "Lee páginas que bloquean los scrapers simples.",
  },
  getKey: "Conseguir clave",
  optional: "Opcional",
  configured: "Guardada",
  check: {
    checking: "Comprobando la clave",
    valid: "La clave funciona",
    invalid: "Clave rechazada. Revísala y vuelve a intentarlo.",
    unknown: "No se pudo comprobar la clave. Se guarda igualmente.",
  },
};
