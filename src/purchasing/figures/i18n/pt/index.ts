import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Compras",
  },
  get: {
    title: "Números de compras",
    titleShort: "Números",
    description:
      "Pagamentos a fornecedores, pedidos em aberto e entregas, como números para painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      paidToSuppliers: {
        label: "Pago a fornecedores",
        description: "Pagamentos bancários associados a um fornecedor",
      },
      paymentsWithoutBill: {
        label: "Pagamentos sem conta",
        description: "Pagamentos bancários a fornecedores sem conta anexada",
      },
      topSuppliers: {
        label: "Maiores fornecedores",
      },
      draftOrders: {
        label: "Pedidos de compra em rascunho",
      },
      confirmedOrders: {
        label: "Pedidos de compra confirmados",
      },
      ordersToReceive: {
        label: "Aguardando entrega",
        description:
          "Pedidos enviados ou confirmados cuja mercadoria ainda não chegou por completo",
      },
      lateDeliveries: {
        label: "Entregas de fornecedores atrasadas",
      },
      activeSuppliers: {
        label: "Fornecedores ativos",
      },
      openOrderValue: {
        label: "Falta receber, com impostos",
        description: "O que falta entregar dos pedidos enviados e confirmados",
      },
      upcomingDeliveries: {
        label: "Próximas entregas",
      },
      supplierPerformanceRanking: "Classificação de fornecedores",
      supplierPerformanceByMonth: "Desempenho dos fornecedores por mês",
      supplierReliability: {
        label: "Confiabilidade dos fornecedores",
        description:
          "Entregas no prazo e completas nos últimos 12 meses, os piores primeiro",
      },
    },
    payments: {
      one: "1 pagamento",
      many: "{{count}} pagamentos",
    },
    dueSoon: {
      one: "1 prevista para os próximos 7 dias",
      many: "{{count}} previstas para os próximos 7 dias",
    },
    columns: {
      supplier: "Fornecedor",
      bills: "Contas",
      withoutBill: "Sem conta",
      paid: "Pago",
      billed: "Faturado",
      order: "Pedido",
      expected: "Previsão",
      total: "Falta receber, com impostos",
    },
    late: "Atrasado",
    links: {
      orders: "Todos os pedidos de compra",
      suppliers: "Fornecedores",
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
