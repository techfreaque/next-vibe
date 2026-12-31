import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
  },
  get: {
    title: "Números de faturamento",
    titleShort: "Números",
    description:
      "Faturas em aberto e em atraso, contas não pagas, rascunhos e orçamentos enviados, em números para os painéis.",
    fields: {
      recurringSearch: "Buscar faturas recorrentes",
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      recurringMonthly: {
        label: "Recorrentes: valor por mês",
        description:
          "Quanto as faturas em andamento rendem em um mês. Trimestres e anos são divididos por igual.",
      },
      recurringRunning: "Recorrentes: em andamento",
      recurringDueSoon: "Recorrentes: vencem nos próximos 7 dias",
      recurringOverdue: "Recorrentes: pagamento em atraso",
      openInvoices: {
        label: "Faturas em aberto",
      },
      overdueInvoices: {
        label: "Vencido de clientes",
      },
      unpaidBills: {
        label: "Contas não pagas",
      },
      billsToPay: {
        label: "Contas a pagar",
        description: "Contas de fornecedores aprovadas menos o que já foi pago",
      },
      draftInvoices: {
        label: "Rascunhos de faturas",
        note: "Emissão pendente",
      },
      sentQuotes: {
        label: "Orçamentos enviados",
      },
      recentInvoices: {
        label: "Faturas recentes",
      },
      recentQuotes: {
        label: "Orçamentos recentes",
      },
      billsReceived: {
        label: "Contas recebidas",
      },
      billsSettled: {
        label: "Contas pagas",
      },
      recentBills: {
        label: "Contas de fornecedores mais recentes",
      },
      customersOverLimit: {
        label: "Clientes acima do limite",
        description: "Devem mais do que o limite de crédito definido",
      },
      lateInstalments: {
        label: "Parcelas em atraso",
        description: "Parcelas de planos ativos com data vencida",
      },
      lateFeesApproved: "Multas por atraso aprovadas",
      lateFeesWaived: "Multas por atraso não cobradas",
      lateFeeOverdueInvoices: "Faturas vencidas",
      lateFeesToApprove: {
        label: "Multas por atraso a aprovar",
        description: "Calculadas para faturas vencidas e ainda sem decisão",
      },
    },
    documents: {
      one: "1 documento",
      many: "{{count}} documentos",
    },
    drafts: {
      one: "1 rascunho",
      many: "{{count}} rascunhos",
    },
    columns: {
      supplier: "Fornecedor",
      date: "Data",
      customer: "Cliente",
      number: "Número",
      due: "Vencimento",
      validUntil: "Válido até",
      status: "Status",
      total: "Total",
      open: "Em aberto",
    },
    noCustomer: "Sem cliente",
    unnumbered: "Rascunho",
    actions: {
      send: "Enviar",
      makeInvoice: "Criar fatura",
    },
    links: {
      recurring: "Faturas recorrentes",
      invoices: "Todas as faturas",
      quotes: "Orçamentos",
      bills: "Contas de fornecedores",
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
};
