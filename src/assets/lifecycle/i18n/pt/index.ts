import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Ativo imobilizado",
    lifecycle: "Lançamentos de ciclo de vida",
  },
  eventType: {
    ACQUISITION_POST: "Comprado",
    TECHNICAL_IMPROVEMENT: "Melhorado ou ampliado",
    DISPOSAL_SALE: "Vendido",
    DISPOSAL_SCRAP: "Sucateado ou perdido",
    LOW_VALUE_EXPENSE: "Despesa imediata (baixo valor)",
  },
  lineSide: {
    DEBIT: "Débito",
    CREDIT: "Crédito",
  },
  lineRole: {
    ASSET: "Conta do ativo imobilizado",
    CLEARING: "Conta transitória / fornecedores",
    ACCUMULATED_DEPRECIATION: "Depreciação acumulada",
    RECEIVABLE_OR_CLEARING: "Conta a receber / transitória",
    DISPOSAL_GAIN: "Ganho na baixa",
    DISPOSAL_LOSS: "Perda na baixa",
  },
  fields: {
    companyId: "Empresa",
    assetId: "Ativo imobilizado",
    eventType: "O que aconteceu",
    eventDate: "Data",
    currency: "Moeda",
    amountCents: "Valor bruto (centavos)",
    accumulatedDepreciationCents: "Depreciação acumulada (centavos)",
    proceedsCents: "Valor de venda (centavos)",
    netBookValueCents: "Valor contábil líquido",
    gainOrLossCents: "Ganho / perda",
    assetAccountId: "Conta do ativo",
    clearingAccountId: "Pago com",
    accumulatedDepAccountId: "Conta da depreciação acumulada",
    receivableOrClearingAccountId: "Dinheiro recebido em",
    disposalGainAccountId: "Conta para um ganho",
    disposalLossAccountId: "Conta para uma perda",
    notes: "Observações",
    idempotencyKey: "Chave de idempotência",
    journalEntry: "Lançamento contábil",
    total: "Total de eventos",
    events: "Eventos de ciclo de vida",
    idempotentReplay: "Repetição idempotente",
    purchasePrice: "Preço de compra sem imposto",
    improvementCost: "Custo da melhoria sem imposto",
    originalPrice: "Preço de compra original",
    writtenOff: "Já depreciado",
    salePrice: "Preço de venda sem imposto",
  },
  placeholders: {
    notes: "Referência opcional, nota fiscal ou termo de baixa",
    idempotencyKey: "Chave única (ex.: asset-acq-2026-001)",
    selectAccount: "Selecionar conta",
    selectAsset: "Selecionar ativo imobilizado",
  },
  list: {
    title: "Lançamentos de ciclo de vida de ativos",
    titleShort: "Ciclo de vida",
    description:
      "Revise aquisições, benfeitorias técnicas e baixas vinculadas ao razão geral.",
    success: "Eventos carregados",
    back: "Voltar",
    postAction: "Lançar evento",
    taxPlanAction: "Plano de depreciação fiscal",
    allEvents: "Todos os tipos de evento",
    emptyTitle: "Nenhum lançamento de ciclo de vida",
    emptyDescription:
      "Lance uma aquisição, benfeitoria técnica, venda ou sucateamento para gerar lançamentos balanceados.",
    metrics: {
      totalEvents: "Eventos lançados",
      capitalizedTotal: "Adições capitalizadas",
      disposalNetGainLoss: "Resultado líquido das baixas",
    },
    columns: {
      eventDate: "Data",
      asset: "Ativo",
      eventType: "Evento",
      amount: "Valor bruto",
      nbv: "Valor líquido",
      gainLoss: "Ganho / perda",
      journalEntry: "Lançamento",
    },
  },
  post: {
    noAccounts:
      "Não há contas disponíveis para lançamentos. Adicione uma conta ativa no plano de contas.",
    title: "Lançar a compra, venda ou baixa de um ativo",
    titleShort: "Lançar ativo",
    description:
      "Registra nos seus livros a compra, melhoria, venda ou sucateamento de um ativo imobilizado.",
    success: "Lançado",
    submitAction: "Lançar",
    viewListAction: "Todos os lançamentos de ativos",
    previewTitle: "Isto será lançado",
    receiptTitle: "Lançado",
    replayNotice:
      "Isto já estava lançado. Você vê o primeiro lançamento; nada foi lançado duas vezes.",
    totalDebit: "Total Débito",
    totalCredit: "Total Crédito",
    columns: {
      role: "Papel",
      account: "Conta",
      side: "Lado",
      amount: "Valor",
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description:
        "Verifique as contas, os valores e os parâmetros informados.",
    },
    unauthorized: {
      title: "Login obrigatório",
      description: "Faça login para gerenciar lançamentos de ativos.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "É necessário perfil de contador para lançar eventos de ativos.",
    },
    notFound: {
      title: "Ativo não encontrado",
      description: "O ativo selecionado não foi encontrado nesta empresa.",
    },
    conflict: {
      title: "Período fechado ou indisponível",
      description:
        "A data pertence a um exercício fechado ou sem período contábil aberto.",
    },
    server: {
      title: "Falha no lançamento",
      description: "Não foi possível registrar o lançamento no razão geral.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor. Tente novamente.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao processar o evento.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você possui alterações não salvas.",
    },
    accountsInvalid:
      "Todas as contas selecionadas devem estar ativas e aceitando lançamentos nesta empresa.",
    invalidAmount: "Informe um valor maior que 0.",
    invalidAccumulatedDep:
      "A depreciação acumulada deve estar entre 0 e o custo bruto.",
    invalidProceeds: "O valor da venda deve ser zero ou positivo.",
    missingClearingAccount:
      "A conta de aquisição ou transitória é obrigatória para este evento.",
    missingAccumulatedDepAccount:
      "A conta de depreciação acumulada é obrigatória para baixas.",
    missingReceivableAccount:
      "A conta a receber ou transitória é obrigatória para vendas.",
    missingDisposalGainAccount:
      "A conta de ganho na baixa é obrigatória para vendas.",
    missingDisposalLossAccount:
      "A conta de perda na baixa é obrigatória para baixas.",
    unbalancedLines: "As partidas calculadas não estão balanceadas.",
    lowValueExpensed:
      "Este ativo foi lançado como despesa por ser de baixo valor: não tem valor contábil a lançar.",
    periodClosed:
      "Não é possível lançar em exercício ou período contábil fechado.",
    journalPostFailed:
      "Falha ao salvar o lançamento balanceado no razão geral.",
  },
};
