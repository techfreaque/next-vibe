import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Queda brusca",
    titleShort: "Queda",
    description:
      "Dispara quando um valor cai muito abaixo da média dos períodos anteriores",
    fields: {
      source: { label: "Origem", description: "Série temporal de entrada" },
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: { label: "Período", description: "Período a avaliar" },
      lookback: {
        label: "Histórico adicional",
        description:
          "Barras anteriores ao início do período, usadas para iniciar o cálculo",
      },
      window: {
        label: "Barras anteriores",
        description:
          "Quantidade de barras anteriores usadas para calcular a média de referência",
      },
      dropPct: {
        label: "Queda",
        description:
          "Dispara abaixo de referência × (1 − queda). 0,5 equivale a uma queda de 50%",
      },
      minBaseline: {
        label: "Referência mínima",
        description:
          "Ignora barras cuja referência fique abaixo desse valor (dados insuficientes)",
      },
      signals: { label: "Sinais", description: "Eventos de sinal gerados" },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Avaliar",
      loadingText: "Avaliando…",
    },
    success: {
      title: "Queda avaliada",
      description: "Sinais retornados",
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
        description: "Não foi possível avaliar a queda",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros da solicitação inválidos",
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
