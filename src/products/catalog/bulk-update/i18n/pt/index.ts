import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Alterar preços de um grupo",
    category: "Grupo de produtos",
    percent: "Alteração de preço",
    hint: "Digite 5 para aumentar os preços em 5%. Use o sinal de menos para reduzir.",
    apply: "Alterar preços de venda",
    saved: "Preços de {{count}} produtos alterados em {{change}}.",
    view: "Ver produtos do grupo",
    categoryError: "Escolha um grupo com produtos desta empresa.",
    percentError:
      "Digite uma porcentagem maior que −100 e de até 1000. Zero não altera os preços.",
    scope:
      "Os preços de venda do grupo mudam. Os documentos anteriores mantêm seus preços, e as regras das tabelas de preços continuam valendo.",
    preview: "Confira os novos preços",
    before: "Preço atual",
    after: "Novo preço",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "produtos",
  },
  enums: {
    productType: {
      service: "Serviço",
      physical: "Mercadoria",
      digital: "Digital",
    },
  },
  title: "Editar os produtos selecionados",
  titleShort: "Editar produtos",
  description:
    "Defina um campo em vários produtos de uma vez: tipo, categoria, ativo, unidade, moeda ou alíquota.",
  success: {
    title: "Produtos atualizados",
    description: "Cada produto selecionado mostra se mudou.",
  },
  fields: {
    ids: "Produtos",
    type: "Tipo",
    categoryId: "Categoria",
    isActive: "Ativo",
    isActiveHint:
      "Produtos inativos continuam nos documentos antigos, mas não aparecem nos novos.",
    unit: "Unidade",
    unitPlaceholder: "ex.: peça, hora, kg",
    currency: "Moeda",
    defaultTaxRate: "Alíquota padrão",
    defaultTaxRateHint: "Como fração: 0,2 significa 20 %.",
  },
  response: {
    updated: "Alterados",
    failed: "Não alterados",
    results: "Resultado por produto",
  },
  errors: {
    noChange: "Escolha um campo para alterar.",
    validation: {
      title: "Confira o valor",
      description: "O valor está faltando ou com formato errado.",
    },
    network: {
      title: "Sem conexão",
      description: "Não deu para falar com o servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Entre primeiro",
      description: "Os produtos pertencem a uma conta.",
    },
    forbidden: {
      title: "Sem permissão",
      description:
        "Para alterar produtos da empresa você precisa ser administrador.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Alguns produtos não existem.",
    },
    server: {
      title: "Erro no servidor",
      description: "Algo deu errado do nosso lado. Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo ou recarregue a página.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Conflito",
      description: "Outra alteração chegou antes. Recarregue e tente de novo.",
    },
  },
};
