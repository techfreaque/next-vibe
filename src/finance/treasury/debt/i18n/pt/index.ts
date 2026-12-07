import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "financas",
    treasury: "tesouraria",
    debt: "emprestimos",
    leases: "arrendamentos",
  },
  facilityType: {
    BANK_LOAN: "Empréstimo bancário",
    SHAREHOLDER_LOAN: "Empréstimo de sócios",
    FINANCE_LEASE: "Arrendamento financeiro",
    OPERATING_LEASE: "Arrendamento operacional",
  },
  amortizationMethod: {
    ANNUITY: "Parcela fixa (Tabela Price)",
    LINEAR_PRINCIPAL: "Amortização constante (SAC)",
    INTEREST_ONLY: "Somente juros / bullet",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Ativo",
    PAID_OFF: "Quitado",
    CANCELLED: "Cancelado",
  },
  instalmentStatus: {
    SCHEDULED: "Agendada",
    POSTED: "Lançada",
    SKIPPED: "Ignorada",
  },
  list: {
    title: "Empréstimos e passivos de arrendamento",
    titleShort: "Dívidas e leasing",
    description:
      "Acompanhe empréstimos bancários, empréstimos de sócios e cronogramas de arrendamento financeiro e operacional com lançamentos contábeis.",
    success: "Contratos carregados",
    empty:
      "Ainda não há empréstimos ou arrendamentos cadastrados para esta empresa.",
    createAction: "Novo empréstimo ou leasing",
    postInstalmentAction: "Lançar parcela",
    openJournal: "Abrir lançamento",
    allTypes: "Todos os tipos",
    allStatuses: "Todos os status",
    back: "Voltar",
    pickCompany:
      "Selecione uma empresa para consultar cronogramas de empréstimos e arrendamentos.",
    currencyTotalsTitle: "Saldos remanescentes por moeda",
    currencyTotalsHint:
      "Os saldos são agrupados estritamente por moeda e nunca são somados entre moedas diferentes.",
    facilitiesCount: "{{active}} ativos / {{total}} no total",
    remainingPrincipal: "Principal remanescente",
    remainingInterest: "Juros remanescentes",
    totalScheduledOutflow: "Saída agendada",
    nextDueLabel: "Próximo vencimento: #{{number}} em {{date}} ({{amount}})",
    noUpcomingInstalment: "Nenhuma parcela agendada pendente",
    progress: "{{posted}} / {{total}} lançadas",
    instalmentsTitle: "Cronograma de amortização",
    leaseDraftBadge:
      "Cronograma contábil em rascunho — pendente revisão de política pelo contador",
    leaseSectionTitle: "Passivo de arrendamento e ativo ROU (rascunho)",
    leaseDraftNotice:
      "Resumo em rascunho IFRS 16 / CPC 06 do passivo de arrendamento e ativo de direito de uso (ROU). Revise classificação e taxa de desconto com o contador.",
  },
  create: {
    title: "Criar cronograma de empréstimo ou arrendamento",
    titleShort: "Novo empréstimo / leasing",
    description:
      "Configure um empréstimo ou leasing com amortização exata ao centavo (Price, SAC ou somente juros).",
    success: "Contrato criado",
    previewSuccess: "Prévia do cronograma calculada",
    createdNotice: "Contrato {{facilityNumber}} criado com {{count}} parcelas.",
    previewNotice:
      "Prévia gerada para {{count}} parcelas. Nenhum dado foi gravado.",
    submitAction: "Criar contrato",
    previewAction: "Pré-visualizar",
    detailsSection: "Condições do contrato",
    accountsSection: "Contas contábeis padrão (opcional)",
    accountsHint:
      "As contas podem ser vinculadas agora ou informadas ao lançar uma parcela no razão.",
    previewSection: "Prévia exata ao centavo",
    previewEmpty:
      "Informe um principal positivo, uma data inicial válida (AAAA-MM-DD) e prazo (1–360 meses).",
    previewSummary:
      "{{count}} parcelas · Principal {{principal}} · Juros {{interest}} · Total {{total}}",
    selectAccount: "Selecionar conta",
    noAccountSelected: "Não atribuída",
    viewFacilities: "Todos os empréstimos e leasings",
    postFirstAction: "Lançar parcela #1",
    readOnlyNotice:
      "Você tem acesso somente leitura ao livro de tesouraria desta empresa.",
    back: "Voltar",
  },
  postInstalment: {
    title: "Lançar parcela no razão geral",
    titleShort: "Lançar parcela",
    description:
      "Lança atomicamente uma parcela agendada no razão geral (Débito Passivo + Débito Despesa de Juros / Crédito Banco ou Contas a Pagar).",
    success: "Parcela lançada no razão geral",
    postedNotice:
      "Parcela #{{number}} de {{facilityNumber}} lançada como assento {{entryNumber}}.",
    paidOffNotice:
      "Todas as parcelas foram lançadas — o status do contrato agora é Quitado.",
    submitAction: "Lançar no razão geral",
    detailsSection: "Parcela e data de lançamento",
    accountsSection: "Substituir contas contábeis (opcional)",
    accountsHint:
      "Deixe em branco para usar as contas do contrato. Informe a taxa de câmbio se a moeda diferir da moeda funcional.",
    openJournal: "Abrir lançamento contábil",
    viewFacilities: "Voltar para empréstimos e leasings",
    back: "Voltar",
  },
  fields: {
    companyId: "Empresa",
    facilityId: "ID do contrato",
    facilityNumber: "Número do contrato",
    facilityType: "Tipo de contrato",
    amortizationMethod: "Método de amortização",
    dayCountBasis: "Base de contagem de dias",
    name: "Nome do contrato",
    lenderName: "Credor / arrendador",
    currency: "Moeda",
    principalAmount: "Valor principal",
    annualInterestRatePercent: "Taxa de juros anual (%)",
    startDate: "Data de início (AAAA-MM-DD)",
    termMonths: "Prazo (meses)",
    residualValue: "Valor residual / parcela final",
    liabilityAccountId: "Conta de passivo principal",
    interestExpenseAccountId: "Conta de despesas de juros",
    cashAccountId: "Conta banco / contas a pagar",
    status: "Status",
    dryRun: "Apenas prévia (dry-run)",
    instalmentId: "ID da parcela",
    instalmentNumber: "#",
    dueDate: "Data de vencimento",
    postingDate: "Data de lançamento",
    exchangeRate: "Taxa de câmbio (para moeda funcional)",
    openingBalance: "Saldo inicial",
    principalPayment: "Principal",
    interestPayment: "Juros",
    totalPayment: "Parcela total",
    closingBalance: "Saldo final",
    journalEntryId: "ID do lançamento",
    journalEntryNumber: "Lançamento contábil",
    postedAt: "Lançada em",
    total: "Total",
    facilities: "Contratos",
    instalments: "Parcelas",
    currencyTotals: "Totais por moeda",
    totalPrincipal: "Principal total",
    totalInterest: "Juros totais",
    totalPayments: "Pagamentos totais",
    remainingInstalments: "Parcelas restantes",
    presentValue: "Valor presente do passivo (VP)",
    initialRouAsset: "Ativo ROU inicial",
    monthlyRouAmortization: "Amortização mensal ROU",
    finalMonthRouAmortization: "Amortização ROU último mês",
    totalLeasePayments: "Total de pagamentos do leasing",
    totalInterestUnwinding: "Total de encargos financeiros",
    impliedMonthlyPayment: "Parcela mensal implícita",
  },
  placeholders: {
    name: "ex. Capital de giro 2026",
    lenderName: "ex. Itaú / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Autenticação necessária",
      description:
        "Faça login para acessar os cronogramas de empréstimos e arrendamentos.",
    },
    validation: {
      title: "Dados inválidos",
      description:
        "Verifique principal, valor residual, taxa de juros, datas, prazo e contas contábeis.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para executar esta ação nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O contrato ou parcela solicitada não foi encontrado.",
    },
    conflict: {
      title: "Conflito de lançamento",
      description:
        "Esta parcela já foi lançada, cancelada ou cai em um período contábil fechado.",
    },
    server: {
      title: "Erro do servidor",
      description:
        "Não foi possível processar os cronogramas de dívida no momento.",
    },
    unknown: {
      title: "Erro inesperado",
      description:
        "Ocorreu um erro inesperado ao processar os cronogramas de dívida.",
    },
    network: {
      title: "Erro de rede",
      description:
        "Conexão interrompida ao processar os cronogramas de dívida.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas neste formulário.",
    },
    invalidSchedule:
      "O principal deve ser positivo (máx. 2 casas decimais), o valor residual não pode excedê-lo, a data deve estar em AAAA-MM-DD e o prazo entre 1 e 360 meses.",
    invalidAccounts:
      "Todas as contas contábeis configuradas devem estar ativas, ser lançáveis, distintas e pertencer a esta empresa.",
    missingAccounts:
      "As contas de passivo, juros (quando juros > 0) e banco/pagar são obrigatórias.",
    missingInstalmentTarget:
      "Informe um ID de parcela ou um número de parcela para lançar.",
    facilityNotFound: "Contrato não encontrado para esta empresa.",
    facilityCancelled:
      "Não é possível lançar parcelas de um contrato cancelado.",
    instalmentNotFound: "Parcela não encontrada para este contrato.",
    alreadyPosted: "Esta parcela já foi lançada no razão geral.",
    instalmentNotScheduled:
      "Apenas parcelas agendadas podem ser lançadas no razão geral.",
    invalidPostingDate:
      "Informe uma data de lançamento válida no formato AAAA-MM-DD.",
    periodClosed:
      "Nenhum período contábil aberto cobre a data de lançamento selecionada.",
    exchangeRateRequired:
      "É necessária uma taxa de câmbio quando a moeda do contrato difere da moeda funcional.",
    invalidJournalEntry:
      "As linhas contábeis geradas falharam na validação de partidas dobradas.",
  },
};
