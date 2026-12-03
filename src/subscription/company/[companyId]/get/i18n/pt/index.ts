import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Assinatura",
    company: "Empresa",
    get: "Consultar",
  },
  view: {
    empty: "Titular sem assinatura",
    emptyHelp: "Sua conta não tem uma assinatura.",
    status: "Status",
    interval: "Frequência de cobrança",
    periodStart: "Início do período atual",
    periodEnd: "Fim do período atual",
    unavailable: "Sem registro",
    provider: "Provedor de pagamento",
    cancellation: "Cancelamento",
    endOfPeriod: "No fim do período",
    scheduled: "Cancelamento agendado",
    canceled: "Data do cancelamento",
    ended: "Data do encerramento",
    open: "Ver detalhes da assinatura",
    list: "Voltar às assinaturas",
  },
  get: {
    title: "Assinatura do titular",
    titleShort: "Assinatura do titular",
    description: "Consulte a assinatura do titular da empresa.",
    companyId: {
      label: "ID da empresa",
      description: "Empresa cuja assinatura você quer consultar",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da empresa inválido",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre para ver as assinaturas da empresa",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso à assinatura desta empresa",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Nenhuma assinatura encontrada",
        description: "Esta empresa não tem assinatura",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Assinatura carregada",
      description: "Assinatura da empresa consultada",
    },
  },
};
