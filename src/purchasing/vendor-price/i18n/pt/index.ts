import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "compras",
    vendorPrice: "preço do fornecedor",
  },
  fields: {
    companyId: {
      label: "Empresa",
      description: "A empresa cujos preços de fornecedor você gerencia.",
      placeholder: "Selecione uma empresa",
    },
    vendorId: {
      label: "Fornecedor",
      description: "O fornecedor que vende este produto para você.",
      placeholder: "Selecione um fornecedor",
    },
    productId: {
      label: "Produto",
      description: "O produto que você compra deste fornecedor.",
      placeholder: "Selecione um produto",
    },
    vendorProductCode: {
      label: "Código do fornecedor",
      description:
        "O código do item no cadastro do fornecedor. Vai impresso no pedido.",
      placeholder: "ex.: ACM-4711",
    },
    vendorProductName: {
      label: "Descrição do fornecedor",
      description: "O nome que o fornecedor usa para este produto.",
      placeholder: "ex.: Cadeira de escritório, preta",
    },
    currency: {
      label: "Moeda",
      description: "Moeda do preço. Por padrão, a moeda do fornecedor.",
      placeholder: "EUR",
    },
    price: {
      label: "Preço unitário",
      description: "Preço líquido por unidade a partir desta quantidade.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Quantidade mínima",
      description:
        "O preço vale a partir desta quantidade. A reposição nunca pede menos.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Prazo de entrega (dias)",
      description: "Dias entre o pedido e a entrega.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Fornecedor preferencial",
      description:
        "A reposição pede primeiro a este fornecedor. Cada produto pode ter só um fornecedor preferencial.",
    },
    validFrom: {
      label: "Válido a partir de",
      description:
        "Primeiro dia em que o preço vale. Em branco: já está valendo.",
    },
    validTo: {
      label: "Válido até",
      description:
        "Último dia em que o preço vale. Em branco: sem data de término.",
    },
    search: {
      label: "Buscar",
      description: "Fornecedor, produto ou código do fornecedor.",
      placeholder: "Buscar preços",
    },
    includeArchived: {
      label: "Mostrar arquivados",
      description: "Listar também os preços arquivados.",
    },
    priceId: {
      label: "Preço do fornecedor",
      description: "O preço do fornecedor que você quer alterar.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Fornecedor",
    productName: "Produto",
    isActive: "Ativo",
    canWrite: "Pode editar",
    total: "Preços",
  },
  list: {
    title: "Preços de fornecedores",
    titleShort: "Preços de fornecedores",
    description:
      "Quanto cada fornecedor cobra por produto, a partir de qual quantidade e em quanto tempo entrega.",
    success: {
      title: "Preços de fornecedores carregados",
      description: "Os preços dos fornecedores estão atualizados.",
    },
    widget: {
      add: "Adicionar preço",
      edit: "Editar",
      archive: "Arquivar",
      empty:
        "Nenhum preço de fornecedor ainda. Cadastre um para que os pedidos de compra e a reposição saibam quanto pagar.",
      preferred: "Preferencial",
      archived: "Arquivado",
      expired: "Vencido",
      fromQuantity: "a partir de {{quantity}}",
      leadTime: "{{days}} dias",
      validRange: "de {{from}} a {{to}}",
      validFromOnly: "a partir de {{from}}",
      validToOnly: "até {{to}}",
      always: "Sem prazo",
      noCompany: "Você ainda não faz parte de nenhuma empresa.",
      panelTitle: "Preços de fornecedores",
    },
  },
  create: {
    title: "Adicionar preço do fornecedor",
    titleShort: "Novo preço",
    description:
      "Registre quanto um fornecedor cobra por um produto. As linhas dos pedidos de compra e a reposição usam esse valor.",
    success: {
      title: "Preço do fornecedor salvo",
      description: "Novas linhas de pedido deste produto usam este preço.",
    },
  },
  update: {
    title: "Editar preço do fornecedor",
    titleShort: "Editar preço",
    description:
      "Altere o preço, a quantidade, o prazo de entrega ou a validade.",
    success: {
      title: "Preço do fornecedor atualizado",
      description: "A alteração vale para novas linhas de pedido.",
    },
  },
  archive: {
    title: "Arquivar preço do fornecedor",
    titleShort: "Arquivar",
    description: "Deixar de usar este preço em novos pedidos.",
    consequence:
      "Pedidos de compra existentes mantêm seus preços. Novas linhas e a reposição ignoram este preço.",
    success: {
      title: "Preço do fornecedor arquivado",
      description: "Novos pedidos não usam mais este preço.",
    },
  },
  widget: {
    back: "Voltar",
    cancel: "Cancelar",
    create: "Salvar preço",
    save: "Salvar alterações",
    more: "Código do fornecedor, quantidade mínima e datas",
  },
  errors: {
    validation: {
      title: "Confira o preço",
      description: "Um ou mais campos estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "Não foi possível acessar o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para gerenciar preços de fornecedores.",
    },
    forbidden: {
      title: "Sem acesso",
      description:
        "Você precisa de permissão de edição nas compras desta empresa.",
    },
    notFound: {
      title: "Preço do fornecedor não encontrado",
      description:
        "Este preço de fornecedor não existe ou pertence a outra empresa.",
    },
    server: {
      title: "Erro no servidor",
      description:
        "Não foi possível salvar o preço do fornecedor. Tente de novo.",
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
        "O preço do fornecedor mudou nesse meio-tempo. Recarregue e tente de novo.",
    },
    vendorNotFound:
      "Este fornecedor não existe, está inativo ou pertence a outra empresa.",
    productNotFound: "Este produto não existe ou pertence a outra empresa.",
    invalidValidity:
      "A data final precisa ser igual ou posterior à data inicial.",
    noCompany: "Você ainda não faz parte de nenhuma empresa.",
  },
};
