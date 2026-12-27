import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Faturação",
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    reminders: "lembretes",
    dunning: "cobrança",
  },
  cron: {
    name: "Executor de lembretes de pagamento de faturas",
    description:
      "Avalia faturas em aberto vencidas para empresas habilitadas e envia lembretes escalonados.",
  },
  policy: {
    title: "Política de lembretes de pagamento",
    titleShort: "Política de lembretes",
    description:
      "Configure os prazos de lembretes automáticos, exclusões de clientes, retenções por disputa e histórico de envios.",
    loadSuccess: "Política de lembretes carregada",
    saveTitle: "Atualizar política de lembretes",
    saveTitleShort: "Atualizar política",
    saveDescription:
      "Salve o calendário de lembretes da empresa, exceções por cliente ou retenções de faturas.",
    saveSuccess: "Política de lembretes atualizada",
    companySection: "Política padrão da empresa",
    scheduleSection: "Cronograma das etapas",
    customTextSection: "Mensagens opcionais por etapa",
    overridesSection: "Exceções e exclusões de clientes",
    holdsSection: "Retenções e disputas em faturas",
    upcomingSection: "Prévia de próximos lembretes",
    deliveriesSection: "Envios recentes de lembretes",
    editAction: "Editar política",
    addOverrideAction: "Adicionar exceção de cliente",
    addHoldAction: "Aplicar retenção",
    placeDisputeHold: "Reter por disputa",
    releaseHold: "Liberar retenção",
    removeOverride: "Remover exceção",
    runRemindersAction: "Executar lembretes",
    saveAction: "Salvar alterações",
    back: "Voltar",
    retry: "Tentar novamente",
    pickCompany:
      "Selecione uma empresa para gerenciar as políticas de lembretes",
    enabledLabel: "Lembretes automáticos ativados",
    disabledLabel: "Lembretes automáticos desativados",
    excludedLabel: "Excluído",
    activeLabel: "Ativa",
    releasedLabel: "Liberada",
    notConfigured: "Não configurado",
    daysBeforeDue: "{{days}} dias antes do vencimento",
    daysAfterDue: "{{days}} dias em atraso",
    noOverrides: "Nenhuma exceção ou exclusão de cliente configurada.",
    noHolds: "Nenhuma retenção de fatura registrada.",
    noUpcoming: "Nenhuma fatura está elegível para lembrete no momento.",
    noDeliveries: "Nenhum envio de lembrete registrado ainda.",
    disabledBanner:
      "Os lembretes automáticos estão desativados para esta empresa. Ative-os nas configurações da política quando estiver pronto.",
    stageOrderInvalid:
      "As etapas devem ser estritamente crescentes (Etapa 1 < Etapa 2 < Etapa 3).",
    customerEmailRequired:
      "É necessário um e-mail de cliente válido para uma exceção.",
    invoiceIdRequired:
      "Selecione uma fatura pertencente a esta empresa para atualizar a retenção.",
    invoiceNotInCompany: "A fatura não foi encontrada na empresa selecionada.",
  },
  run: {
    title: "Executar lembretes de pagamento",
    titleShort: "Lembrar",
    description:
      "Visualize ou envie lembretes escalonados para faturas em aberto vencidas.",
    success: "Execução de lembretes concluída",
    previewRun: "Conferir mensagens",
    applyRun: "Enviar lembretes revisados",
    openPolicy: "Política de lembretes",
    empty: "Nenhuma fatura exigiu ação de lembrete para esta data.",
    companyDisabled:
      "Os lembretes automáticos estão desativados atualmente para esta empresa.",
    reviewAgain:
      "Alguns lembretes mudaram ou já não podem ser enviados. Confira as mensagens atuais antes de enviar novamente.",
    single: {
      title: "Lembrete de pagamento",
      hint: "Leia a mensagem e depois envie. Nada sai antes disso.",
      subject: "Assunto",
      send: "Enviar lembrete",
      sent: "Lembrete enviado",
      sentHint: "Foi enviado para {{email}}.",
      failed: "O lembrete não foi enviado",
      changed:
        "A fatura ou o cliente mudou desde que você leu a mensagem. Leia de novo antes de enviar.",
      showAgain: "Mostrar a mensagem de novo",
      allSent: "O último lembrete já foi enviado",
      nothing:
        "Esta fatura já teve os três lembretes. Ligue para o cliente ou combine uma nova data.",
      notNeeded: "Esta fatura não precisa de lembrete",
      noEmail:
        "O cliente não tem e-mail. Adicione no cadastro dele e volte aqui.",
      disputed: "Esta fatura está em disputa. Resolva isso primeiro.",
      excluded:
        "Este cliente ou esta fatura está fora dos lembretes. Você pode mudar isso na política de lembretes.",
      paid: "Esta fatura já está paga.",
      cancelled: "Esta fatura foi cancelada.",
    },
  },
  stages: {
    pre_due: "Aviso antes do vencimento",
    stage_1: "1.º lembrete",
    stage_2: "2.º lembrete",
    stage_3: "3.º lembrete",
  },
  deliveryStatus: {
    pending: "Pendente",
    sent: "Enviado",
    failed: "Falhou",
    stopped: "Interrompido",
    preview: "Prévia",
    skipped: "Ignorado",
  },
  stopReasons: {
    paid: "Paga / liquidada",
    disputed: "Em disputa",
    excluded: "Excluída",
    cancelled: "Cancelada / anulada",
    no_recipient: "E-mail do destinatário ausente",
  },
  holdReasons: {
    disputed: "Fatura em disputa",
    excluded: "Excluída dos lembretes",
    arrangement: "Acordo de pagamento",
  },
  actions: {
    save_policy: "Política da empresa",
    upsert_customer_override: "Exceção / exclusão de cliente",
    delete_customer_override: "Remover exceção de cliente",
    set_hold: "Aplicar retenção de fatura",
    release_hold: "Liberar retenção de fatura",
  },
  fields: {
    companyId: "Empresa",
    action: "Operação",
    enabled: "Ativar lembretes automáticos",
    excluded: "Excluir de lembretes automáticos",
    preDueDays: "Aviso pré-vencimento (dias antes)",
    stage1Days: "1.º lembrete (dias de atraso)",
    stage2Days: "2.º lembrete (dias de atraso)",
    stage3Days: "3.º lembrete (dias de atraso)",
    customStage1Text: "Nota personalizada 1.º lembrete",
    customStage2Text: "Nota personalizada 2.º lembrete",
    customStage3Text: "Nota personalizada 3.º lembrete",
    customerEmail: "E-mail do cliente",
    invoiceId: "Fatura",
    invoiceNumber: "Número da fatura",
    holdReason: "Motivo da retenção",
    holdNote: "Nota da retenção",
    asOfDate: "Data de referência (AAAA-MM-DD)",
    dryRun: "Somente prévia simulada",
    stage: "Etapa",
    status: "Status",
    stopReason: "Motivo da interrupção",
    openAmount: "Saldo em aberto",
    dueDate: "Data de vencimento",
    daysOverdue: "Dias em atraso",
    attemptCount: "Tentativas",
    sentAt: "Enviado em",
    scheduledForDate: "Data programada",
    recipientEmail: "Destinatário",
    processedCount: "Avaliadas",
    sentCount: "Enviados",
    previewCount: "Pré-visualizados",
    stoppedCount: "Interrompidos",
    failedCount: "Falhas",
    skippedCount: "Ignorados",
    items: "Resultados",
    saved: "Salvo",
    canManage: "Pode gerenciar",
    policy: "Política padrão",
    customerOverrides: "Exceções de clientes",
    holds: "Retenções de faturas",
    recentDeliveries: "Envios recentes",
    upcomingPreview: "Próximos lembretes",
  },
  email: {
    templateName: "Lembrete de pagamento de fatura",
    templateDescription:
      "Aviso de lembrete escalonado com saldo em aberto, dados bancários e link da fatura.",
    templateCategory: "Faturação",
    preview: {
      companyName: {
        label: "Empresa emissora",
        description: "Nome da empresa que envia o lembrete",
      },
      invoiceNumber: {
        label: "Número da fatura",
        description: "Número de referência da fatura",
      },
      stage: {
        label: "Etapa",
        description: "pre_due, stage_1, stage_2 ou stage_3",
      },
      openAmountFormatted: {
        label: "Saldo em aberto",
        description: "Valor restante formatado com moeda",
      },
      dueDate: {
        label: "Data de vencimento",
        description: "Data de vencimento original da fatura",
      },
    },
    subject: {
      pre_due:
        "Vencimento próximo da fatura {{invoiceNumber}} ({{companyName}})",
      stage_1:
        "Lembrete de pagamento da fatura {{invoiceNumber}} ({{companyName}})",
      stage_2:
        "Segundo lembrete de pagamento da fatura {{invoiceNumber}} ({{companyName}})",
      stage_3:
        "Último lembrete de pagamento da fatura {{invoiceNumber}} ({{companyName}})",
    },
    headline: {
      pre_due: "Vencimento próximo da fatura",
      stage_1: "Lembrete de pagamento",
      stage_2: "Segundo lembrete de pagamento",
      stage_3: "Último lembrete de pagamento",
    },
    previewText:
      "Fatura {{invoiceNumber}}: saldo em aberto {{amount}}, vencimento {{dueDate}}.",
    greeting: "Olá {{customerName}},",
    greetingFallback: "Olá,",
    intro: {
      pre_due:
        "Este é um lembrete cortês de que a fatura {{invoiceNumber}} de {{companyName}} vence em {{dueDate}}. O saldo em aberto é {{amount}}.",
      stage_1:
        "De acordo com nossos registros, a fatura {{invoiceNumber}} de {{companyName}} venceu em {{dueDate}} e possui saldo em aberto de {{amount}}.",
      stage_2:
        "Estamos entrando em contato novamente sobre a fatura {{invoiceNumber}} de {{companyName}}, vencida em {{dueDate}}, com saldo em aberto de {{amount}}.",
      stage_3:
        "A fatura {{invoiceNumber}} de {{companyName}}, vencida em {{dueDate}}, ainda apresenta um saldo em aberto de {{amount}}. Por favor, providencie o pagamento ou fale conosco se houver alguma dúvida.",
    },
    detailsHeading: "Detalhes da fatura e pagamento",
    invoiceLabel: "Número da fatura: {{invoiceNumber}}",
    dueDateLabel: "Data de vencimento: {{dueDate}}",
    openAmountLabel: "Saldo em aberto: {{amount}}",
    referenceLabel: "Referência de pagamento: {{reference}}",
    variableSymbolLabel: "Símbolo variável: {{variableSymbol}}",
    accountHolderLabel: "Titular da conta: {{accountHolder}}",
    ibanLabel: "IBAN: {{iban}}",
    bicLabel: "BIC / SWIFT: {{bic}}",
    viewInvoiceCta: "Ver fatura e opções de pagamento",
    viewInvoiceLinkLine: "Ver fatura online: {{paymentUrl}}",
    alreadyPaidNote:
      "Se você já realizou o pagamento, por favor desconsidere este aviso.",
    signoff: "Atenciosamente,\n{{companyName}}",
  },
  errors: {
    validation: {
      title: "Verifique os dados",
      description:
        "Verifique as datas, os intervalos das etapas e os campos obrigatórios.",
    },
    network: {
      title: "Erro de rede",
      description: "Verifique sua conexão e tente novamente.",
    },
    unauthorized: {
      title: "Login obrigatório",
      description: "Entre para gerenciar lembretes de pagamento de faturas.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Sua função na empresa não permite esta ação.",
    },
    notFound: {
      title: "Registro não encontrado",
      description: "A empresa ou fatura solicitada não foi encontrada.",
    },
    server: {
      title: "Falha na operação",
      description: "Ocorreu um erro inesperado. Tente novamente.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado. Tente novamente.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações ainda estão neste formulário.",
    },
    conflict: {
      title: "Ação bloqueada",
      description: "O estado do lembrete impediu esta atualização.",
    },
  },
};
