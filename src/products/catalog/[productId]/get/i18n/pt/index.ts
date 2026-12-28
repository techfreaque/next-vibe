import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    get: "Consultar",
  },
  get: {
    title: "Ver produto",
    titleShort: "Detalhes do produto",
    description: "Consulte um produto do catálogo pelo ID.",
    productId: {
      label: "ID do produto",
      description: "ID do produto que você quer consultar",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira o ID do produto e tente de novo",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para ver os detalhes do produto",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver este produto",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado por aqui. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Verifique a conexão e tente de novo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Produto não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: {
      title: "Produto encontrado",
      description: "Detalhes do produto carregados.",
    },
    response: {
      id: "ID do produto",
      companyId: "Empresa",
      name: "Nome do produto",
      description: "Descrição",
      sku: "Código do artigo",
      type: "Tipo",
      unit: "Unidade",
      basePrice: "Preço líquido",
      currency: "Moeda",
      defaultTaxRate: "IVA",
      categoryId: "Categoria",
      imageUrl: "URL da imagem",
      isActive: "Ativo",
      isSubscription: "Assinatura",
      billingInterval: "Frequência da cobrança",
      createdAt: "Data de criação",
      updatedAt: "Última atualização",
    },
    widget: {
      inStock: "Em estoque",
      reserved: "{{quantity}} reservados",
      sales: "Vendas",
      organization: "Organização",
      perUnit: "por {{unit}}",
      unavailable: "Produto indisponível",
      prices: "Faixas de preço ativas",
      stock: "Estoque",
      viewStock: "Ver estoque do depósito",
      offers: "Ofertas do processador de pagamentos",
      noOffers:
        "Este produto não tem ofertas ativas vinculadas ao processador de pagamentos.",
      configureOffer: "Configurar oferta do processador",
      offerNeedsSku:
        "Ative o produto e adicione um código para vincular uma oferta.",
      revenueAccount: "Conta de receita",
      liabilityAccount: "Conta de receita diferida",
      edit: "Editar",
      deactivate: "Desativar",
      activate: "Ativar",
      active: "Ativo",
      inactive: "Inativo",
      back: "Voltar",
      loading: "Carregando produto…",
      typeService: "Serviço",
      typePhysical: "Físico",
      typeDigital: "Digital",
      recurring: "Recorrente",
      billingMonthly: "Mensal",
      billingYearly: "Anual",
      addToInvoice: "Adicionar à fatura",
      details: "Detalhes",
      select: "Selecionar produto",
    },
  },
};
