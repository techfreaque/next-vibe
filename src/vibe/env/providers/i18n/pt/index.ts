import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  groups: {
    chat: {
      title: "Modelos populares",
      body: "Acesse os principais modelos de chat com uma só chave.",
    },
    uncensored: {
      title: "Modelos sem censura",
      body: "Modelos com abliteração e modelos de fato sem censura. Você escolhe o nível de filtragem.",
    },
    media: {
      title: "Imagens, vídeo e voz",
      body: "Gere imagens, vídeos e músicas. Use voz e transcreva áudio.",
    },
    search: {
      title: "Busca na web",
      body: "Deixe a IA buscar e ler páginas na web.",
    },
  },
  keys: {
    OPENROUTER_API_KEY:
      "Uma só chave para acessar centenas de modelos populares e abertos.",
    VENICE_AI_API_KEY:
      "Modelos de chat e imagem com privacidade e sem censura.",
    NANO_GPT_API_KEY:
      "GLM e DeepSeek sem censura, além de modelos com abliteração. Pague com criptomoedas.",
    UNCENSORED_AI_API_KEY:
      "UncensoredLM foi treinado com livros e documentos banidos da internet convencional.",
    OPENUNCENSORED_API_KEY:
      "Rota adicional para modelos com abliteração, usada quando for a opção mais barata.",
    COMPUTE_CHEAP_API_KEY:
      "A rota mais barata para o DeepSeek V4.1 Flash Uncensored. Só texto.",
    GAB_AI_API_KEY: "Gab AI e seus próprios modelos sem censura.",
    FREEDOMGPT_API_KEY: "Modelos sem censura da FreedomGPT.",
    OPENAI_API_KEY: "Gere imagens com gpt-image e DALL-E.",
    REPLICATE_API_TOKEN: "Flux Pro, SDXL e modelos de geração de vídeo.",
    FAL_AI_API_KEY: "Gere imagens e vídeos rapidamente.",
    MODELSLAB_API_KEY: "Gere músicas e transforme texto em vídeo.",
    AIMLAPI_API_KEY:
      "Vídeo Seedance e imagens Seedream sem censura, mais os modelos de chat de ponta.",
    ELEVENLABS_API_KEY: "Transforme texto em fala com vozes naturais.",
    DEEPGRAM_API_KEY: "Transcreva áudio com rapidez e precisão.",
    EDEN_AI_API_KEY:
      "Transforme texto em fala com diferentes mecanismos de voz.",
    BRAVE_SEARCH_API_KEY: "Busque na web para obter respostas com fontes.",
    KAGI_API_KEY: "Busca paga na web, sem anúncios.",
    MOJEEK_API_KEY: "Índice de busca independente com busca segura desativada.",
    YEP_API_KEY: "Índice de busca independente da Ahrefs.",
    SCRAPPEY_API_KEY:
      "Lê páginas que bloqueiam coletores de dados mais simples.",
  },
  getKey: "Obter uma chave",
  optional: "Opcional",
  configured: "Salva",
  check: {
    checking: "Verificando a chave",
    valid: "Chave válida",
    invalid: "Chave rejeitada. Confira e tente de novo.",
    unknown: "A chave foi salva, mas não deu para verificá-la.",
  },
};
