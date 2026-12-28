import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilidade",
    reports: "Relatórios",
    costs: "Custos",
  },
  enums: {
    costBehavior: {
      variable: "Custo variável",
      fixed: "Custo fixo",
      excluded: "Excluído",
    },
    costClass: {
      direct: "Custo direto",
      indirect: "Custo indireto",
    },
    choice: {
      automatic: "Automático (pelo tipo de conta)",
    },
    role: {
      revenue: "Receita",
    },
    status: {
      reached: "Ponto de equilíbrio atingido",
      notReached: "Abaixo do ponto de equilíbrio",
      noContribution: "Os custos variáveis consomem toda a receita",
      noRevenue: "Sem receita neste período",
    },
  },
  report: {
    title: "Ponto de equilíbrio e margem de contribuição",
    titleShort: "Ponto de equilíbrio",
    description:
      "Quanta receita cobre os seus custos fixos, quanto rende cada venda e a que distância está dessa linha, acima ou abaixo.",
    submit: "Calcular",
    success: "Ponto de equilíbrio calculado",
    suggestedNote:
      "{{count}} contas usam a classificação automática. Confira-as para que os números mostrem como os seus custos se comportam de facto.",
    noMovements: "Sem lançamentos de receitas ou gastos neste período.",
    accountsTitle: "Contas do período",
    automatic: "automático",
  },
  classify: {
    title: "Classificar uma conta de gasto",
    titleShort: "Classificar custo",
    description:
      "Indique se uma conta é custo variável, fixo ou fica fora do ponto de equilíbrio, e se é custo direto ou indireto.",
    submit: "Guardar classificação",
    success: "Classificação guardada",
    revenueRule:
      "Contas de receita só são contadas ou excluídas e não têm tipo de custo.",
  },
  fields: {
    currencyPlaceholder: "Moeda da empresa",
    moreOptions: "Mais opções",
    companyId: "Empresa",
    from: "De",
    to: "Até",
    currency: "Moeda",
    currencyHelp: "Deixe vazio para a moeda da empresa.",
    dimensionId: "Centro de custo ou projeto",
    dimensionHelp:
      "Só lançamentos atribuídos a esta dimensão, ponderados pela sua parte.",
    unitsSold: "Unidades vendidas",
    unitsSoldHelp:
      "Opcional. Acrescenta receita, custo variável e margem por unidade e o ponto de equilíbrio em unidades.",
    accountId: "Conta",
    costBehavior: "Comportamento do custo",
    costBehaviorHelp:
      "Custos variáveis crescem com as vendas (mercadoria, envio, taxas de pagamento). Custos fixos mantêm-se (renda, salários, software). Excluído: fora da operação, como o imposto sobre o rendimento.",
    costClass: "Tipo de custo",
    costClassHelp:
      "Custos diretos pertencem a um produto ou trabalho. Os indiretos mantêm a empresa a funcionar.",
    reportCompanyName: "Empresa",
    reportCurrency: "Moeda",
    fromResponse: "De",
    toResponse: "Até",
    revenue: "Receita",
    variableCosts: "Custos variáveis",
    contributionMargin: "Margem de contribuição",
    contributionMarginPercent: "Índice de margem de contribuição",
    fixedCosts: "Custos fixos",
    operatingResult: "Resultado operacional",
    breakEvenRevenue: "Receita no ponto de equilíbrio",
    marginOfSafety: "Margem de segurança",
    marginOfSafetyPercent: "Margem de segurança em % da receita",
    status: "Estado",
    directCosts: "Custos diretos",
    indirectCosts: "Custos indiretos",
    excludedNet: "Excluído (líquido)",
    unclassifiedAccounts: "Contas em automático",
    perUnit: "Por unidade",
    revenuePerUnit: "Receita por unidade",
    variableCostPerUnit: "Custo variável por unidade",
    contributionPerUnit: "Margem por unidade",
    breakEvenUnits: "Ponto de equilíbrio em unidades",
    accounts: "Contas",
    code: "Código",
    name: "Conta",
    role: "Tratada como",
    amount: "Valor",
    account: "Conta",
  },
  errors: {
    validation: {
      title: "Verifique os dados",
      description: "Faltam valores ou são inválidos.",
    },
    network: {
      title: "Problema de ligação",
      description: "O pedido não chegou ao servidor. Tente novamente.",
    },
    unauthorized: {
      title: "Sessão necessária",
      description: "Inicie sessão para usar a contabilidade.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "O seu papel nesta empresa não o permite.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Essa empresa, conta ou dimensão não existe aqui.",
    },
    server: {
      title: "Erro do servidor",
      description: "O cálculo falhou. Tente mais tarde.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Algo correu mal. Tente novamente.",
    },
    unsavedChanges: {
      title: "Alterações por guardar",
      description: "Guarde ou descarte primeiro as alterações.",
    },
    conflict: {
      title: "Moedas misturadas",
      description:
        "Lançamentos em várias moedas sem valor na moeda da empresa. Escolha uma moeda.",
    },
    invalidRange: "A data final é anterior à inicial.",
    selectCompany: "Escolha uma empresa.",
  },
};
