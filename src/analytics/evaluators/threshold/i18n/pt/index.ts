import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    op: {
      gt: ">",
      lt: "<",
      gte: ">=",
      lte: "<=",
      eq: "==",
    },
  },
  post: {
    title: "Limite",
    titleShort: "Limite",
    description:
      "Dispara quando um valor da série atende à condição de comparação com uma constante",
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
      op: {
        label: "Operador",
        description: "Operador de comparação (>, <, >=, <=, ==)",
      },
      value: {
        label: "Limite",
        description: "Valor constante usado na comparação",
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
      title: "Limite avaliado",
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
        description: "Não foi possível avaliar o limite",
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
