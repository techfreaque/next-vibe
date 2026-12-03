import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Mesclar",
    titleShort: "Mesclar",
    description:
      "Soma duas séries temporais alinhadas por carimbo de data/hora",
    fields: {
      a: {
        label: "Série A",
        description: "Primeira série temporal de entrada",
      },
      b: { label: "Série B", description: "Segunda série temporal de entrada" },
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
      result: {
        label: "Mesclada",
        description: "Série temporal de saída (A + B)",
      },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "Mesclagem calculada",
      description: "Série mesclada retornada",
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
        description: "Falha ao calcular a mesclagem",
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
