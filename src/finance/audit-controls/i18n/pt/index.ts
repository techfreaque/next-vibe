import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "contabilidade",
    anomalyDetection: "detecção de anomalias",
    audit: "auditoria",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Lançamento incomum",
    SUPPLIER_IBAN_CHANGE: "Troca de conta bancária do fornecedor",
    UNPUBLISHED_SUPPLIER_IBAN: "Conta do fornecedor não publicada",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Pagamento suspeito a fornecedor",
    UNRECORDED_LIABILITY: "Possível obrigação não registrada",
    MARGIN_DETERIORATION: "Queda de margem",
    FINANCIAL_WEAKNESS: "Fragilidade financeira",
    RATIO_ANOMALY: "Salto de indicador",
    CONTRACT_PRICE_MISMATCH: "Preço diferente do contrato",
  },
  severity: {
    HIGH: "Alta",
    MEDIUM: "Média",
    LOW: "Baixa",
  },
  status: {
    OPEN: "Aberto",
    INVESTIGATING: "Em análise",
    RESOLVED_VALID: "Verificado, tudo certo",
    CONFIRMED_ISSUE: "Problema confirmado",
  },
  subKind: {
    WEEKEND_POSTING: "Lançado no fim de semana",
    ROUND_AMOUNT: "Valor redondo alto",
    STATISTICAL_OUTLIER: "Muito acima do valor habitual",
    UNUSUAL_ACCOUNT_SIDE: "Natureza débito ou crédito incomum",
    IBAN_CHANGED: "Conta bancária nova",
    IBAN_NOT_PUBLISHED: "Conta fora da lista publicada",
    SPLIT_BELOW_THRESHOLD: "Fracionado abaixo do limite de aprovação",
    RAPID_DUPLICATE_AMOUNT: "Mesmo valor duas vezes",
    POST_CUTOFF_BILL: "Conta registrada após o fechamento",
    POST_CUTOFF_BANK_OUTFLOW: "Pagamento após o fechamento",
    GROSS_MARGIN_DROP: "Margem bruta em queda",
    OPERATING_MARGIN_DROP: "Margem operacional em queda",
    NET_MARGIN_DROP: "Margem líquida em queda",
    LOW_QUICK_RATIO_L2: "Liquidez seca abaixo de 1",
    NEGATIVE_EQUITY: "Patrimônio líquido negativo",
    HIGH_DEBT_RATIO: "Endividamento alto",
    PERIOD_RATIO_SPIKE: "Mudança brusca de indicador",
    CONTRACT_PRICE_ABOVE: "Cobrado acima do contrato",
    CONTRACT_PRICE_BELOW: "Cobrado abaixo do contrato",
    CONTRACT_ITEM_MISSING: "Item fora do contrato",
  },
  metric: {
    GROSS_MARGIN: "Margem bruta",
    OPERATING_MARGIN: "Margem operacional",
    NET_MARGIN: "Margem líquida",
    QUICK_RATIO_L2: "Liquidez seca (L2)",
    TOTAL_EQUITY: "Patrimônio líquido",
    DEBT_RATIO: "Endividamento geral",
    CASH_RATIO: "Liquidez imediata",
    CURRENT_RATIO: "Liquidez corrente",
    EQUITY_RATIO: "Participação do capital próprio",
    ASSET_TURNOVER: "Giro do ativo",
  },
  weekday: {
    SUNDAY: "Domingo",
    MONDAY: "Segunda-feira",
    TUESDAY: "Terça-feira",
    WEDNESDAY: "Quarta-feira",
    THURSDAY: "Quinta-feira",
    FRIDAY: "Sexta-feira",
    SATURDAY: "Sábado",
  },
  side: {
    DEBIT: "Débito",
    CREDIT: "Crédito",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Lançamento incomum",
      summary:
        "O lançamento {{entryNumber}} de {{entryDate}} no valor de {{amount}} dispara {{kindCount}} verificação(ões).",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Fornecedor trocou de conta bancária",
      summary:
        "A conta {{billNumber}} de {{supplierName}} indica a conta bancária {{newIban}}; as anteriores indicavam {{previousIban}}. Confirme a troca por telefone com o fornecedor antes de pagar.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "A fatura indica uma conta não publicada",
      summary:
        "A fatura {{billNumber}} de {{supplierName}} indica a conta {{newIban}}, que não está na lista publicada de contas do fornecedor (consulta de {{verifiedOn}}). Pague só para uma conta publicada, ou você pode responder pelo IVA dele.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Pagamento suspeito a fornecedor",
      summarySplit:
        "{{billCount}} contas de {{supplierName}} em {{windowDays}} dias somam {{combinedAmount}}; cada uma fica abaixo do limite de aprovação de {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} cobrou {{amount}} duas vezes em {{windowDays}} dias ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Possível obrigação não registrada",
      summaryBill:
        "A conta {{billNumber}} de {{supplierName}} é de {{issueDate}}, mas foi registrada em {{recordedDate}}, depois do fechamento do período em {{periodTo}}.",
      summaryBank:
        "O pagamento de {{amount}} a {{counterparty}} em {{recordedDate}} pode pertencer ao período encerrado em {{periodTo}}, sem conta ou provisão correspondente.",
    },
    MARGIN_DETERIORATION: {
      title: "Margem caiu",
      summary:
        "{{metric}} caiu de {{prior}} para {{current}} ({{deltaBps}} pontos-base).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Fragilidade financeira",
      summaryQuickRatio:
        "A liquidez seca está em {{current}}, abaixo de {{threshold}}: o ativo de curto prazo não cobre as dívidas de curto prazo.",
      summaryNegativeEquity:
        "O patrimônio líquido está negativo ({{current}}): as dívidas superam o ativo.",
      summaryDebtRatio:
        "O endividamento está em {{current}}, acima de {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Mudança brusca de indicador",
      summary:
        "{{metric}} passou de {{prior}} para {{current}} ({{deltaPercent}}) em relação ao período anterior.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Preço diferente do contrato",
      summary:
        "{{documentNumber}} de {{counterparty}} cobra {{lineDescription}} a {{billedPrice}}; o contrato {{contractNumber}} prevê {{agreedPrice}}. Impacto {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} de {{counterparty}} cobra {{lineDescription}} a {{billedPrice}}, item que o contrato {{contractNumber}} não cobre.",
    },
  },
  evidence: {
    agreedPrice: "Preço contratado",
    billedPrice: "Preço cobrado",
    contractNumber: "Contrato",
    documentNumber: "Documento",
    lineDescription: "Item",
    quantity: "Quantidade",
    account: "Conta",
    amount: "Valor",
    billNumber: "Conta a pagar",
    billNumbers: "Contas a pagar",
    changeBps: "Variação (pontos-base)",
    changePercent: "Variação",
    combinedAmount: "Valor somado",
    counterparty: "Contraparte",
    current: "Atual",
    dayOfWeek: "Dia da semana",
    entryDate: "Data do lançamento",
    entryNumber: "Lançamento",
    historicalCount: "Lançamentos anteriores",
    issueDate: "Data da conta",
    mean: "Média",
    median: "Mediana",
    metric: "Indicador",
    newIban: "Conta bancária nova",
    verifiedOn: "Registro consultado em",
    previousBill: "Conta anterior",
    previousIban: "Conta bancária anterior",
    prior: "Anterior",
    recordedDate: "Registrada em",
    side: "Natureza",
    stddev: "Desvio padrão",
    supplier: "Fornecedor",
    supplierTaxId: "Identificação fiscal do fornecedor",
    threshold: "Limite",
    windowDays: "Janela (dias)",
    zScore: "Escore Z",
  },
  fields: {
    approvalThreshold: "Limite de aprovação",
    companyId: "Empresa",
    currency: "Moeda",
    existingFindings: "Já conhecidos",
    finding: "Achado",
    findingId: "Achado",
    findings: "Achados",
    newFindings: "Novos achados",
    periodFrom: "De",
    periodTo: "Até",
    previousStatus: "Status anterior",
    profileConfigured: "Perfil do país configurado",
    profileId: "Perfil do país",
    resolutionNote: "Observação",
    ruleCode: "Verificação",
    scannedRules: "Verificações feitas",
    severity: "Gravidade",
    skippedRules: "Verificações puladas",
    status: "Status",
    summary: "Resumo",
    targetStatus: "Novo status",
    total: "Total",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "O que você verificou e o que encontrou",
  },
  list: {
    title: "Verificações contábeis",
    titleShort: "Verificações",
    description:
      "Varre a contabilidade atrás de lançamentos no fim de semana, contas bancárias de fornecedores trocadas, contas fracionadas, obrigações registradas tarde e margens em queda. Cada achado leva às suas provas.",
    success: "Achados carregados",
    pickCompany: "Escolha uma empresa para ver os achados dela.",
    scanAction: "Rodar verificação",
    reviewAction: "Analisar",
    back: "Voltar",
    allRules: "Todas as verificações",
    allSeverities: "Todas as gravidades",
    allStatuses: "Todos os status",
    openHigh: "Abertos, altos",
    openMedium: "Abertos, médios",
    openLow: "Abertos, baixos",
    investigating: "Em análise",
    resolvedValid: "Verificados, tudo certo",
    confirmedIssues: "Problemas confirmados",
    empty: "Nenhum achado. Rode uma verificação para um período.",
    truncatedNotice:
      "Mostrando {{shown}} de {{total}} achados. Refine os filtros para ver o resto.",
    draftTitle: "Limites em rascunho",
    draftNotice:
      "Os limites destas verificações são um rascunho para o seu país. Peça ao seu contador que os confirme antes de confiar em um resultado limpo.",
    ibanOnly:
      "Você ainda pode verificar mudanças nas contas bancárias dos fornecedores.",
    notConfiguredTitle: "Não configurado",
    notConfiguredCountry:
      "As verificações ainda não estão configuradas para o país desta empresa.",
    notConfiguredCurrency:
      "As verificações ainda não estão configuradas para a moeda desta empresa.",
    periodLabel: "Período",
    detectedLabel: "Encontrado em",
    reviewedAtLabel: "Analisado em",
    resolutionNoteLabel: "Observação da análise",
    affectedAccountsTitle: "Contas por trás da variação",
    deltaLabel: "Variação",
  },
  scan: {
    title: "Rodar verificação",
    titleShort: "Verificação",
    description:
      "Roda todas as verificações de um período. Um achado já analisado nunca é reaberto nem duplicado.",
    success: "Verificação concluída",
  },
  resolve: {
    title: "Analisar achado",
    titleShort: "Analisar achado",
    description:
      "Defina o resultado de um achado com uma observação. Cada mudança guarda quem fez e quando.",
    success: "Achado atualizado",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos e tente novamente.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre para ver as verificações.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para as verificações desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O achado não foi encontrado.",
    },
    conflict: {
      title: "Conflito",
      description:
        "O achado mudou nesse meio-tempo. Recarregue e tente novamente.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Tente novamente.",
    },
    server: {
      title: "Erro do servidor",
      description: "As verificações falharam de forma inesperada.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
    findingNotFound: "O achado não foi encontrado para esta empresa.",
    invalidPeriod: "A data inicial deve ser igual ou anterior à data final.",
    periodTooLong: "Uma verificação cobre no máximo 10 anos.",
    noChange: "O achado já tem este status.",
    noteRequired: "Escreva o que você verificou.",
    notConfiguredCountry:
      "As verificações ainda não estão configuradas para o país desta empresa.",
    notConfiguredCurrency:
      "As verificações ainda não estão configuradas para a moeda desta empresa.",
  },
};
