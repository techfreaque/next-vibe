import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "estoque",
    replenishment: "reposição",
    reorderRule: "ponto de pedido",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa cujo estoque você repõe.",
      placeholder: "Selecione uma empresa",
    },
    warehouseId: {
      label: "Depósito",
      description: "O depósito para o qual a mercadoria é pedida.",
      placeholder: "Selecione um depósito",
    },
    productId: {
      label: "Produto",
      description: "O produto ao qual a regra se aplica.",
      placeholder: "Selecione um produto",
    },
    vendorId: {
      label: "Fornecedor",
      description: "Mostrar só produtos pedidos a este fornecedor.",
      placeholder: "Selecione um fornecedor",
    },
    noVendor: {
      label: "Sem fornecedor",
      description: "Mostrar só produtos sem um preço de fornecedor válido.",
    },
    search: {
      label: "Buscar",
      description: "Nome do produto, SKU ou depósito.",
      placeholder: "Buscar produtos",
    },
    reorderPoint: {
      label: "Estoque mínimo",
      description:
        "Pedir de novo quando a previsão (saldo físico menos reservado mais em pedido) ficar abaixo deste valor. Em branco remove a regra.",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "Quantidade a pedir",
      description:
        "O mínimo a pedir. Se faltar mais para chegar ao estoque mínimo, a reposição pede mais.",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "Linhas a pedir",
      description:
        "As linhas do relatório a pedir. Em branco pede todas as linhas que têm fornecedor.",
    },
  },
  response: {
    id: "ID",
    productName: "Produto",
    sku: "SKU",
    warehouseName: "Depósito",
    onHand: "Saldo físico",
    reserved: "Reservado",
    onOrder: "Pedido ou a caminho",
    projected: "Após as entregas",
    reorderPoint: "Mínimo",
    reorderQuantity: "Quantidade a pedir",
    suggestedQuantity: "A pedir",
    vendorName: "Fornecedor",
    unitPrice: "Preço unitário",
    currency: "Moeda",
    leadTimeDays: "Prazo de entrega (dias)",
    expectedDate: "Chegada prevista",
    noVendor: "Sem fornecedor",
    canWrite: "Pode editar",
    hasRule: "Com regra",
  },
  report: {
    title: "O que repor",
    titleShort: "O que repor",
    description: "Produtos abaixo do mínimo, quanto pedir e de quem.",
    success: {
      title: "Reposição carregada",
      description: "Estes produtos precisam ser pedidos.",
    },
    widget: {
      configuredQuantity: "Quantidade de pedido definida: {{quantity}}",
      orderAll: "Pedir tudo",
      order: "Pedir",
      empty: "Nada para repor. Todo produto com regra está acima do mínimo.",
      noVendor: "Sem fornecedor",
      noCompany: "Você ainda não faz parte de nenhuma empresa.",
      onOrderNote:
        "Aqui aparecem produtos com estoque mínimo definido. Pedidos abertos, rascunhos e transferências a caminho entram na conta.",
      presetNoVendor: "Sem fornecedor",
      rules: "Regras de reposição",
      vendorPrices: "Preços de fornecedores",
      leadTime: "{{days}} dias",
      addPrice: "Adicionar preço do fornecedor",
    },
  },
  order: {
    title: "Pedir estes produtos",
    titleShort: "Pedir",
    description: "Você recebe um rascunho de pedido por fornecedor e depósito.",
    consequence:
      "Os rascunhos não são enviados. Revise e envie pelo módulo Compras.",
    success: {
      title: "Rascunhos de pedido de compra criados",
      description: "Revise e envie pelo módulo Compras.",
    },
    response: {
      orders: "Rascunhos de pedido de compra",
      poId: "Pedido de compra",
      poNumber: "Número do pedido",
      vendorName: "Fornecedor",
      warehouseName: "Depósito",
      lineCount: "produtos",
      total: "Total",
      currency: "Moeda",
      withoutVendor: "Não pedido: sem fornecedor",
    },
    widget: {
      net: "{{amount}} sem impostos",
      gross: "{{amount}} com impostos",
      createdOne: "Um rascunho de pedido está pronto",
      created: "Rascunhos de pedido criados: {{count}}",
      none: "Nada para pedir. Todo produto com regra está coberto.",
      open: "Abrir",
      skipped: "Ignorados, cadastre antes um preço de fornecedor:",
      submit: "Criar rascunhos de pedido",
      submitOne: "Criar rascunho de pedido",
      products: {
        one: "{{count}} produto",
        few: "{{count}} produtos",
        many: "{{count}} produtos",
        other: "{{count}} produtos",
      },
    },
  },
  reorderRuleList: {
    title: "Regras de reposição",
    titleShort: "Regras de reposição",
    description:
      "Estoque mínimo e quantidade a pedir por produto e depósito. A reposição sugere pedidos com base nessas regras.",
    success: {
      title: "Regras de reposição carregadas",
      description: "As regras de reposição estão atualizadas.",
    },
    widget: {
      add: "Adicionar regra",
      edit: "Editar",
      remove: "Remover",
      empty:
        "Nenhuma regra de reposição ainda. Crie uma para a reposição saber quando pedir.",
      noCompany: "Você ainda não faz parte de nenhuma empresa.",
      below: "Abaixo do mínimo",
    },
  },
  reorderRuleSet: {
    title: "Definir regra de reposição",
    titleShort: "Regra de reposição",
    description:
      "Defina o estoque mínimo e a quantidade a pedir de um produto em um depósito.",
    success: {
      title: "Regra de reposição salva",
      description:
        "A reposição passa a usar o novo mínimo e a nova quantidade a pedir.",
    },
  },
  widget: {
    back: "Voltar",
    cancel: "Cancelar",
    save: "Salvar regra",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Um ou mais campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para gerenciar a reposição.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Você precisa de permissão de edição no estoque desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este registro não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Erro no servidor",
      description: "A solicitação falhou. Tente de novo.",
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
        "Os dados mudaram nesse meio-tempo. Recarregue e tente de novo.",
    },
    noVendor:
      "Sem preço de fornecedor para: {{products}}. Cadastre um preço de fornecedor e peça de novo.",
    warehouseNotFound:
      "Este depósito não existe, está inativo ou pertence a outra empresa.",
    productNotFound: "Este produto não existe ou pertence a outra empresa.",
    invalidRule: "A quantidade a pedir precisa de um estoque mínimo.",
    noCompany: "Você ainda não faz parte de nenhuma empresa.",
    orderFailed:
      "Não foi possível criar o rascunho de pedido para {{vendor}}: {{reason}}",
  },
};
