import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contabilidade",
  tags: {
    ledger: "Livro razão",
    fx: "Câmbio",
    rates: "Taxas de câmbio",
  },
  fields: {
    companyId: "Empresa",
    baseCurrency: "1 unidade de",
    quoteCurrency: "Custa em",
    rate: "Taxa de câmbio",
    rateDate: "Data",
    source: "Origem",
    asOfDate: "Avaliar em",
    dryRun: "Só simular",
    postReversalNextDay: "Estornar automaticamente no dia seguinte",
    currency: "Moeda",
    limit: "Máximo de linhas",
  },
  list: {
    title: "Taxas de câmbio",
    titleShort: "Taxas de câmbio",
    description:
      "Taxas para converter outras moedas na sua. O Banco Central Europeu as publica todo dia útil.",
    syncEcbAction: "Buscar as taxas de hoje",
    setManualAction: "Informar uma taxa",
    revalueAction: "Avaliar valores em aberto no fechamento",
    empty: "Nenhuma taxa ainda",
    countLabel: "Taxas registradas",
    latestDate: "Data da cotação mais recente",
    sourceEcb: "Banco Central",
    sourceManual: "Informada à mão",
    success: "Taxas de câmbio carregadas",
  },
  set: {
    title: "Informar uma taxa de câmbio",
    description:
      "Sua taxa vale para esta empresa nesse dia, antes da taxa do Banco Central Europeu.",
    action: "Salvar taxa",
    success: "Taxa de câmbio salva",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Buscar as taxas de câmbio de hoje",
    description:
      "Carrega as taxas mais recentes do euro do Banco Central Europeu.",
    action: "Buscar taxas",
    success: "Taxas carregadas",
    upsertedCount: "Taxas atualizadas",
  },
  revaluation: {
    title: "Avaliar valores em aberto em outras moedas",
    description:
      "No fim do período, faturas em aberto e saldos bancários em outras moedas são avaliados pela taxa do dia. O ganho ou a perda é lançado.",
    action: "Reavaliar saldos",
    previewAction: "Simular reavaliação",
    postAction: "Lançar a diferença",
    success: "Reavaliação cambial concluída",
    noAdjustments: "Nada em aberto em outra moeda.",
    functionalCurrency: "Sua moeda",
    totalUnrealized: "Ganho ou perda cambial",
    journalEntryId: "Lançamento de reavaliação",
    reversalEntryId: "Lançamento de estorno no dia seguinte",
    missingRates: "Sem taxa para",
    account: "Conta",
    foreignBalance: "Saldo original",
    carryingFunctional: "Valor nos livros",
    closingRate: "Taxa do dia",
    revaluedFunctional: "Novo valor",
    unrealizedDelta: "Diferença",
    previewBanner: "Ainda não lançado",
    postedBanner: "A diferença foi lançada",
    parametersSection: "Dia",
    openJournal: "Abrir lançamento",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description:
        "Confira os códigos das moedas, a data e os valores das taxas de câmbio.",
    },
    unauthorized: {
      title: "É preciso entrar",
      description: "Entre para consultar taxas de câmbio e reavaliar saldos.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Esta ação exige permissões de contador.",
    },
    notFound: {
      title: "Não encontrado",
      description:
        "Não encontramos a empresa ou os dados cambiais solicitados.",
    },
    conflict: {
      title: "Conflito",
      description:
        "Falta abrir um período contábil ou configurar as contas cambiais obrigatórias.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar as cotações do BCE.",
    },
    server: {
      title: "Erro no servidor",
      description:
        "Ocorreu um erro inesperado ao processar os dados de câmbio.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas.",
    },
  },
};
