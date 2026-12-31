import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Movimentos do saldo pré-pago por mês",
    prepaidDifference: "Saldo pré-pago: diferença em relação ao razão",
    prepaidLedger: "Saldo pré-pago segundo o razão",
    stockProductValues: "Valor do estoque por produto",
    stockCurrencyTotals: "Valor do estoque por moeda",
  },
  tags: {
    inventory: "Estoque",
  },
  get: {
    title: "Números do estoque",
    titleShort: "Números",
    description:
      "Produtos em estoque, acabando ou esgotados, transferências e depósitos, como números para painéis.",
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa que você quer consultar no painel",
      },
      range: "Período",
      figures: "Só estes números",
    },
    figures: {
      productsInStock: {
        label: "Produtos em estoque",
      },
      productsOutOfStock: {
        label: "Produtos esgotados",
      },
      productsLowOnStock: {
        label: "Produtos com pouco estoque",
      },
      transfersInTransit: {
        label: "Transferências em trânsito",
      },
      warehouses: {
        label: "Depósitos",
      },
      stockToWatch: {
        label: "Estoque baixo ou esgotado hoje",
      },
      stockValue: {
        label: "Valor do estoque",
        description:
          "Custo dos produtos em estoque, primeiro a entrar, primeiro a sair",
      },
      expiringValue: {
        label: "Valor prestes a vencer",
        description: "Custo dos lotes que vencem em 30 dias",
      },
      expiredValue: {
        label: "Valor vencido",
        description: "Custo dos lotes com a data vencida",
      },
      stockByAge: {
        label: "Estoque por idade",
        description: "Há quanto tempo os produtos estão em estoque",
      },
      prepaidValue: {
        label: "Saldo pré-pago com fornecedores",
        description: "O que resta nas contas pagas antecipadamente",
      },
      prepaidLow: {
        label: "Saldos a recarregar",
        description: "Contas pré-pagas com pouco ou nenhum saldo",
      },
      prepaidBalances: {
        label: "Saldo pré-pago por fornecedor",
        description: "O maior saldo primeiro",
      },
    },
    columns: {
      reorder: "Reposição",
      supplier: "Fornecedor",
      age: "Idade",
      quantity: "Quantidade",
      value: "Valor",
      product: "Produto",
      warehouse: "Depósito",
      available: "Disponível",
    },
    reorder: {
      noRule: "Estoque mínimo ainda sem definição",
      covered: "As entregas pendentes cobrem o mínimo",
      needed: "Precisa repor",
      inactive: "Produto inativo",
    },
    unnamedProduct: "Produto sem nome",
    actions: {
      newOrder: "Criar pedido manual",
    },
    links: {
      valuation: "Avaliação do estoque",
      stock: "Níveis de estoque",
      transfers: "Transferências",
      warehouses: "Depósitos",
      reorder: "O que repor",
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
