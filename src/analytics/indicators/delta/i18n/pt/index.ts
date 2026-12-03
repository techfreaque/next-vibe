import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Delta",
    titleShort: "Delta",
    description:
      "Diferença entre valores consecutivos para medir quanto o valor mudou",
    fields: {
      source: { label: "Fonte", description: "Série temporal de entrada" },
      resolution: { label: "Resolução", description: "Intervalo de cálculo" },
      range: { label: "Período", description: "Período do cálculo" },
      lookback: {
        label: "Intervalos anteriores",
        description:
          "Intervalos extras antes do início do período para iniciar o cálculo",
      },
      result: { label: "Delta", description: "Série temporal resultante" },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Delta calculado",
      description: "Série temporal de deltas disponível",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de acesso de administrador",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível calcular o delta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Dados inválidos",
        description: "Os parâmetros da solicitação são inválidos",
      },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      conflict: { title: "Conflito", description: "Conflito" },
      network: {
        title: "Erro de rede",
        description: "A solicitação falhou por um erro de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve as alterações primeiro",
      },
    },
  },
};
