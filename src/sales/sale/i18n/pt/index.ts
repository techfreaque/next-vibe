import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Vendas por moeda",
  },
  category: "Vendas",
  tags: {
    sales: "vendas",
    register: "registro de vendas",
  },
  enums: {
    channel: {
      website: "Site",
      pos: "Caixa da loja",
      invoice: "Fatura",
    },
    kind: {
      sale: "Venda",
      refund: "Reembolso",
    },
  },
  list: {
    title: "Todas as vendas",
    titleShort: "Todas as vendas",
    description:
      "Cada venda e cada reembolso em uma lista só: pagamentos no site, faturas e caixa da loja, com a data em que o dinheiro entrou.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "A empresa cujas vendas você quer ver.",
      },
      search: {
        label: "Buscar",
        description: "Número ou nome do cliente.",
        placeholder: "Número ou cliente",
      },
      channel: {
        label: "Canal",
        description: "Onde a venda aconteceu.",
        placeholder: "Todos os canais",
      },
      kind: {
        label: "Tipo",
        description: "Vendas ou reembolsos.",
        placeholder: "Vendas e reembolsos",
      },
      from: { label: "De", description: "Primeiro dia (data da fatura)." },
      to: { label: "Até", description: "Último dia (data da fatura)." },
      page: { label: "Página", description: "Número da página." },
      pageSize: { label: "Por página", description: "Linhas por página." },
    },
    response: {
      total: "Número de vendas",
      currentPage: "Página",
      pageSizeApplied: "Por página",
      pageCount: "Páginas",
      selectedCompanyId: "Empresa",
      sales: "Vendas",
      id: "ID",
      source: "Documento",
      day: "Data",
      number: "Número",
      customerName: "Cliente",
      channel: "Canal",
      provider: "Provedor de pagamento",
      kind: "Tipo",
      currency: "Moeda",
      amount: "Valor",
      pageTotals: "Totais desta página",
      totals: "Totais por moeda",
    },
    widget: {
      loading: "Carregando vendas...",
      empty: "Nenhuma venda neste período.",
      emptyHint:
        "Pagamentos no site, faturas e vendas no caixa aparecem aqui no dia do pagamento.",
      noMatch: "Nenhuma venda corresponde a estes filtros.",
      count: "{{shown}} de {{total}} vendas",
      previous: "Anterior",
      next: "Próxima",
      pageOf: "Página {{page}} de {{pages}}",
      noCustomer: "Sem cliente",
      presetThisYear: "Este ano",
      presetRefunds: "Reembolsos",
      presetWebsite: "Site",
      all: "Tudo",
    },
    errors: {
      validation: {
        title: "Confira os dados",
        description: "Um valor de filtro não é válido.",
      },
      unauthorized: {
        title: "Entre primeiro",
        description: "Entre para ver suas vendas.",
      },
      forbidden: {
        title: "Sem acesso a esta empresa",
        description: "Você não é membro desta empresa.",
      },
      conflict: {
        title: "Os dados mudaram",
        description: "Algo mudou durante o carregamento. Recarregue a lista.",
      },
      server: {
        title: "Vendas não carregadas",
        description: "O servidor não carregou as vendas. Tente de novo.",
      },
      unknown: {
        title: "Algo deu errado",
        description: "Não foi possível carregar as vendas. Tente de novo.",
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
      title: "Vendas carregadas",
      description: "Todas as vendas e reembolsos do período.",
    },
  },
};
