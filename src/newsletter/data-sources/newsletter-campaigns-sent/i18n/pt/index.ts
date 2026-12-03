import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Campanhas de newsletter enviadas",
    titleShort: "Campanhas enviadas",
    description: "Número de campanhas de newsletter enviadas em cada intervalo",
    fields: {
      resolution: { label: "Resolução", description: "Intervalo de cálculo" },
      range: { label: "Período", description: "Período da consulta" },
      lookback: {
        label: "Intervalos anteriores",
        description: "Intervalos extras antes do início do período",
      },
      result: {
        label: "Campanhas de newsletter enviadas",
        description: "Série temporal resultante",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Total de campanhas de newsletter enviadas calculado",
      description:
        "Série temporal de campanhas de newsletter enviadas disponível",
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
      server: { title: "Erro no servidor", description: "A consulta falhou" },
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
