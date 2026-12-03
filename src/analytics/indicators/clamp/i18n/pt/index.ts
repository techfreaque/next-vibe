import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Limitar intervalo",
    titleShort: "Limitar",
    description:
      "Limita valores ao intervalo [min, max] para conter valores extremos",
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
      min: {
        label: "Mín",
        description: "Valor mínimo (limite inferior)",
      },
      max: {
        label: "Máx",
        description: "Valor máximo (limite superior)",
      },
      result: { label: "Limitada", description: "Série temporal de saída" },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "Limitação calculada",
      description: "Série limitada retornada",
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
        description: "Falha ao calcular a limitação",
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
