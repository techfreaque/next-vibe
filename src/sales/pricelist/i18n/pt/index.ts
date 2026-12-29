import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendas",
  tags: {
    sales: "vendas",
    pricelist: "tabela de preços",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa a que esta tabela de preços pertence.",
      placeholder: "Escolha uma empresa",
    },
    pricelistId: {
      label: "Tabela de preços",
      description: "A tabela de preços que você quer abrir ou alterar.",
    },
    itemId: {
      label: "Regra de preço",
      description: "A regra de preço a ser removida.",
    },
    name: {
      label: "Nome",
      description: "Por exemplo, Atacado ou Clientes VIP.",
      placeholder: "Atacado",
    },
    currency: {
      label: "Moeda",
      description: "Vale só para orçamentos, pedidos e faturas nesta moeda.",
      placeholder: "BRL",
    },
    isDefault: {
      label: "Padrão da empresa",
      description:
        "Usada para clientes sem tabela própria. Uma tabela padrão por moeda.",
    },
    productId: {
      label: "Produto",
      description: "Deixe em branco para aplicar a regra a todos os produtos.",
      placeholder: "Todos os produtos",
    },
    minQuantity: {
      label: "A partir de",
      description: "A regra vale a partir desta quantidade por item.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Preço unitário fixo",
      description:
        "Preço líquido por unidade. Informe este preço ou um desconto.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Desconto sobre o preço de tabela (%)",
      description: "Percentual de desconto sobre o preço de tabela do produto.",
      placeholder: "10",
    },
    validFrom: {
      label: "Válida a partir de",
      description: "Primeiro dia de validade. Sem data, vale imediatamente.",
      placeholder: "Escolha uma data",
    },
    validTo: {
      label: "Válida até",
      description: "Último dia de validade. Sem data, não expira.",
      placeholder: "Escolha uma data",
    },
    sortOrder: {
      label: "Ordem",
      description:
        "Desempata regras equivalentes: o número menor vem primeiro.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nome",
    currency: "Moeda",
    isDefault: "Padrão",
    isActive: "Ativa",
    itemCount: "Regras",
    canWrite: "Editável",
    items: "Regras de preço",
    product: "Produto",
    allProducts: "Todos os produtos",
    minQuantity: "A partir de",
    price: "Preço",
    validity: "Validade",
    always: "Sempre",
  },
  prices: {
    title: "Quanto o cliente paga",
    titleShort: "Consultar preço",
    description:
      "O preço que uma linha de orçamento, pedido ou fatura recebe, com a tabela do cliente e os descontos por quantidade.",
    customer: "Cliente",
    customerHint: "Vazio = o preço sem cliente.",
    items: "Produtos",
    itemsHint: "Produto e quantidade de cada linha.",
    quantity: "Quantidade",
    none: "Sem preço",
  },
  list: {
    title: "Tabelas de preços",
    titleShort: "Tabelas de preços",
    description:
      "Preços por cliente e por volume. Novos itens de orçamentos, pedidos e faturas usam o preço da tabela do cliente.",
    success: {
      title: "Tabelas de preços carregadas",
      description: "Estas são as tabelas de preços da empresa.",
    },
    widget: {
      add: "Nova tabela de preços",
      empty:
        "Nenhuma tabela de preços ainda. Os itens usam o preço de tabela do produto.",
      defaultBadge: "Padrão",
    },
  },
  get: {
    title: "Tabela de preços",
    titleShort: "Tabela de preços",
    description: "As regras de preço de uma tabela.",
    success: {
      title: "Tabela de preços carregada",
      description: "Aqui estão a tabela e suas regras.",
    },
    widget: {
      addItem: "Adicionar regra de preço",
      edit: "Editar",
      archive: "Arquivar",
      remove: "Remover",
      noItems: "Nenhuma regra de preço ainda.",
      discount: "{{percent}}% de desconto sobre o preço de tabela",
      fromTo: "de {{from}} a {{to}}",
      from: "a partir de {{date}}",
      until: "até {{date}}",
      archived: "Arquivada",
    },
  },
  create: {
    title: "Nova tabela de preços",
    titleShort: "Nova tabela",
    description:
      "Dê um nome e escolha a moeda. Depois adicione as regras de preço.",
    success: {
      title: "Tabela de preços criada",
      description:
        "Adicione regras de preço e depois vincule a tabela aos clientes.",
    },
    widget: {
      openPricelist: "Abrir tabela de preços",
    },
  },
  update: {
    title: "Editar tabela de preços",
    titleShort: "Editar",
    description: "Renomeie a tabela ou defina-a como padrão da empresa.",
    success: {
      title: "Tabela de preços salva",
      description: "Novos itens usam a tabela alterada.",
    },
  },
  archive: {
    title: "Arquivar tabela de preços",
    titleShort: "Arquivar",
    description: "Novos itens deixam de usar esta tabela.",
    success: {
      title: "Tabela de preços arquivada",
      description:
        "Novos itens usam o preço de tabela do produto ou a tabela padrão da empresa.",
    },
    widget: {
      consequence:
        "Orçamentos, pedidos e faturas existentes mantêm seus preços. Clientes desta tabela passam a usar a tabela padrão da empresa.",
    },
  },
  itemAdd: {
    title: "Adicionar regra de preço",
    titleShort: "Adicionar regra",
    description:
      "Um preço fixo ou um desconto sobre o preço de tabela, para um produto ou para todos.",
    success: {
      title: "Regra de preço adicionada",
      description: "A partir de agora ela vale para novos itens.",
    },
  },
  itemRemove: {
    title: "Remover regra de preço",
    titleShort: "Remover regra",
    description: "Exclui esta regra da tabela de preços.",
    success: {
      title: "Regra de preço removida",
      description: "Os documentos existentes mantêm seus preços.",
    },
    widget: {
      consequence:
        "Orçamentos, pedidos e faturas existentes mantêm seus preços.",
    },
  },
  widget: {
    back: "Voltar",
    cancel: "Cancelar",
    create: "Criar",
    save: "Salvar",
  },
  errors: {
    noCompany: "Você ainda não faz parte de nenhuma empresa.",
    pricelistNotFound: "Esta tabela de preços não existe nesta empresa.",
    itemNotFound: "Esta regra de preço não existe nesta tabela.",
    priceOrDiscount: "Informe um preço fixo ou um desconto, não os dois.",
    validity: "A data final não pode ser anterior à data inicial.",
    productNotFound: "Este produto não existe nesta empresa.",
    archived: "Tabelas de preços arquivadas não podem ser alteradas.",
    invalidCurrency: "Esta moeda não é suportada.",
    validation: {
      title: "Confira os dados",
      description:
        "Alguns valores estão faltando ou fora do intervalo permitido.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Faça login para gerenciar as tabelas de preços.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Seu perfil nesta empresa não permite alterar tabelas de preços.",
    },
    notFound: {
      title: "Não encontrada",
      description: "Esta tabela de preços não existe nesta empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível processar a tabela de preços.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo deu errado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Alguém alterou a tabela de preços nesse meio tempo. Recarregue e tente de novo.",
    },
  },
};
