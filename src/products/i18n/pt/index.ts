import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "unidade",
    box: "caixa",
    hour: "hora",
    pack: "pacote",
    license: "licença",
    month: "mês",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "Item",
    section: "Seção",
    unit: "Unidade",
    noUnit: "Sem unidade",
    shape: "Itens, unidades e seções",
    units: {
      H87: "pç",
      HUR: "h",
      DAY: "dia",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "jogo",
      LS: "verba",
      C62: "unidade",
    },
    counted: {
      DAY: { one: "dia", few: "dias", many: "dias", other: "dias" },
      HUR: { one: "h", few: "h", many: "h", other: "h" },
      SET: { one: "jogo", few: "jogos", many: "jogos", other: "jogos" },
      C62: {
        one: "unidade",
        few: "unidades",
        many: "unidades",
        other: "unidades",
      },
    },
    searchProduct: "Nome ou código do item",
    noProduct: "Nenhum produto encontrado.",
    supplierPrice: "Preço do fornecedor",
    supplierPricesOnSave: "Os preços do fornecedor entram ao salvar",
    item: "Item ou serviço",
    itemExample: "O que é?",
    quantity: "Quantidade",
    unitPrice: "Preço por unidade sem imposto",
    discount: "Desconto %",
    taxRate: "IVA",
    otherRate: "Outra taxa",
    total: "Total",
    net: "Líquido",
    add: "Adicionar linha",
    remove: "Remover linha",
    empty: "Ainda não há linhas. Também podem ser adicionadas depois.",
    invalid: {
      description: "Escreva do que se trata.",
      quantity: "A quantidade tem de ser maior que 0.",
      unitPrice: "Indique o preço.",
      discount: "Verifique o desconto.",
      taxRate: "Verifique a taxa de IVA.",
    },
    pick: "Escolher um produto",
    linked: "Da lista de produtos",
    unlink: "Desvincular",
    listPrice: "Preço de tabela",
    noListPrice: "Ainda sem preço de tabela: digite um preço",
    pricesLoading: "A carregar preços…",
    pricesOnSave: "Os preços de tabela entram ao salvar",
  },

  // Product category
  category: "Produtos",

  // Enums
  enums: {
    productType: {
      service: "Serviço",
      physical: "Mercadoria",
      digital: "Digital",
    },
  },

  // Product summary (single source of truth)
  summary:
    "No plano grátis, você recebe {{freeCredits}} créditos por mês sem conta, {{freeCreditsSignedIn}} com uma conta grátis ou {{freeCreditsMax}} com conta e inscrição na newsletter. Os quatro planos mensais oferecem {{subCredits}} créditos por {{subPrice}}, {{plusCredits}} por {{plusPrice}}, {{proCredits}} por {{proPrice}} ou {{ultraCredits}} por {{ultraPrice}}. Quem assina pode comprar a qualquer momento pacotes de {{packCredits}} créditos por {{packPrice}}. Esses créditos nunca expiram.",

  // Free tier product
  free: {
    name: "Plano grátis",
    description: "Comece com créditos grátis, sem precisar de cartão",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "{{subCredits}} créditos por mês para usar qualquer um dos {{modelCount}} modelos de chat",
    longDescription:
      "Assinatura mensal com {{subCredits}} créditos para todos os {{modelCount}} modelos de chat",
    price: "Preço da assinatura mensal",
    cta: "Assinar agora",
    features: {
      credits: "{{subCredits}} créditos por mês",
      allModels: "Todos os {{modelCount}} modelos de chat",
      allFeatures: "Todos os recursos incluídos",
      cancel: "Cancele quando quiser",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "Pacote de créditos",
    description:
      "Disponível apenas com uma assinatura ativa. Os créditos dos pacotes não expiram.",
    longDescription:
      "Os créditos estão acabando antes da renovação? Compre um pacote. Os créditos do pacote se somam aos do mês e nunca expiram.",
    features: {
      credits: "{{packCredits}} créditos por pacote",
      allModels: "Acesso a todos os {{modelCount}} modelos de chat",
      allFeatures: "Todos os recursos incluídos",
      multiple: "Compre quantos pacotes quiser",
      permanent: "Os créditos nunca expiram",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "Pacote grande de créditos (descontinuado)",
    description:
      "Este pacote saiu de venda. Os créditos que você já comprou continuam válidos.",
  },
};
