import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  enums: {
    outcome: {
      started: "Iniciadas",
      paid: "Pagas",
      abandoned: "Abandonadas ou recusadas",
    },
  },
  post: {
    title: "Sessões de pagamento",
    titleShort: "Sessões de pagamento",
    description:
      "Sessões de pagamento de pacotes e novas assinaturas abertas em cada intervalo, por resultado. Uma sessão entra como abandonada se expirar após 24 h ou se a cobrança for recusada. Renovações e contas de administrador ficam de fora.",
    fields: {
      resolution: {
        label: "Resolução",
        description: "Intervalo usado no cálculo",
      },
      range: {
        label: "Período",
        description: "Período da consulta",
      },
      lookback: {
        label: "Histórico adicional",
        description: "Barras adicionais antes do início do período",
      },
      result: {
        label: "Sessões de pagamento",
        description: "Série temporal de saída",
      },
      meta: {
        label: "Metadados",
        description: "Metadados da execução do nó",
      },
      outcome: {
        label: "Resultado",
        description:
          "Sessões iniciadas (todas), pagas ou abandonadas/recusadas",
      },
    },
    success: {
      title: "Sessões de pagamento contabilizadas",
      description: "Série de sessões de pagamento retornada",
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
        description: "Falha na consulta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      validation: {
        title: "Falha na validação",
        description: "Parâmetros da solicitação inválidos",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito",
      },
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
