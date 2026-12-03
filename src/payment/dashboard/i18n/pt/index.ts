import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    dashboard: "Painel",
  },
  get: {
    title: "Painel de pagamentos",
    titleShort: "Painel",
    description:
      "Acompanhe faturas, contas a pagar e movimentações de pagamento.",
    form: {
      title: "Painel",
      description: "Resumo dos pagamentos da sua empresa",
    },
    response: {
      invoiceNumber: "Número da fatura",
      customerName: "Cliente",
      amountDue: "Saldo a pagar",
      estimates: "Orçamentos",
      byCurrency: "Totais por moeda",
      openInvoices: "Faturas em aberto",
      overdueInvoices: "Em atraso",
      unpaidBills: "Contas não pagas",
      draftInvoices: "Rascunhos de faturas",
      currency: "Moeda",
      recentInvoices: "Faturas recentes",
      openCount: "Quantidade em aberto",
      openTotal: "Total em aberto",
      overdueCount: "Quantidade em atraso",
      overdueTotal: "Total em atraso",
      unpaidCount: "Quantidade sem pagamento",
      unpaidTotal: "Total sem pagamento",
      draftCount: "Quantidade de rascunhos",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros da solicitação são inválidos.",
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre para continuar.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa fazer parte desta empresa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "Os dados do painel foram carregados.",
    },
  },
  companyId: {
    label: "Empresa",
    description: "Empresa que você quer consultar no painel",
    placeholder: "Informe o ID da empresa",
  },
  widget: {
    creditNote: "Nota de crédito",
    documentCountOne: "1 documento",
    estimateDraftOne: "1 rascunho",
    documentCount: "{{count}} documentos",
    draftHint: "Emissão pendente",
    noRecentEstimatesHint:
      "Os orçamentos enviados aparecem aqui com a resposta do cliente.",
    columns: {
      number: "Número",
      customer: "Cliente",
      status: "Status",
      total: "Total",
      open: "Abrir",
    },
    unnumberedInvoice: "Fatura sem número",
    subtitle:
      "Faturas, orçamentos e contas a pagar que você emite. Pagamentos por cartão e em criptomoedas ficam nas transações do provedor.",
    estimatesSent: "Orçamentos enviados",
    estimateDrafts: "{{count}} rascunhos",
    recentEstimates: "Orçamentos recentes",
    noRecentEstimates: "Ainda não há orçamentos",
    validUntil: "Válido até {{date}}",
    notInvoicesHint:
      "Consulte pagamentos por cartão e em criptomoedas nas transações do provedor. Aqui ficam as faturas que você emite.",
    openTransactions: "Abrir transações do provedor",
    commercialDocuments: "Documentos comerciais",
    processorDiagnostics: "Transações do provedor",
    retry: "Tentar de novo",
    loading: "Carregando painel",
    noData: "Nenhuma empresa selecionada.",
    noDataHint: "Selecione uma empresa para ver o resumo dos pagamentos.",
    openInvoices: "Faturas em aberto",
    overdue: "Em atraso",
    unpaidBills: "Contas não pagas",
    draftInvoices: "Rascunhos de faturas",
    quickActions: "Ações rápidas",
    newInvoice: "Nova fatura",
    allInvoices: "Todas as faturas",
    newEstimate: "Novo orçamento",
    allEstimates: "Orçamentos",
    allBills: "Contas a pagar",
    recentInvoices: "Faturas recentes",
    noRecentInvoices: "Nenhuma fatura emitida ainda",
    view: "Ver",
    due: "Vencimento",
    status: {
      draft: "Rascunho",
      open: "Em aberto",
      paid: "Paga",
      void: "Cancelada",
      uncollectible: "Incobrável",
    },
  },
};
