import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Comissão: o que verificar",
    commission: "Comissão ganha",
  },
  tags: {
    sales: "vendas",
  },
  get: {
    title: "Números de vendas",
    titleShort: "Números",
    description:
      "Orçamentos em aberto, pedidos, vendas e documentos pendentes, em números para os painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "A empresa cujas vendas você quer ver.",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      commissionAttribution: "Vendas por trás da comissão",
      commissionSummary: "Comissão por moeda",
      productProfit: {
        label: "O que sobra depois da compra",
        unknown:
          "Ainda não dá para comparar os produtos. Preencha abaixo os preços de compra em falta.",
        description:
          "Veja o que sobra depois dos custos de compra, por moeda. Usamos primeiro os custos registados e estimamos os restantes com o preço de compra por unidade. Os produtos sem resultado ficam no fim. A renda e os salários ficam de fora.",
        sales: "Vendas antes de impostos",
        cost: "Custos de compra registados",
        missing: "Falta o preço de compra",
        amount: "Valor que sobra",
        basis: "Base do cálculo",
        estimated: "Estimativa",
        recorded: "Custos registados",
        foreignCurrency: "Venda noutra moeda",
        addPrice: "Preencher preço de compra",
        editPrice: "Alterar preço de compra",
      },
      productRevenue: {
        label:
          "Receita de vendas antes de impostos, descontadas as notas de crédito",
        description:
          "Ordena os produtos por moeda segundo as vendas faturadas e de caixa contabilizadas no período selecionado, descontando notas de crédito e reembolsos. Os custos ficam de fora. As notas de crédito sem produto aparecem em separado.",
        product: "Produto",
        rank: "Posição",
        unallocated: "Notas de crédito sem produto",
      },
      openQuotes: {
        label: "Orçamentos em aberto",
      },
      quotedAmount: {
        label: "Orçado, ainda sem pedido",
      },
      ordersToShip: {
        label: "Para entregar",
      },
      ordersToInvoice: {
        label: "Pedidos de venda a faturar",
      },
      confirmedOrders: {
        label: "Pedidos de venda confirmados",
      },
      soldAmount: {
        label: "Valor vendido",
      },
      salesByMonth: {
        label: "Vendas por mês",
      },
      requestList: {
        label: "Pedidos de clientes",
      },
      draftOrderList: {
        label: "Pedidos de venda em rascunho",
      },
      orderToInvoiceList: {
        label: "Quais pedidos de venda faturar",
      },
      latestDocuments: {
        label: "Últimos pedidos e orçamentos",
      },
      commission: {
        label: "Comissão",
        description: "Ganha pelos vendedores no período",
      },
      commissionByPerson: {
        label: "Comissão por vendedor",
        description: "Vendas e comissão de cada pessoa no período",
      },
    },
    columns: {
      salesperson: "Vendedor",
      number: "Número",
      kind: "Tipo",
      customer: "Cliente",
      date: "Data",
      total: "Total",
      sales: "Vendas",
      request: "Solicitação",
      stage: "Etapa",
      status: "Status",
      value: "Valor",
    },
    kinds: {
      quote: "Orçamento",
      order: "Pedido",
    },
    links: {
      quotes: "Todos os orçamentos",
      orders: "Todos os pedidos",
      sales: "Todas as vendas",
      requests: "Todas as solicitações",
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
