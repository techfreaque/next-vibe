import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "PDV",
  },
  get: {
    title: "Números dos caixas",
    titleShort: "Números",
    description:
      "Vendas, reembolsos e caixas abertos, como números para painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      grossSales: {
        label: "Vendas no caixa antes de reembolsos",
      },
      netSales: {
        label: "Vendas no caixa após reembolsos",
        description: "Vendas concluídas menos os reembolsos do mesmo período",
      },
      refunds: {
        label: "Reembolsos no caixa",
      },
      openTills: {
        label: "Caixas abertos",
      },
      tills: {
        label: "Caixas",
      },
    },
    sales: {
      one: "1 venda",
      many: "{{count}} vendas",
    },
    refunds: {
      one: "1 reembolso",
      many: "{{count}} reembolsos",
    },
    tillsActive: "{{active}} de {{total}} ativos",
    columns: {
      till: "Caixa",
      location: "Local",
      currency: "Moeda",
      expectedCash: "Dinheiro que deve estar no caixa",
      status: "Status",
    },
    states: {
      selling: "Em operação",
      ready: "Pronto",
      inactive: "Inativo",
    },
    actions: {
      openRegister: "Começar a vender",
      reviewShift: "Conferir dinheiro",
      closeTill: "Contar dinheiro",
      openTill: "Abrir caixa",
    },
    links: {
      sales: "Vendas e recibos",
      tills: "Gerenciar caixas",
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
