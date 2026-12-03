import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Cruzamento",
    titleShort: "Cruzamento",
    description: "Dispara quando a série A cruza acima da série B",
    fields: {
      seriesA: {
        label: "Série A",
        description: "Primeira série temporal de entrada",
      },
      seriesB: {
        label: "Série B",
        description: "Segunda série temporal de entrada",
      },
      resolution: { label: "Resolução", description: "Período de cálculo" },
      range: {
        label: "Intervalo",
        description: "Intervalo de tempo a avaliar",
      },
      lookback: {
        label: "Retrospecto",
        description:
          "Barras extras antes do início do intervalo para aquecimento",
      },
      signals: { label: "Sinais", description: "Eventos de sinal de saída" },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Avaliar",
      loadingText: "Avaliando…",
    },
    success: {
      title: "Cruzamento avaliado",
      description: "Eventos de sinal retornados",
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
        description: "Falha ao avaliar o cruzamento",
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
