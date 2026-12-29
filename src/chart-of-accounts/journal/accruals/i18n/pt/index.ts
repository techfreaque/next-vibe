import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "diario",
    accruals: "acrescimos-diferimentos",
    recurring: "recorrentes",
  },
  cron: {
    name: "Execução de acréscimos e lançamentos recorrentes",
    description:
      "Lança prestações mensais vencidas de acréscimos, diferimentos e lançamentos recorrentes para planos ativos autorizados.",
  },
  list: {
    title: "Custos e receitas distribuídos por mês",
    titleShort: "Distribuído por mês",
    description:
      "Por exemplo, um seguro anual que vale para doze meses ou um lançamento que se repete todo mês.",
    success: "Planos carregados",
    empty: "Nada distribuído por mês ainda.",
    createAction: "Distribuir um valor",
    runDueAction: "Contabilizar o que venceu",
    activeSchedules: "Em curso",
    postedInstallments: "Meses contabilizados",
    pendingInstallments: "Meses restantes",
    autoPostOn: "Contabilizado automaticamente",
    autoPostOff: "Você contabiliza",
    progress: "{{posted}} de {{total}} contabilizados",
    installmentsTitle: "Mês a mês",
  },
  get: {
    title: "Valor distribuído por meses",
    titleShort: "Valor distribuído",
    description: "Um valor, suas contas e o que foi lançado mês a mês.",
  },
  create: {
    title: "Distribuir um valor por meses",
    titleShort: "Distribuir um valor",
    description:
      "Cada mês recebe sua parte nos livros. Ao salvar, nada é contabilizado ainda.",
    success: "Salvo",
    createdNotice: "{{scheduleNumber}}, {{count}} meses.",
    submitAction: "Salvar",
    detailsSection: "O que você quer distribuir?",
    accountsSection: "Contas de cada mês",
    previewSection: "Mês a mês",
    previewEmpty:
      "Informe valor, número de meses e primeiro mês para ver cada parte.",
    previewTotal: "{{count}} meses, {{total}} no total",
    autoPostHint:
      'Desligado: você contabiliza os meses com "Contabilizar o que venceu".',
    selectAccount: "Selecionar conta",
    viewSchedules: "Voltar à lista",
    runDueAction: "Contabilizar o que venceu",
    readOnlyNotice:
      "Tem apenas acesso de leitura à contabilidade desta empresa.",
    back: "Voltar",
  },
  run: {
    title: "Contabilizar os meses vencidos",
    titleShort: "Contabilizar o que venceu",
    description: "Veja primeiro os lançamentos e depois contabilize.",
    success: "Pronto",
    previewRun: "Ver primeiro",
    applyRun: "Contabilizar agora",
    openSchedules: "Voltar à lista",
    empty: "Nada venceu até este mês.",
    back: "Voltar",
    previewTitle:
      "Ainda não contabilizado. Confira a lista e clique em Contabilizar agora.",
    summary: "Contabilizados: {{booked}}. Com falha: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Pago antecipadamente (ex.: seguro)",
    DEFERRED_REVENUE: "Recebido antecipadamente (ex.: plano anual)",
    ACCRUED_EXPENSE: "Custo, fatura ainda por chegar",
    ACCRUED_REVENUE: "Receita, fatura ainda a emitir",
    ESTIMATED_ITEM: "Valor estimado",
    RECURRING: "Mesmo lançamento todo mês",
  },
  scheduleStatus: {
    ACTIVE: "Ativo",
    COMPLETED: "Concluído",
    PAUSED: "Em pausa",
    CANCELLED: "Cancelado",
  },
  installmentStatus: {
    PENDING: "Pendente",
    POSTED: "Contabilizado",
    SKIPPED: "Ignorada",
    FAILED: "Falhada",
  },
  runOutcome: {
    POSTED: "Contabilizado",
    PREVIEW: "Pré-visualização",
    SKIPPED: "Ignorada",
    FAILED: "Falhada",
  },
  fields: {
    companyId: "Empresa",
    scheduleId: "ID do plano",
    scheduleNumber: "Número",
    kind: "Tipo",
    name: "Nome",
    description: "Texto do lançamento",
    evidenceReference: "Número do contrato ou da fatura",
    debitAccountId: "Conta de débito",
    creditAccountId: "Conta de crédito",
    currency: "Moeda",
    totalAmount: "Montante total",
    postedAmount: "Lançado até agora",
    remainingAmount: "Falta lançar",
    createdAt: "Criado em",
    startMonth: "Primeiro mês",
    installmentCount: "Quantos meses",
    autoPost: "Contabilizar todo mês automaticamente",
    status: "Estado",
    asOfMonth: "Até (inclusive)",
    dryRun: "Simulação",
    installmentIndex: "#",
    periodMonth: "Mês",
    postingDate: "Data do lançamento",
    amount: "Montante",
    journalEntryNumber: "Lançamento no diário",
    lastError: "Último erro",
    postedAt: "Lançado em",
    total: "Total",
    schedules: "Itens",
    installments: "Meses",
    processedCount: "Processadas",
    postedCount: "Lançadas",
    previewCount: "Pré-visualização",
    skippedCount: "Ignoradas",
    failedCount: "Falhadas",
    completedScheduleCount: "Planos concluídos",
    items: "Itens processados",
  },
  placeholders: {
    name: "Seguro do escritório 2027",
    description: "Parte do seguro do escritório",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Autenticação necessária",
      description: "Inicie sessão para aceder aos planos de acréscimo.",
    },
    validation: {
      title: "Dados do plano inválidos",
      description:
        "Verifique contas, montante, mês inicial e número de prestações.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Não tem permissão para realizar esta ação nesta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O plano ou a empresa solicitada não foi encontrada.",
    },
    conflict: {
      title: "Conflito de lançamento",
      description:
        "O período contabilístico para esta prestação está fechado ou bloqueado.",
    },
    server: {
      title: "Erro do servidor",
      description:
        "Não foi possível processar os planos de acréscimo neste momento.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado ao processar os planos.",
    },
    network: {
      title: "Erro de rede",
      description: "A ligação foi interrompida durante o processamento.",
    },
    unsavedChanges: {
      title: "Alterações por guardar",
      description: "Tem alterações por guardar neste formulário.",
    },
    sameAccounts: "As contas de débito e crédito devem ser distintas.",
    invalidAccounts:
      "Ambas as contas devem ser contas ativas e movimentáveis desta empresa.",
    invalidAmount:
      "O montante total deve ser positivo (máx. 2 casas decimais) e pelo menos 0,01 por prestação.",
    invalidMonth: "Escolha mês e ano.",
    periodClosed:
      "Nenhum período contabilístico aberto abrange a data de lançamento desta prestação.",
    scheduleNotFound: "Plano não encontrado para esta empresa.",
  },
};
