import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  yes: "Sim",
  no: "Não",
  tags: {
    accounting: "Contabilidade",
    nonprofit: "Terceiro setor",
    statements: "Demonstrações",
  },
  enums: {
    sphere: {
      main: "Atividade principal",
      business: "Atividade empresarial",
      ideal: "Esfera não lucrativa (ideal)",
      assetManagement: "Gestão patrimonial",
      purposeOperation: "Atividade ligada à finalidade estatutária",
      commercial: "Atividade comercial",
      statutoryUnpaid: "Atividade estatutária, gratuita",
      statutoryPaid: "Atividade estatutária, remunerada",
      mission: "Atividade-fim",
      trading: "Atividade de comercialização",
    },
    control: {
      notMarked:
        "A empresa ainda não está marcada como entidade sem fins lucrativos. Marque nas configurações de entidade sem fins lucrativos.",
      sphereWithoutDimension:
        "{{sphere}} não tem dimensão. Todos os lançamentos dela vão, por enquanto, para a atividade principal.",
      taxableProfit:
        "{{sphere}} apresenta lucro de {{amount}}. Essa parte costuma ser tributada pelo imposto de renda.",
      thresholdExceeded:
        "A receita de {{sphere}} passou do limite anual de {{amount}}. Confira as consequências fiscais com seu contador.",
      notBalanced:
        "O ativo não é igual ao passivo mais o patrimônio social (diferença {{amount}}). Revise a contabilidade antes de usar essas demonstrações.",
      noCountryProfile:
        "Ainda não há regras para o país da empresa. As demonstrações usam uma divisão geral entre atividade-fim e atividade de comercialização.",
    },
  },
  statements: {
    title: "Demonstrações de entidade sem fins lucrativos",
    titleShort: "Demonstrações do terceiro setor",
    description:
      "Receitas e despesas separadas por esfera de atividade, e ativo e passivo no fim do período, montados a partir da sua contabilidade para associação, fundação ou outra entidade sem fins lucrativos.",
    submit: "Gerar demonstrações",
    success: "Demonstrações geradas",
    draftNote:
      "Rascunho da sua contabilidade para revisão do contador. Não auditado e não pronto para entrega.",
    genericProfile: "Nenhuma regra de país cadastrada",
    bySphereTitle: "Resultado por esfera de atividade",
    incomeTitle: "Receitas e despesas",
    noMovements: "Nenhum lançamento de receita ou despesa neste período.",
    assetsTitle: "Ativo e passivo",
  },
  settings: {
    title: "Configurações de entidade sem fins lucrativos",
    titleShort: "Configurações do terceiro setor",
    description:
      "Marque a empresa como entidade sem fins lucrativos e escolha qual centro de custo ou projeto identifica cada esfera de atividade.",
    submit: "Salvar",
    success: "Configurações salvas",
    untagged: "Todos os lançamentos sem dimensão de esfera",
    howItWorks:
      "Marque cada lançamento com a dimensão da sua esfera. Lançamentos sem marcação contam como atividade principal. Para limpar uma atribuição, escolha a esfera e deixe a dimensão vazia.",
  },
  fields: {
    currencyPlaceholder: "Moeda da empresa",
    companyId: "Empresa",
    from: "De",
    fromHelp: "Vazio: 1º de janeiro deste ano.",
    to: "Até",
    currency: "Moeda",
    currencyHelp: "Deixe vazio para usar a moeda da empresa.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moeda",
    country: "Regras do país",
    draft: "Rascunho",
    legalBasis: "Base legal",
    isNonprofit: "Entidade sem fins lucrativos",
    isNonprofitHelp:
      "Associação, fundação, instituição beneficente ou outra entidade que não distribui lucro.",
    sphereDimensions: "Esferas e suas dimensões",
    spheres: "Esferas",
    incomeAccounts: "Receitas e despesas",
    totalRevenue: "Receitas",
    totalExpenses: "Despesas",
    totalResult: "Resultado",
    assets: "Ativo",
    liabilities: "Passivo",
    totalAssets: "Total do ativo",
    totalLiabilities: "Total do passivo",
    netAssets: "Patrimônio social",
    isBalanced: "Fechado",
    controls: "Verificações",
    sphere: "Esfera de atividade",
    sphereHelp: "Valem só as esferas do país da empresa.",
    dimensionId: "Centro de custos ou projeto",
    dimensionHelp:
      "Escolha pelo nome. Deixe o campo vazio para remover a atribuição.",
    taxable: "Costuma ser tributável",
    code: "Código",
    name: "Conta",
    total: "Total",
    income: "receita",
    kind: "Lado",
    amount: "Valor",
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns valores estão faltando ou são inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre para usar as ferramentas contábeis.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Seu papel nesta empresa não permite isso.",
    },
    notFound: {
      title: "Não encontrado",
      description: "A empresa ou a dimensão não existe aqui.",
    },
    server: {
      title: "Erro no servidor",
      description: "O cálculo falhou. Tente mais tarde.",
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
      title: "Moedas misturadas",
      description:
        "Lançamentos em várias moedas sem valor na moeda da empresa. Escolha uma moeda.",
    },
    invalidRange: "A data final é anterior à data inicial.",
    sphereNotInProfile: "Esta esfera não existe nas regras do país da empresa.",
  },
};
