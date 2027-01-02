import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  sales: {
    title: "Vendas e lucro por produto",
    period: "Período",
    description:
      "Compare as vendas e veja o que sobra depois dos custos de produto registrados.",
    noCompany:
      "Escolha uma empresa para ver quanto cada produto gerou em vendas.",
  },
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    list: "Lista",
  },
  enums: {
    productType: {
      service: "Serviço",
      physical: "Mercadoria",
      digital: "Digital",
    },
  },
  get: {
    title: "Produtos",
    titleShort: "Produtos",
    description:
      "Consulte todos os produtos do catálogo. Filtre por empresa, categoria, tipo ou status.",
    companyId: {
      label: "Empresa",
      description: "Mostre os produtos desta empresa.",
    },
    categoryId: {
      label: "Categoria",
      description: "Mostre os produtos desta categoria.",
    },
    type: {
      label: "Tipo de produto",
      description: "Filtre por serviço, produto físico ou produto digital.",
      placeholder: "Todos os tipos",
    },
    isActive: {
      label: "Só ativos",
      description: "Mostre apenas produtos ativos.",
    },
    page: {
      label: "Página",
      description: "Número da página (a partir de 1)",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (máximo de 100)",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os filtros e tente de novo.",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para consultar seu catálogo.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para consultar este catálogo.",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      server: {
        title: "Erro no servidor",
        description: "Tivemos um problema aqui. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum produto encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
    },
    success: {
      title: "Produtos carregados",
      description: "Veja abaixo os produtos do seu catálogo.",
    },
    customFilters: "Filtros de campos próprios",
    response: {
      defaultTaxRate: "Alíquota de imposto do produto",
      custom: "Campos próprios",
      customFields: "Definições de campos próprios",
      id: "ID do produto",
      name: "Nome do produto",
      type: "Tipo",
      sku: "SKU",
      basePrice: "Preço-base",
      currency: "Moeda",
      unit: "Unidade",
      isActive: "Ativo",
      isSubscription: "Assinatura",
      billingInterval: "Intervalo de cobrança",
      categoryId: "Categoria",
      createdAt: "Criação",
      total: "Total",
    },
    widget: {
      checkout: "Ofertas da página de pagamento",
      checkoutHint:
        "Confira os planos e pacotes vendidos pela plataforma com os preços deste mercado. Para vincular uma venda à contabilidade, escolha um produto da empresa abaixo e configure a oferta no provedor de pagamentos.",
      checkoutReference: "Referência da página de pagamento",
      checkoutCredits: "Créditos incluídos",
      oneTime: "Preço de compra avulsa",
      searchPage: "Nome, código do produto ou preço base",
      noMatches: "Nenhum produto nesta página corresponde à busca.",
      retry: "Tentar de novo",
      previous: "Anterior",
      next: "Próxima",
      status: "Status",
      import: "Importar",
      addProduct: "Adicionar produto",
      active: "Ativo",
      inactive: "Inativo",
      empty:
        "Nenhum produto encontrado. Ajuste os filtros ou adicione um produto.",
      columnProduct: "Produto",
      columnTypePrice: "Tipo / Preço / Status",
      filterLoad: "Carregar",
      filterAllTypes: "Todos os tipos",
      filterActiveOnly: "Só ativos",
      filterAllStatus: "Todos os status",
      recurring: "Recorrente",
      billingMonthly: "Mensal",
      billingYearly: "Anual",
      navCategories: "Categorias",
      navTaxRates: "Alíquotas",
      back: "Voltar",
      count: "{{count}} produtos",
      countOne: "1 produto",
      columnSku: "SKU",
      columnPrice: "Preço",
      emptyTitle: "Ainda não há produtos",
      emptyMessage:
        "Cadastre aqui os produtos e serviços que você vende. O faturamento, o PDV e as compras usam o preço, a unidade e o IVA do cadastro.",
      clearFilters: "Limpar filtros",
    },
  },
};
