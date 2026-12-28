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
    period: "Período",
    noCompany:
      "Você ainda não faz parte de nenhuma empresa. Crie uma ou peça um convite.",
    actions: {
      newQuote: "Novo orçamento",
      newOrder: "Novo pedido",
    },
    links: {
      sales: "Todas as vendas",
      orders: "Todos os pedidos",
      quotes: "Todos os orçamentos",
      invoices: "Faturas",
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
