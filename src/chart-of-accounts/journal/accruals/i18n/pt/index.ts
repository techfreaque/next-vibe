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
    title: "Acréscimos, diferimentos e planos recorrentes",
    titleShort: "Planos de acréscimo",
    description:
      "Acompanhe despesas antecipadas, rendimentos diferidos, itens estimados e lançamentos mensais recorrentes.",
    success: "Planos carregados",
    empty:
      "Ainda não foram criados planos de acréscimo ou recorrentes para esta empresa.",
    createAction: "Novo plano",
    runDueAction: "Lançar vencidas",
    allKinds: "Todos os tipos",
    allStatuses: "Todos os estados",
    back: "Voltar",
    pickCompany: "Selecione uma empresa para consultar os planos.",
    activeSchedules: "Planos ativos",
    postedInstallments: "Prestações lançadas",
    pendingInstallments: "Prestações pendentes",
    autoPostOn: "Lançamento automático ativo",
    autoPostOff: "Apenas execução manual",
    progress: "{{posted}} / {{total}} lançadas",
    installmentsTitle: "Prestações mensais",
    openJournal: "Abrir diário",
  },
  create: {
    title: "Criar plano de acréscimo ou recorrente",
    titleShort: "Novo plano",
    description:
      "Defina um plano mensal exato ao cêntimo para acréscimos, diferimentos, itens estimados ou lançamentos recorrentes.",
    success: "Plano criado",
    createdNotice:
      "Plano {{scheduleNumber}} criado com {{count}} prestações mensais.",
    submitAction: "Criar plano",
    detailsSection: "Detalhes do plano",
    accountsSection: "Contas de débito e crédito",
    previewSection: "Pré-visualização das prestações mensais",
    previewEmpty:
      "Introduza um montante total positivo, mês inicial (AAAA-MM) e número de prestações (1–120) para pré-visualizar.",
    previewTotal: "Soma de {{count}} prestações: {{total}}",
    autoPostHint:
      "Opcional: desativado por predefinição. Quando ativado, o cron diário lança automaticamente as prestações vencidas.",
    selectAccount: "Selecionar conta",
    viewSchedules: "Todos os planos",
    runDueAction: "Lançar vencidas",
    readOnlyNotice:
      "Tem apenas acesso de leitura à contabilidade desta empresa.",
    back: "Voltar",
  },
  run: {
    title: "Executar prestações vencidas",
    titleShort: "Executar acréscimos",
    description:
      "Pré-visualize ou lance as prestações mensais vencidas de planos ativos.",
    success: "Execução concluída",
    previewRun: "Pré-visualizar prestações vencidas",
    applyRun: "Lançar prestações vencidas",
    openSchedules: "Ver planos",
    empty:
      "Nenhuma prestação pendente vencida para o mês de referência selecionado.",
    back: "Voltar",
  },
  kind: {
    PREPAID_EXPENSE: "Despesa antecipada",
    DEFERRED_REVENUE: "Rendimento diferido",
    ACCRUED_EXPENSE: "Acréscimo de gasto",
    ACCRUED_REVENUE: "Acréscimo de rendimento",
    ESTIMATED_ITEM: "Item estimado",
    RECURRING: "Lançamento recorrente",
  },
  scheduleStatus: {
    ACTIVE: "Ativo",
    COMPLETED: "Concluído",
    PAUSED: "Em pausa",
    CANCELLED: "Cancelado",
  },
  installmentStatus: {
    PENDING: "Pendente",
    POSTED: "Lançada",
    SKIPPED: "Ignorada",
    FAILED: "Falhada",
  },
  runOutcome: {
    POSTED: "Lançada",
    PREVIEW: "Pré-visualização",
    SKIPPED: "Ignorada",
    FAILED: "Falhada",
  },
  fields: {
    companyId: "Empresa",
    scheduleId: "ID do plano",
    scheduleNumber: "Número do plano",
    kind: "Tipo de plano",
    name: "Nome do plano",
    description: "Descrição",
    evidenceReference: "Referência comprovativa",
    debitAccountId: "Conta de débito",
    creditAccountId: "Conta de crédito",
    currency: "Moeda",
    totalAmount: "Montante total",
    startMonth: "Mês inicial (AAAA-MM)",
    installmentCount: "Prestações (meses)",
    autoPost: "Lançar automaticamente via cron diário",
    status: "Estado",
    asOfMonth: "Mês de referência (AAAA-MM)",
    dryRun: "Simulação",
    installmentIndex: "#",
    periodMonth: "Mês",
    postingDate: "Data de lançamento",
    amount: "Montante",
    journalEntryNumber: "Lançamento no diário",
    lastError: "Último erro",
    postedAt: "Lançado em",
    total: "Total",
    schedules: "Planos",
    installments: "Prestações",
    processedCount: "Processadas",
    postedCount: "Lançadas",
    previewCount: "Pré-visualização",
    skippedCount: "Ignoradas",
    failedCount: "Falhadas",
    completedScheduleCount: "Planos concluídos",
    items: "Itens processados",
  },
  placeholders: {
    name: "ex. Diferimento de seguro anual",
    description: "Amortização mensal do seguro pré-pago",
    evidenceReference: "ex. POL-2026-88 / Contrato n.º 4",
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
    invalidMonth: "Introduza um mês válido no formato AAAA-MM.",
    periodClosed:
      "Nenhum período contabilístico aberto abrange a data de lançamento desta prestação.",
    scheduleNotFound: "Plano não encontrado para esta empresa.",
  },
};
