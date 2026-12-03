import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "EMA",
    titleShort: "EMA",
    description: "Média móvel exponencial que dá mais peso aos preços recentes",
    fields: {
      source: { label: "Origem", description: "Série temporal de entrada" },
      resolution: { label: "Resolução", description: "Período de cálculo" },
      range: {
        label: "Intervalo",
        description: "Intervalo de tempo a calcular",
      },
      lookback: {
        label: "Retrospecto",
        description:
          "Barras extras antes do início do intervalo para aquecimento",
      },
      period: {
        label: "Período",
        description: "Número de períodos (de 1 a 500)",
      },
      result: { label: "EMA", description: "Série temporal de saída" },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "EMA calculada",
      description: "Série EMA retornada",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao calcular a EMA",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros de solicitação inválidos",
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
