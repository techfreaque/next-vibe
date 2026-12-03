import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    messageType: {
      all: "Todos os tipos",
      system: "Sistema",
      transactional: "Transacional",
      notification: "Notificação",
      marketing: "Marketing",
      leadCampaign: "Campanha de leads",
      userCommunication: "Mensagem de usuário",
    },
  },
  post: {
    title: "Mensagens enviadas",
    titleShort: "Envios",
    description: "Mensagens enviadas por intervalo de tempo",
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
      messageType: {
        label: "Tipo de mensagem",
        description:
          "Conte todas as mensagens enviadas ou apenas as de um tipo",
      },
      result: {
        label: "Mensagens enviadas",
        description: "Série temporal de saída",
      },
      meta: { label: "Metadados", description: "Metadados da execução do nó" },
    },
    success: {
      title: "Total de mensagens enviadas calculado",
      description: "Série de mensagens enviadas retornada",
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
