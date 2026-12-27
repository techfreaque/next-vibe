import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendas",
  tags: {
    sales: "vendas",
    dashboard: "painel",
  },
  get: {
    title: "Resumo de vendas",
    titleShort: "Resumo",
    description:
      "Orçamentos em aberto, pedidos para entregar e faturar e quanto você vendeu neste mês.",
    companyId: {
      label: "Empresa",
      description: "A empresa cujas vendas você quer ver.",
    },
    response: {
      selectedCompanyId: "Empresa",
      canWrite: "Pode criar orçamentos e pedidos",
      openQuoteCount: "Orçamentos em aberto",
      toDeliverCount: "Para entregar",
      toInvoiceCount: "Para faturar",
      confirmedThisMonthCount: "Pedidos neste mês",
      moneyByCurrency: "Valores por moeda",
      salesByMonth: "Vendas por mês neste ano",
      recent: "Últimos pedidos e orçamentos",
    },
    widget: {
      workQueue: "Tarefas de vendas",
      invoiceWork: "{{count}} pedidos a faturar",
      invoiceWorkHelp: "Confira o pedido e crie a fatura.",
      reviewOrders: "Revisar pedidos",
      invoices: "Faturas",
      requests: "Solicitações",
      drafts: "Pedidos em rascunho",
      openRequest: "Abrir solicitação",
      allRequests: "Todas as solicitações",
      reviewOrder: "Revisar pedido",
      loading: "Carregando suas vendas...",
      noCompany:
        "Você ainda não faz parte de nenhuma empresa. Crie uma ou peça um convite.",
      kpiOpenQuotes: "Orçamentos em aberto",
      kpiToDeliver: "Para entregar",
      kpiToInvoice: "Para faturar",
      kpiConfirmedThisMonth: "Pedidos neste mês",
      openQuotesValue: "Orçado, ainda sem pedido",
      salesThisMonth: "Vendido neste mês",
      recent: "Últimos pedidos e orçamentos",
      noRecent: "Ainda não há orçamentos nem pedidos. Comece com um orçamento.",
      colNumber: "Número",
      colKind: "Tipo",
      colCustomer: "Cliente",
      colDate: "Data",
      colTotal: "Total",
      kindQuote: "Orçamento",
      kindOrder: "Pedido",
      newQuote: "Novo orçamento",
      newOrder: "Novo pedido",
      allOrders: "Todos os pedidos",
      allQuotes: "Todos os orçamentos",
      salesByMonth: "Vendas por mês (este ano)",
      noSalesThisYear: "Nenhuma venda registrada neste ano.",
      colMonth: "Mês",
      colSales: "Vendas",
      allSales: "Todas as vendas",
    },
    errors: {
      validation: {
        title: "Confira os dados",
        description: "O ID da empresa não é válido.",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre na sua conta para ver suas vendas.",
      },
      forbidden: {
        title: "Sem acesso a esta empresa",
        description: "Você não é membro desta empresa.",
      },
      conflict: {
        title: "Os dados mudaram",
        description: "Algo mudou durante o carregamento. Recarregue o resumo.",
      },
      server: {
        title: "Não foi possível carregar suas vendas",
        description:
          "O servidor não conseguiu carregar o resumo. Tente de novo.",
      },
      unknown: {
        title: "Algo deu errado",
        description: "Não foi possível carregar o resumo. Tente de novo.",
      },
      network: {
        title: "Sem conexão",
        description: "Verifique sua conexão com a internet e tente de novo.",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe ou foi removida.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro.",
      },
    },
    success: {
      title: "Resumo de vendas carregado",
      description: "Seus orçamentos e pedidos atuais.",
    },
  },
};
