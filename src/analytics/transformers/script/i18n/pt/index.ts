import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Script",
    titleShort: "Script",
    description:
      "Aplica uma função personalizada em ambiente isolado a uma série temporal",
    fields: {
      source: { label: "Origem", description: "Série temporal de entrada" },
      fn: {
        label: "Função",
        description:
          "Corpo da função que recebe points: TimeSeries e deve retornar {timestamp, value}[]",
      },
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
      result: { label: "Resultado", description: "Série temporal de saída" },
      meta: { label: "Meta", description: "Metadados de execução do nó" },
    },
    success: {
      title: "Script executado",
      description: "Série de resultado do script retornada",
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
        description: "Falha ao executar o script",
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
