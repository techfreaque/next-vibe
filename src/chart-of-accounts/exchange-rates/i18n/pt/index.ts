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
    baseCurrency: "Moeda-base",
    quoteCurrency: "Moeda de cotação",
    rate: "Taxa de câmbio",
    rateDate: "Data da cotação",
    source: "Fonte",
    asOfDate: "Data da reavaliação",
    dryRun: "Só simular",
    postReversalNextDay: "Estornar automaticamente no dia seguinte",
    currency: "Moeda",
    limit: "Máximo de linhas",
  },
  list: {
    title: "Taxas de câmbio",
    titleShort: "Cotações",
    description:
      "Use as cotações diárias do BCE e taxas manuais para converter saldos contábeis entre moedas.",
    syncEcbAction: "Sincronizar cotações do BCE",
    setManualAction: "Adicionar taxa manual",
    revalueAction: "Reavaliação cambial no fechamento",
    empty:
      "Ainda não há taxas. Sincronize as cotações diárias do BCE ou adicione uma taxa manual.",
    countLabel: "Taxas registradas",
    latestDate: "Data da cotação mais recente",
    sourceEcb: "BCE",
    sourceManual: "Manual",
    success: "Taxas de câmbio carregadas",
  },
  set: {
    title: "Definir taxa de câmbio manual",
    description:
      "Informe quanto vale 1 unidade da moeda-base na moeda de cotação. Nessa data, ela prevalece sobre a do BCE, só na contabilidade desta empresa.",
    action: "Salvar taxa",
    success: "Taxa de câmbio salva",
  },
  sync: {
    title: "Sincronizar cotações diárias do BCE",
    description:
      "Busque as taxas de referência mais recentes do euro divulgadas pelo Banco Central Europeu.",
    action: "Buscar cotações do BCE agora",
    success: "Cotações diárias do BCE sincronizadas",
    upsertedCount: "Taxas atualizadas",
  },
  revaluation: {
    title: "Reavaliação cambial no fechamento",
    description:
      "Reavalie contas a receber e a pagar em aberto e saldos de caixa e bancos em moeda estrangeira pela taxa de fechamento.",
    action: "Reavaliar saldos",
    previewAction: "Simular reavaliação",
    postAction: "Efetivar lançamento de reavaliação",
    success: "Reavaliação cambial concluída",
    noAdjustments:
      "Nenhum saldo em aberto em moeda estrangeira precisa de reavaliação.",
    functionalCurrency: "Moeda funcional",
    totalUnrealized: "Ganho ou perda cambial líquida não realizada",
    journalEntryId: "Lançamento de reavaliação",
    reversalEntryId: "Lançamento de estorno no dia seguinte",
    missingRates: "Moedas sem taxa de fechamento",
    account: "Conta",
    foreignBalance: "Saldo original",
    carryingFunctional: "Valor contábil",
    closingRate: "Taxa de fechamento",
    revaluedFunctional: "Valor reavaliado",
    unrealizedDelta: "Variação cambial não realizada",
    previewBanner: "Simulação. Nenhum lançamento contábil foi efetivado.",
    postedBanner: "Lançamento da variação cambial não realizada efetivado.",
    parametersSection: "Parâmetros da reavaliação",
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
