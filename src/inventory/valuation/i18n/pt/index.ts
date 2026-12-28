import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventario",
    valuation: "valoracao",
    ageing: "envelhecimento",
  },
  buckets: {
    "0-30": "0–30 dias",
    "31-60": "31–60 dias",
    "61-90": "61–90 dias",
    "91-180": "91–180 dias",
    "180+": "180+ dias",
  },
  expiryStatus: {
    EXPIRED: "Vencido",
    EXPIRING_SOON: "Vence em breve",
    OK: "Válido",
    NONE: "Sem validade",
  },
  lotStatus: {
    OPEN: "Aberto",
    DEPLETED: "Esgotado",
    EXPIRED: "Vencido",
    QUARANTINED: "Em quarentena",
  },
  report: {
    title: "Valoração FIFO e envelhecimento de estoque",
    titleShort: "Valoração e idade",
    description:
      "Quanto valem os lotes, há quanto tempo estão em stock e quais expiram em breve.",
    success: "Relatório de valoração de estoque carregado",
    empty: "Ainda não há mercadoria registada por lotes",
    pickCompany:
      "Selecione uma empresa para visualizar a valoração FIFO e o envelhecimento.",
    back: "Voltar",
    receiveLotAction: "Receber lote",
    consumeFifoAction: "Consumir FIFO",
    stocktakeAction: "Inventário físico",
    totalValueLabel: "Valor FIFO ({{currency}})",
    openQtyLabel: "Unidades abertas ({{currency}})",
    expiringSoonLabel: "Vencem em breve (≤ {{days}}d)",
    expiredLabel: "Lotes vencidos",
    ageingSection: "Distribuição por idade ({{currency}})",
    expiryAlertSection: "Alertas de validade",
    expiryAlertEmpty:
      "Nenhum lote está vencido ou vence nos próximos {{days}} dias.",
    warehouseSection: "Valoração por depósito",
    productSection: "Valoração por produto",
    lotSection: "Camadas de lotes FIFO abertas",
    daysLeft: "{{days}}d restantes",
    daysPast: "{{days}}d vencidos",
    emptyHint:
      "Este relatório mostra a idade dos lotes e quais expiram. O valor do restante stock está nos níveis de stock.",
    stockLevels: "Níveis de stock",
  },
  fields: {
    companyId: "Empresa",
    warehouseId: "Depósito",
    productId: "Produto",
    asOfDate: "Na data",
    expiringWithinDays: "Vence em (dias)",
    currency: "Moeda",
    bucket: "Faixa de idade",
    quantity: "Quantidade",
    value: "Valor FIFO",
    share: "Participação",
    lotCount: "Lotes",
    warehouseName: "Depósito",
    productName: "Produto",
    lotNumber: "Número do lote",
    serialNumber: "Série",
    binCode: "Endereço",
    receivedAt: "Recebido",
    expiresAt: "Validade",
    ageDays: "Idade (dias)",
    unitCost: "Custo unitário",
    weightedUnitCost: "Custo unitário médio",
    expiryStatus: "Status validade",
    status: "Status",
    currencySummaries: "Resumos por moeda",
    warehouseSummaries: "Resumos por depósito",
    productSummaries: "Resumos por produto",
    lots: "Camadas de lotes",
  },
  errors: {
    unauthorized: {
      title: "Login obrigatório",
      description:
        "Faça login para acessar relatórios de valoração de estoque.",
    },
    validation: {
      title: "Filtros de relatório inválidos",
      description:
        "Verifique os filtros de empresa, data-base e janela de validade.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para ver a valoração de estoque desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O depósito ou empresa selecionado não foi encontrado.",
    },
    conflict: {
      title: "Conflito de valoração",
      description:
        "Não foi possível conciliar a valoração de estoque para esta solicitação.",
    },
    server: {
      title: "Erro do servidor",
      description: "Não foi possível calcular a valoração agora.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao calcular a valoração.",
    },
    network: {
      title: "Erro de rede",
      description: "Conexão interrompida ao carregar o relatório de valoração.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações de filtro não salvas.",
    },
    invalidDate: "Informe uma data de calendário válida (AAAA-MM-DD).",
  },
};
