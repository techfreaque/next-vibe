import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Serviço",
      physical: "Mercadoria",
      digital: "Digital",
    },
  },
  variants: {
    title: "Tamanhos e preços",
    add: "Adicionar tamanhos",
    name: "Tamanho",
    price: "Preço por unidade",
    addMore: "Adicionar outro tamanho",
    remove: "Remover tamanho",
    single: "Usar um só preço",
    nameError: "Dê um nome diferente a cada tamanho.",
    priceError: "Informe um preço maior ou igual a zero.",
    saved:
      "Você salvou {{count}} tamanhos, cada um com seu preço de venda. Agora você pode registrar o estoque por tamanho.",
  },
  tags: {
    products: "Produtos",
    catalog: "Catálogo",
    create: "Criar",
  },
  opening: {
    piece: "unidade",
    quantity: "Estoque inicial",
    warehouse: "Depósito para o estoque inicial",
    more: "Mais informações",
    saved: "{{quantity}} em estoque. O produto foi salvo.",
    viewStock: "Ver estoque",
    warehouseError:
      "O estoque inicial precisa de um depósito ativo da sua empresa.",
    quantityError:
      "Digite uma quantidade a partir de 0 com até quatro casas decimais.",
    priceHint: "Por unidade, sem impostos",
    nameExample: "ex.: Caneca de cerâmica",
  },
  post: {
    title: "Novo produto",
    titleShort: "Novo produto",
    description: "Adicione um produto ou serviço ao seu catálogo.",
    name: {
      label: "Nome do produto",
      description: "Nome do produto ou serviço",
      placeholder: "Pacote de design web",
    },
    productDescription: {
      label: "Descrição",
      description: "Breve descrição do que o produto ou serviço inclui",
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
      description: "Se é um serviço, produto físico ou item digital",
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
      description: "Código ISO de 3 letras da moeda",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "IVA",
      description:
        "Usado em novos orçamentos e faturas. Em decimal: 0,19 para 19%",
      placeholder: "0.19",
    },
    companyId: {
      label: "Empresa",
      description: "Vincule este produto a uma empresa",
    },
    categoryId: {
      label: "Categoria",
      description: "Agrupa seus produtos nas listas",
    },
    imageUrl: {
      label: "URL da imagem",
      description: "URL de uma imagem do produto",
      placeholder: "https://example.com/product.jpg",
    },
    isSubscription: {
      label: "Produto de assinatura",
      description: "Cobre os clientes de forma recorrente",
    },
    billingInterval: {
      label: "Intervalo de cobrança",
      description: "Com que frequência os clientes são cobrados",
      placeholder: "Selecione o intervalo",
      monthly: "Mensal",
      yearly: "Anual",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os campos do formulário e tente novamente",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para criar um produto",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar este produto",
      },
      conflict: {
        title: "Já existe",
        description: "Já existe um produto com este SKU",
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
        description: "Recurso não encontrado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Produto criado",
      description: "Seu produto já está no catálogo.",
    },
    response: {
      id: "ID do produto",
      name: "Nome do produto",
    },
    widget: {
      save: "Salvar produto",
      otherRate: "Outra taxa",
      viewProduct: "Ver produto",
      backToList: "Voltar para produtos",
      back: "Voltar",
    },
  },
};
