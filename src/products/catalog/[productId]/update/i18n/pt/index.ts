import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Serviço",
      physical: "Físico",
      digital: "Digital",
    },
  },
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    update: "Atualizar",
  },
  patch: {
    title: "Atualizar produto",
    titleShort: "Atualizar produto",
    description: "Atualize os campos de um produto existente no catálogo.",
    productId: {
      label: "ID do produto",
      description: "ID do produto que você quer atualizar",
    },
    name: {
      label: "Nome do produto",
      description: "Novo nome do produto",
      placeholder: "Pacote de design web",
    },
    productDescription: {
      label: "Descrição",
      description: "Nova descrição do produto",
      placeholder: "Design completo de site com até 5 páginas",
    },
    sku: {
      label: "SKU",
      description: "Novo código interno de estoque (SKU)",
      placeholder: "WD-001",
    },
    type: {
      label: "Tipo de produto",
      description: "Novo tipo de produto",
      placeholder: "Selecione o tipo",
    },
    unit: {
      label: "Unidade",
      description: "Nova unidade de cobrança",
      placeholder: "hora",
    },
    basePrice: {
      label: "Preço base",
      description: "Novo preço base",
      placeholder: "150.00",
    },
    currency: {
      label: "Moeda",
      description: "Novo código ISO de 3 letras da moeda",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "Alíquota padrão",
      description: "Nova alíquota padrão em formato decimal",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Categoria",
      description: "Nova categoria do produto",
    },
    imageUrl: {
      label: "URL da imagem",
      description: "Nova URL da imagem do produto",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "Ativo",
      description: "Define se o produto fica disponível no catálogo",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos e tente novamente",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para atualizar um produto",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar este produto",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado do nosso lado. Tente novamente.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de conexão",
        description: "Verifique sua conexão e tente novamente",
      },
      notFound: {
        title: "Não encontrado",
        description: "Produto não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Produto atualizado",
      description: "Os detalhes do produto foram salvos.",
    },
    response: {
      id: "ID do produto",
      name: "Nome do produto",
    },
    widget: {
      catalogCompany: "Empresa do catálogo",
      billingCadence: "Frequência de cobrança",
      oneTime: "Compra avulsa",
      personalCatalog: "Catálogo pessoal",
      companyUnavailable: "Nome da empresa indisponível",
      couldNotLoad: "Não foi possível carregar o produto.",
      retry: "Tentar novamente",
      backToList: "Voltar para produtos",
      back: "Voltar",
    },
  },
};
