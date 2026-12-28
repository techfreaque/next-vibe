import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Intragrupo",
  },
  fields: {
    companyId: "Empresa",
    partnerCompanyId: "Empresa coligada",
    partnerCompanyIdHint: "Outra empresa do mesmo dono.",
    receivableAccountId: "A receber da coligada",
    receivableAccountIdHint:
      "Conta de ativo para o que a coligada deve a esta empresa.",
    payableAccountId: "A pagar à coligada",
    payableAccountIdHint:
      "Conta de passivo para o que esta empresa deve à coligada. Pode ser a mesma conta-corrente.",
    currency: "Moeda",
    date: "Data",
    datePlaceholder: "AAAA-MM-DD",
    amount: "Valor",
    description: "Histórico",
    offsetAccountId: "Contrapartida (esta empresa)",
    partnerOffsetAccountId: "Contrapartida (coligada)",
    transactionId: "Lançamento intragrupo",
    from: "De",
    asOf: "Até",
  },
  links: {
    title: "Empresas coligadas",
    titleShort: "Empresas coligadas",
    description:
      "Associe a cada outra empresa do mesmo dono uma conta a receber e uma a pagar. Um lançamento entre duas empresas exige a associação dos dois lados.",
    success: "Coligadas carregadas",
    partners: "Empresas coligadas",
    show: "Ver coligadas",
    empty: "Nenhuma outra empresa deste dono",
    emptyHint:
      "A contabilidade intragrupo precisa de pelo menos duas empresas do mesmo dono das quais você seja membro.",
    state: "Situação",
    notMapped: "Não associada",
    ready: "Pronta",
    partnerMissing: "Falta o lado da coligada",
    edit: "Associar contas",
  },
  linkSave: {
    title: "Associar uma coligada",
    titleShort: "Associação",
    description:
      "Escolha as contas do plano de contas desta empresa que guardam o saldo com a coligada.",
    success: "Associação salva",
    submit: "Salvar associação",
  },
  post: {
    title: "Lançamento intragrupo",
    titleShort: "Novo lançamento intragrupo",
    description:
      "Lança nas duas empresas de uma vez: esta empresa fica com um valor a receber, a coligada com um valor a pagar. Ou entram os dois lançamentos ou nenhum.",
    success: "As duas empresas lançadas",
    submit: "Lançar nas duas",
    companyHint: "A empresa que cobra ou empresta.",
    partnerHint: "A empresa que deve o valor.",
    amountHint: "Valor positivo na moeda do lançamento.",
    currencyHint: "Vazio significa a moeda desta empresa.",
    descriptionHint: "Aparece nos dois lançamentos.",
    offsetHint: "Conta de receita, banco ou outra desta empresa.",
    partnerOffsetHint: "Conta de despesa, banco ou outra da coligada.",
    companyEntry: "Lançamento nesta empresa",
    partnerEntry: "Lançamento na coligada",
    entryDescription: "Intragrupo {{partner}}: {{text}}",
    sectionCompanies: "Empresas",
    sectionAmount: "Valor",
    sectionAccounts: "Contrapartidas",
  },
  list: {
    title: "Lançamentos intragrupo",
    titleShort: "Lançamentos intragrupo",
    description:
      "Todos os lançamentos espelhados desta empresa com as coligadas, do mais recente ao mais antigo.",
    success: "Lançamentos carregados",
    transactions: "Lançamentos",
    show: "Ver lançamentos",
    empty: "Ainda sem lançamentos intragrupo",
    emptyHint: 'Crie um em "Novo lançamento intragrupo".',
    direction: {
      receivable: "A receber",
      payable: "A pagar",
    },
    directionLabel: "Lado",
    entry: "Lançamento contábil",
    reversed: "Estornado",
    otherCompany: "Outra empresa",
  },
  reverse: {
    title: "Estornar um lançamento intragrupo",
    titleShort: "Estornar",
    description:
      "Estorna os dois lançamentos de uma operação espelhada em um só passo.",
    success: "Os dois lançamentos estornados",
    submit: "Estornar os dois",
    dateHint:
      "Vazio significa hoje. Precisa cair num período aberto nas duas empresas.",
    entryDescription: "Estorno: {{text}}",
    which: "Lançamento",
    choose: "Escolha um lançamento",
    noneTitle: "Nada para estornar",
    noneBody:
      "Esta empresa não tem lançamentos em aberto com outra das suas empresas.",
  },
  elimination: {
    title: "Eliminação intragrupo",
    titleShort: "Eliminação",
    description:
      "Para a consolidação: confere se cada par de empresas vê o mesmo saldo e lista os lançamentos que eliminam saldos, receitas e despesas intragrupo.",
    success: "Eliminação pronta",
    show: "Ver eliminação",
    companyHint:
      "Qualquer empresa do grupo. Entram todas as empresas do mesmo dono que você pode abrir.",
    fromHint:
      "Início do período para receitas e despesas. Vazio significa 1º de janeiro.",
    asOfHint: "Data dos saldos. Vazio significa hoje.",
    companies: "Empresas",
    hiddenCompanies: "Empresas sem acesso",
    pairs: "Saldos por par de empresas",
    balanceLines: "Eliminar saldos",
    resultLines: "Eliminar receitas e despesas",
    openDifferences: "Diferenças em aberto",
    noLines: "Nada a eliminar",
    noLinesHint: "Nenhum valor intragrupo neste período.",
    debit: "Débito",
    credit: "Crédito",
    account: "Conta",
    differences: "{{count}} pares de empresas não batem",
    allMatched: "Todos os pares de empresas batem",
    scope: "{{count}} empresas, de {{from}} a {{asOf}}",
    hidden:
      "Empresas deste dono que ficaram de fora porque você não é membro: {{count}}",
    noPairs: "Nenhum par associado",
    noPairsHint: "Associe primeiro as empresas coligadas.",
    pair: "Empresas",
    companyView: "Primeira empresa",
    partnerView: "Segunda empresa",
    difference: "Diferença",
    status: {
      matched: "Bate",
      mismatch: "Diferença",
      linkMissing: "Um lado sem associação",
      currency: "Moedas diferentes",
    },
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Alguns campos estão faltando ou inválidos.",
    },
    network: {
      title: "Problema de conexão",
      description: "A solicitação não chegou ao servidor. Tente de novo.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na conta para usar a contabilidade intragrupo.",
    },
    forbidden: {
      title: "Sem permissão",
      description: "Você não é membro desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este lançamento intragrupo não existe.",
    },
    server: {
      title: "Falha no intragrupo",
      description: "Não foi possível concluir a solicitação. Tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Ocorreu um erro inesperado. Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
    conflict: {
      title: "Alterado nesse meio-tempo",
      description: "Outra pessoa alterou isto. Recarregue e tente de novo.",
    },
    partnerNotInGroup:
      "A coligada precisa ser outra empresa do mesmo dono da qual você seja membro.",
    accountNotInCompany:
      "As duas contas precisam ser contas ativas e de lançamento desta empresa.",
    receivableNotAsset: "A conta a receber precisa ser de ativo.",
    payableNotBalance: "A conta a pagar precisa ser de passivo ou de ativo.",
    bookBoth:
      "Você precisa de direitos de dono, admin ou contador nas duas empresas.",
    linkMissing: "Associe primeiro as contas intragrupo em {{company}}.",
    offsetNotInCompany:
      "A contrapartida precisa ser uma conta ativa e de lançamento de {{company}}.",
    noOpenPeriod: "{{company}} não tem período aberto para {{date}}.",
    noOpenPeriodPlain: "Uma das empresas não tem período aberto para {{date}}.",
    postFailed: "Não foi possível lançar. Confira as contas e o câmbio.",
    alreadyReversed: "Este lançamento já foi estornado.",
    fromAfterAsOf: "A data inicial não pode ser depois da data dos saldos.",
  },
};
