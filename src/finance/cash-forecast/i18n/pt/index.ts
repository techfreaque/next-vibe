import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Previsão de Fluxo de Caixa 30 / 60 / 90 Dias",
  titleShort: "Previsão de caixa",
  description:
    "Veja quanto dinheiro deve sobrar em 30, 60 e 90 dias. Abra as faturas e as estimativas de impostos que compõem a previsão.",
  companyId: {
    label: "Empresa",
    description: "Empresa para gerar a previsão de fluxo de caixa",
    placeholder: "Selecionar empresa",
  },
  asOfDate: {
    label: "Data de referência",
    description: "Data-base para saldo inicial e horizontes de previsão (UTC)",
    placeholder: "AAAA-MM-DD",
  },
  currency: {
    label: "Moeda",
    description:
      "Moeda única do relatório (moedas diferentes nunca são somadas)",
    placeholder: "Padrão da empresa",
  },
  usePaymentDelayAdjustment: {
    label: "Ajustar pelo atraso histórico do cliente",
    description:
      "Desloca datas esperadas de recebimento pela média histórica de dias de atraso por cliente (0–90 dias)",
  },
  tags: {
    finance: "Finanças",
    cashForecast: "Previsão de Caixa",
    planning: "Planejamento",
  },
  response: {
    company: "Empresa",
    currency: "Moeda",
    asOfDate: "Data de referência",
    usePaymentDelayAdjustment: "Ajuste de atraso ativo",
    startingCash: "Caixa inicial",
    estimatedNetVatPayable: "IVA líquido estimado a pagar",
    nextVatDueDate: "Próximo vencimento do IVA",
    customerDelaysAppliedCount: "Recebíveis ajustados",
    horizonDays: "Horizonte (dias)",
    endDate: "Data final",
    openingCash: "Caixa inicial",
    expectedInflows: "Entradas previstas",
    expectedOutflows: "Saídas previstas",
    netFlow: "Fluxo líquido",
    projectedClosingCash: "Caixa final projetado",
    minimumProjectedCash: "Caixa mínimo projetado",
    lowCashWarning: "Alerta de caixa baixo",
    bucket: "Faixa",
    inflows: "Entradas",
    outflows: "Saídas",
    itemCount: "Itens",
    openInvoicesCount: "Faturas abertas",
    openBillsCount: "Contas a pagar abertas",
    recurringSchedulesCount: "Agendamentos recorrentes",
    glLinesCount: "Linhas contábeis",
    id: "ID do evento",
    kind: "Origem",
    direction: "Direção",
    sourceId: "ID de origem",
    reference: "Referência",
    counterparty: "Contraparte",
    dueDate: "Vencimento",
    expectedDate: "Data esperada",
    appliedDelayDays: "Atraso (dias)",
    amount: "Valor",
    confidence: "Confiança",
  },
  buckets: {
    overdue: "Vencido",
    days_0_30: "0–30 dias",
    days_31_60: "31–60 dias",
    days_61_90: "61–90 dias",
    beyond_90: "Acima de 90 dias",
  },
  kinds: {
    AR_INVOICE: "Fatura a receber",
    RECURRING_INVOICE: "Fatura recorrente",
    AP_BILL: "Conta de fornecedor",
    TAX_VAT_ESTIMATE: "IVA líquido est.",
  },
  directions: {
    inflow: "Entrada",
    outflow: "Saída",
  },
  confidences: {
    committed: "Confirmado",
    scheduled: "Agendado",
    estimated: "Estimado",
  },
  widget: {
    closingIncludesOverdue:
      "O saldo final previsto inclui recebimentos e pagamentos em atraso.",
    back: "Voltar",
    selectCompany:
      "Selecione uma empresa para ver a previsão de caixa de 30 / 60 / 90 dias.",
    selectCompanyHint:
      "Inicia a partir dos saldos contabilizados de caixa e bancos em uma única moeda.",
    horizonCardTitle: "Projeção de {{days}} dias",
    horizonClosingLabel: "Saldo final",
    horizonMinLabel: "Mínimo: {{amount}}",
    horizonNetLabel: "Líquido: {{amount}}",
    lowCashAlertTitle: "Saldo de caixa negativo projetado",
    lowCashAlertBody:
      "A liquidez projetada cai para {{amount}} no horizonte de 90 dias. Revise saídas futuras e recebíveis em atraso.",
    excludedCurrencyTitle: "Outras moedas excluídas",
    excludedCurrencyBody:
      "Para não misturar moedas, registros em outras moedas são excluídos dos totais em {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} faturas, {{bills}} contas, {{schedules}} recorrentes, {{glLines}} linhas GL)",
    delayAppliedNote:
      "O atraso histórico de clientes deslocou {{count}} recebível(is).",
    delayDisabledNote:
      "Exibindo vencimentos contratuais sem ajuste de atraso histórico.",
    bucketTableTitle: "Fluxo de caixa por faixa",
    itemsTableTitle: "Eventos futuros de caixa detalhados",
    filterAll: "Todos ({{count}})",
    filterInflows: "Entradas ({{count}})",
    filterOutflows: "Saídas ({{count}})",
    colBucket: "Faixa",
    colInflows: "Entradas",
    colOutflows: "Saídas",
    colNetFlow: "Líquido",
    colCount: "Itens",
    colSource: "Origem",
    colReference: "Referência",
    colCounterparty: "Contraparte",
    colDueDate: "Vencimento",
    colExpectedDate: "Esperado",
    colConfidence: "Confiança",
    colAmount: "Valor",
    delayBadge: "+{{days}}d atraso",
    emptyItems: "Nenhum evento futuro corresponde a este filtro.",
    downloadCsv: "Baixar CSV",
    copyCsv: "Copiar CSV",
    copiedCsv: "Copiado",
    copyFailed: "Falha ao copiar",
    openTaxCalendar: "Calendário Fiscal",
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "Faça login para ver a previsão de fluxo de caixa.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para ver a previsão desta empresa.",
    },
    validation: {
      title: "Parâmetros inválidos",
      description: "Informe empresa, moeda e data de referência válidas.",
    },
    notFound: {
      title: "Empresa não encontrada",
      description: "A empresa solicitada não foi encontrada.",
    },
    conflict: {
      title: "Conflito",
      description: "Não foi possível concluir a previsão de fluxo de caixa.",
    },
    server: {
      title: "Erro no servidor",
      description: "Falha ao calcular a previsão de fluxo de caixa.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível conectar ao servidor.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao gerar a previsão.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Existem alterações não salvas neste formulário.",
    },
  },
  success: {
    title: "Previsão carregada",
    description:
      "Previsão de fluxo de caixa 30 / 60 / 90 dias calculada com sucesso.",
  },
};
