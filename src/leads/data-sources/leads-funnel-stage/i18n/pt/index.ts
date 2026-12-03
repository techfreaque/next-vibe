import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    stage: {
      leads: "Todos os leads",
      humans: "Leads humanos",
      firstChats: "Iniciaram uma conversa",
      signups: "Criaram conta",
      emailConfirmed: "Confirmaram o e-mail",
      payers: "Pagaram",
    },
  },
  post: {
    title: "Etapa do funil de leads",
    titleShort: "Etapa do funil",
    description:
      "Mostra quantos leads foram criados em cada intervalo e quantos chegaram a uma etapa do funil. A partir da segunda etapa, os bots ficam de fora.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: { label: "Período", description: "Período da consulta" },
      lookback: {
        label: "Histórico adicional",
        description: "Barras adicionais antes do início do período",
      },
      stage: {
        label: "Etapa",
        description: "Etapa do funil a contabilizar",
      },
      result: {
        label: "Contagem por etapa",
        description: "Série temporal de saída",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Dados da etapa do funil de leads",
      description: "Série da etapa do funil retornada",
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
      server: { title: "Erro no servidor", description: "Falha na consulta" },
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
