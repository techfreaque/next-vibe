import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Serviço",
      physical: "Mercadoria",
      digital: "Digital",
    },
  },
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    update: "Atualizar",
  },
  patch: {
    title: "Editar produto",
    titleShort: "Editar produto",
    description: "Atualize os campos de um produto existente no catálogo.",
    purchasePrice: {
      title: "Preço de compra",
      label: "Preço de compra por unidade",
      description:
        "Indique quanto paga por unidade antes de impostos. Esse valor serve para estimar os custos de compra em falta.",
      invalid: "Introduza um preço de compra válido igual ou superior a zero.",
      currencyChanged:
        "A moeda do produto mudou. Volte a abrir o relatório e introduza novamente o preço.",
      save: "Guardar preço de compra",
      saved: "Preço de compra guardado",
      next: "Consulte a nova classificação. Complete os preços de compra dos restantes produtos, se necessário.",
      back: "Ver classificação",
    },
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
      label: "Código do artigo",
      description: "Seu próprio código para este produto",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "O número do código de barras do artigo (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Tipo de produto",
      description: "Novo tipo de produto",
      placeholder: "Selecione o tipo",
    },
    unit: {
      label: "Unidade",
      description: "A que se refere o preço: hora, peça, licença",
      placeholder: "hora",
    },
    basePrice: {
      label: "Preço líquido",
      description: "Sem IVA, por unidade",
      placeholder: "150.00",
    },
    currency: {
      label: "Moeda",
      description: "Novo código ISO de 3 letras da moeda",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Usado em novos orçamentos e faturas. Em decimal: 0,19 para 19%",
      placeholder: "0.19",
    },
    categoryId: {
      label: "Categoria",
      description: "Agrupa seus produtos nas listas",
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
      title: "As alterações estão salvas.",
      description: "Os detalhes do produto foram salvos.",
    },
    response: {
      id: "ID do produto",
      name: "Nome do produto",
    },
    widget: {
      save: "Salvar alterações",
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
