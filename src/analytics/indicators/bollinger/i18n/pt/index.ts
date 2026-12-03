import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Bandas de Bollinger",
    titleShort: "Bollinger",
    description:
      "Bandas de Bollinger com linha central (SMA) e bandas superior e inferior calculadas pelo desvio padrão",
    fields: {
      source: { label: "Fonte", description: "Série temporal de entrada" },
      resolution: { label: "Resolução", description: "Intervalo de cálculo" },
      range: {
        label: "Período de análise",
        description: "Intervalo de tempo para o cálculo",
      },
      lookback: {
        label: "Barras anteriores",
        description:
          "Barras adicionais antes do início do intervalo para inicializar o cálculo",
      },
      period: {
        label: "Período",
        description: "Número de períodos (2–200)",
      },
      stdDev: {
        label: "Multiplicador do desvio padrão",
        description: "Multiplicador do desvio padrão (0,1–5)",
      },
      upper: {
        label: "Banda superior",
        description: "Série temporal da banda superior de Bollinger",
      },
      middle: {
        label: "Linha central",
        description: "Série temporal da linha central (SMA)",
      },
      lower: {
        label: "Banda inferior",
        description: "Série temporal da banda inferior de Bollinger",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Bandas de Bollinger calculadas",
      description:
        "Séries da banda superior, da linha central e da banda inferior",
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
      server: {
        title: "Erro no servidor",
        description: "Não foi possível calcular as bandas de Bollinger",
      },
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
