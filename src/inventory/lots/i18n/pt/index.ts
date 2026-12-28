import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    lots: "lotes",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Lote",
    SERIAL: "Número de série",
  },
  status: {
    OPEN: "Aberto",
    DEPLETED: "Esgotado",
    EXPIRED: "Vencido",
    QUARANTINED: "Em quarentena",
  },
  expiryStatus: {
    EXPIRED: "Vencido",
    EXPIRING_SOON: "Vence em breve",
    OK: "Válido",
    NONE: "Sem validade",
  },
  list: {
    title: "Lotes e números de série",
    titleShort: "Lotes e séries",
    description:
      "Inspecione lotes, itens serializados, endereços, camadas de custo FIFO restantes e datas de validade.",
    success: "Lotes de estoque carregados",
    empty: "Nenhuma camada de custo corresponde aos filtros selecionados.",
    receiveAction: "Receber lote",
    consumeAction: "Consumir FIFO",
    back: "Voltar",
    allStatuses: "Todos os status",
    allTrackingTypes: "Todos os tipos",
    totalLabel: "Total de lotes",
    openLabel: "Lotes abertos",
    expiringLabel: "Vencem em breve",
    expiredLabel: "Vencidos",
  },
  receive: {
    title: "Receber um lote ou número de série",
    titleShort: "Receber lote",
    description:
      "Dá entrada no estoque a um lote entregue ou a um item numerado, com custo e validade.",
    success: "Recebido no estoque",
    receivedNotice:
      "Lote {{lotNumber}} ({{quantity}} unidades) recebido em {{warehouseName}}.",
    submitAction: "Receber lote",
    sectionTitle: "O que chegou",
    backToList: "Todos os lotes",
    receiveAnother: "Receber outro",
    moreTitle: "Mais detalhes",
  },
  consume: {
    title: "Retirar primeiro o estoque mais antigo",
    titleShort: "Retirar estoque",
    description:
      "Retira mercadorias dos lotes mais antigos e contabiliza o custo.",
    success: "Estoque retirado",
    consumedNotice:
      "{{quantity}} retirados de {{sliceCount}} lotes, custo {{totalCost}}.",
    replayNotice:
      "Repetição idempotente: alocação FIFO existente retornada para a chave {{idempotencyKey}}.",
    submitAction: "Retirar",
    sectionTitle: "O que você retira?",
    slicesTitle: "Destes lotes",
    backToList: "Todos os lotes",
    consumeAnother: "Retirar mais",
  },
  fields: {
    counterAccountId: "Conta de contrapartida",
    counterAccountIdHint:
      "Conta lançada contra o estoque. Deixe vazio para usar a conta de custo das mercadorias vendidas.",
    valuation: "Lançamento contábil",
    valuationPosted: "Lançado",
    valuationJournalEntryId: "Lançamento",
    valuationReason: "Não lançado porque",
    id: "ID do lote",
    companyId: "Empresa",
    warehouseId: "Depósito",
    warehouseName: "Depósito",
    productId: "Produto",
    productName: "Produto",
    productSku: "SKU",
    binId: "Endereço",
    binCode: "Endereço",
    trackingType: "Tipo de rastreamento",
    lotNumber: "Número do lote",
    serialNumber: "Número de série",
    receivedAt: "Recebido em",
    expiresAt: "Vence em",
    initialQty: "Qtd. inicial",
    remainingQty: "Qtd. restante",
    quantity: "Quantidade",
    unitCostCents: "Custo unitário (centavos)",
    unitCost: "Custo unitário",
    totalCostCents: "Custo total (centavos)",
    totalValue: "Valor da camada",
    weightedUnitCostCents: "CMV unitário ponderado (centavos)",
    currency: "Moeda",
    sourceReference: "Referência de origem",
    movementReference: "Referência",
    idempotencyKey: "Chave de idempotência",
    issuedAt: "Baixado em",
    includeExpired: "Usar também lotes vencidos",
    notes: "Observações",
    status: "Status",
    expiryStatus: "Validade",
    daysUntilExpiry: "Dias até vencer",
    expiringWithinDays: "Vence em (dias)",
    asOfDate: "Na data",
    movementId: "ID do movimento",
    quantityOnHand: "Saldo em estoque",
    idempotentReplay: "Repetição idempotente",
    lots: "Lotes",
    slices: "Fatias FIFO",
    total: "Total",
    createdAt: "Criado em",
  },
  placeholders: {
    lotNumber: "ex. LOT-2026-001",
    serialNumber: "Obrigatório para SERIAL (único por produto)",
    expiresAt: "AAAA-MM-DD",
    sourceReference: "ex. PO-2026-0142",
    movementReference: "ex. SO-2026-0388",
    idempotencyKey: "Chave única para evitar consumo FIFO duplicado",
    notes: "Observação opcional do depósito",
  },
  errors: {
    missingRate:
      "Falta a taxa de câmbio da moeda do lote nesta data. Cadastre a taxa e tente de novo.",
    unauthorized: {
      title: "Login obrigatório",
      description: "Faça login para acessar os lotes de estoque.",
    },
    validation: {
      title: "Parâmetros de lote inválidos",
      description:
        "Verifique quantidades, requisitos de número de série, custo e datas.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para gerenciar os lotes desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Depósito, produto, endereço ou lote não encontrado.",
    },
    conflict: {
      title: "Conflito de estoque",
      description:
        "Camadas FIFO elegíveis insuficientes ou número de série duplicado.",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível processar a operação de lotes agora.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao processar os lotes.",
    },
    network: {
      title: "Erro de rede",
      description: "Conexão interrompida ao processar os lotes.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas neste formulário.",
    },
    serialRequiresOne:
      "Itens serializados devem ter quantidade exatamente igual a 1 e número de série preenchido.",
    duplicateSerial:
      "Este número de série já está registrado para o produto selecionado nesta empresa.",
    invalidBin: "O endereço selecionado não pertence ao depósito escolhido.",
    invalidDate: "Informe uma data de calendário válida (AAAA-MM-DD).",
    insufficientFifoStock:
      "Camadas FIFO abertas insuficientes para atender à quantidade solicitada.",
    mixedCurrency:
      "As camadas FIFO elegíveis contêm moedas diferentes e não podem ser combinadas.",
  },
};
