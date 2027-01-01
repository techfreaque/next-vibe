import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Todas as assinaturas",
  },
  get: {
    title: "Resumo da assinatura",
    titleShort: "Painel",
    description: "Assinaturas ativas, a terminar e em teste",
    period: "Período",
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Entre para ver sua assinatura",
      },
      validation: {
        title: "Dados inválidos",
        description: "Parâmetros inválidos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver estes dados",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os dados da assinatura",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito nos dados" },
      network: {
        title: "Erro de conexão",
        description: "Confira sua conexão com a internet",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma assinatura encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Dados carregados",
      description: "Os dados da assinatura estão disponíveis",
    },
    response: {
      activeCount: "Assinaturas ativas agora",
      cancelingCount: "Assinaturas que terminam em breve",
      trialCount: "Assinaturas em teste",
      totalCount: "Total",
    },
  },
  widget: {
    renewalDiagnostics: "Renovações e falhas no pagamento",
    mySubscription: "Minha assinatura",
    manage: "Gerenciar",
  },
  figures: {
    title: "Números das assinaturas",
    description:
      "Assinaturas ativas, com cancelamento agendado e em teste, em números para os painéis.",
    only: "Só estes números",
    byStatus: "Assinaturas por status",
    byInterval: "Assinaturas em andamento por período de cobrança",
    interval: "Período de cobrança",
    status: "Status",
    count: "Assinaturas",
    canceledWithReason: "Cancelamentos com motivo",
    cancelReasons: "Por que os planos foram cancelados",
    cancelAnswers: "Respostas de quem cancelou",
    reason: "Motivo",
    plans: "Planos",
    followUps: "Outras respostas",
    words: "Com suas palavras",
    canceledAt: "Cancelado em",
    plan: "Plano",
    cancellations: "Cancelamentos",
    cancelCostly: "Modelos considerados caros demais",
    paidPerAnswer: "Pago por resposta",
    model: "Modelo",
  },
};
