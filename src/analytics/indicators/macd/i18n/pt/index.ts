import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "MACD",
    titleShort: "MACD",
    description:
      "Indicador de tendência e de força do movimento baseado na convergência e divergência de médias móveis",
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
      fastPeriod: {
        label: "Período rápido",
        description: "Período da média móvel exponencial rápida (EMA, 1–100)",
      },
      slowPeriod: {
        label: "Período lento",
        description: "Período da média móvel exponencial lenta (EMA, 1–200)",
      },
      signalPeriod: {
        label: "Período do sinal",
        description: "Período da EMA da linha de sinal (1–50)",
      },
      macd: {
        label: "MACD",
        description: "Linha MACD (EMA rápida − EMA lenta)",
      },
      signal: {
        label: "Sinal",
        description: "Linha de sinal (EMA da linha MACD)",
      },
      histogram: {
        label: "Histograma",
        description: "Histograma (MACD − sinal)",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "MACD calculado",
      description: "Séries do MACD, do sinal e do histograma",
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
        description: "Não foi possível calcular o MACD",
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
