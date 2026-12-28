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
    ANNUITY: "Mesmo valor todo mês",
    LINEAR_PRINCIPAL: "Amortização fixa, juros decrescentes",
    INTEREST_ONLY: "Só juros, principal no fim",
  },
  dayCountBasis: {
    "30_360": "Cada mês conta 30 dias (30/360)",
    ACT_365: "Dias reais, ano de 365 (ACT/365)",
    ACT_360: "Dias reais, ano de 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Ativo",
    PAID_OFF: "Quitado",
    CANCELLED: "Cancelado",
  },
  instalmentStatus: {
    CANCELLED: "Cancelado",
    SCHEDULED: "A vencer",
    POSTED: "Contabilizada",
    SKIPPED: "Ignorada",
  },
  list: {
    title: "Empréstimos e leasing",
    titleShort: "Empréstimos e leasing",
    description:
      "Quanto ainda deve, quando vence a próxima parcela e o que já foi contabilizado.",
    success: "Contratos carregados",
    empty: "Ainda não há empréstimos nem contratos de leasing.",
    createAction: "Novo empréstimo ou leasing",
    postInstalmentAction: "Contabilizar parcela",
    openJournal: "Abrir lançamento",
    allTypes: "Todos os tipos",
    allStatuses: "Todos os status",
    back: "Voltar",
    pickCompany: "Escolha uma empresa para ver os empréstimos e o leasing.",
    currencyTotalsTitle: "Ainda a pagar",
    currencyTotalsHint: "Cada moeda separadamente.",
    facilitiesCount: "{{active}} de {{total}} em curso",
    remainingPrincipal: "Principal restante",
    remainingInterest: "Juros futuros",
    totalScheduledOutflow: "Todos os pagamentos futuros",
    nextDueLabel: "Próximo vencimento: #{{number}} em {{date}} ({{amount}})",
    noUpcomingInstalment: "Nada mais a pagar",
    progress: "{{posted}} de {{total}} contabilizadas",
    instalmentsTitle: "Parcelas",
    leaseDraftBadge:
      "Cronograma contábil em rascunho — pendente revisão de política pelo contador",
    leaseSectionTitle: "Passivo de arrendamento e ativo ROU (rascunho)",
    leaseDraftNotice:
      "Resumo em rascunho IFRS 16 / CPC 06 do passivo de arrendamento e ativo de direito de uso (ROU). Revise classificação e taxa de desconto com o contador.",
  },
  create: {
    title: "Novo empréstimo ou leasing",
    titleShort: "Novo empréstimo ou leasing",
    description:
      "Informe as condições do contrato. Você vê cada parcela antes de salvar.",
    success: "Salvo",
    previewSuccess: "Prévia do cronograma calculada",
    createdNotice: "{{facilityNumber}} com {{count}} parcelas.",
    previewNotice:
      "Prévia gerada para {{count}} parcelas. Nenhum dado foi gravado.",
    submitAction: "Salvar",
    previewAction: "Pré-visualizar",
    detailsSection: "Do seu contrato",
    accountsSection: "Contas contábeis padrão (opcional)",
    accountsHint:
      "Seu contador pode escolher as contas depois, ao contabilizar a primeira parcela.",
    previewSection: "Suas parcelas",
    previewEmpty:
      "Informe valor, data de início e número de meses para ver cada parcela.",
    previewSummary:
      "{{count}} parcelas: {{principal}} mais {{interest}} de juros, {{total}} no total",
    selectAccount: "Selecionar conta",
    noAccountSelected: "Escolher depois",
    viewFacilities: "Todos os empréstimos e leasing",
    postFirstAction: "Contabilizar a primeira parcela",
    readOnlyNotice:
      "Você tem acesso somente leitura ao livro de tesouraria desta empresa.",
    back: "Voltar",
    moreSection: "Pagamento final, moeda e contas",
  },
  postInstalment: {
    title: "Contabilizar uma parcela",
    titleShort: "Contabilizar parcela",
    description:
      "Registra amortização, juros e o pagamento do banco de uma vez.",
    success: "Parcela contabilizada",
    postedNotice:
      "A parcela {{number}} de {{facilityNumber}} é o lançamento {{entryNumber}}.",
    paidOffNotice: "Era a última. Está tudo quitado.",
    submitAction: "Contabilizar parcela",
    detailsSection: "Qual parcela e quando?",
    accountsSection: "Contas",
    accountsHint: "As contas salvas com o empréstimo já estão preenchidas.",
    openJournal: "Abrir lançamento contábil",
    viewFacilities: "Voltar aos empréstimos e leasing",
    back: "Voltar",
    whichLoan: "Empréstimo ou leasing",
    chooseLoan: "Escolha um contrato",
    whichInstalment: "Parcela",
    chooseInstalment: "Escolha uma parcela",
    chooseAccount: "Escolha uma conta",
  },
  fields: {
    companyId: "Empresa",
    facilityId: "ID do contrato",
    facilityNumber: "Número",
    facilityType: "Tipo",
    amortizationMethod: "Como você paga?",
    dayCountBasis: "Dias de juros",
    name: "Nome",
    lenderName: "Banco ou empresa de leasing",
    currency: "Moeda",
    principalAmount: "Valor",
    annualInterestRatePercent: "Juros ao ano (%)",
    startDate: "Data de início (AAAA-MM-DD)",
    termMonths: "Duração em meses",
    residualValue: "Pagamento final no fim",
    liabilityAccountId: "Conta do empréstimo",
    interestExpenseAccountId: "Conta de juros",
    cashAccountId: "Pago de",
    status: "Status",
    dryRun: "Apenas prévia (dry-run)",
    instalmentId: "ID da parcela",
    instalmentNumber: "#",
    dueDate: "Data de vencimento",
    postingDate: "Pago em",
    exchangeRate: "Taxa de câmbio",
    openingBalance: "Dívida antes",
    principalPayment: "Amortização",
    interestPayment: "Juros",
    totalPayment: "Você paga",
    closingBalance: "Dívida depois",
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
