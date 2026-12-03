import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    group: {
      uncensoredAi: "Uncensored.ai (Uncensored LM)",
      zai: "Z.AI (GLM)",
      moonshot: "Moonshot (Kimi)",
      deepseek: "DeepSeek",
      venice: "Venice",
      xai: "xAI (Grok)",
      anthropic: "Anthropic (Claude)",
      openai: "OpenAI (GPT)",
      google: "Google (Gemini)",
      otherChat: "Outros modelos de chat",
      image: "Geração de imagens",
      video: "Geração de vídeos",
      music: "Geração de música",
      voice: "Voz (TTS + STT)",
      tools: "Ferramentas (busca, consulta e memória)",
      unattributed: "Sem atribuição",
    },
  },
  post: {
    titleShort: "Gastos por modelo",
    title: "Créditos gastos por família de modelos",
    description:
      "Créditos gastos em cada intervalo para um grupo. Grupos disponíveis: modelos de chat por fornecedor (Uncensored LM, GLM, Kimi, DeepSeek, Venice, Grok, Claude, GPT, Gemini e outros), imagem, vídeo, música, voz e ferramentas. A soma dos grupos cobre todos os gastos em créditos.",
    fields: {
      resolution: { label: "Resolução", description: "Intervalo de cálculo" },
      range: {
        label: "Período de análise",
        description: "Intervalo de tempo da consulta",
      },
      lookback: {
        label: "Barras anteriores",
        description: "Barras adicionais antes do início do intervalo",
      },
      group: {
        label: "Grupo",
        description:
          "Família de modelos de chat por fornecedor ou grupo de mídia ou ferramentas a contabilizar",
      },
      result: {
        label: "Créditos gastos",
        description: "Série temporal de saída",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Série calculada",
      description: "Série temporal disponível",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso restrito a administradores",
      },
      server: { title: "Erro no servidor", description: "Falha na consulta" },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros inválidos na solicitação",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
      network: {
        title: "Erro de rede",
        description: "Falha na solicitação de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
