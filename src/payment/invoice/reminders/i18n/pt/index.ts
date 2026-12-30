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
    title: "Lembretes de pagamento",
    titleShort: "Lembretes",
    description:
      "Quando os clientes são lembrados de uma fatura em aberto, quem não recebe lembrete e o que já foi enviado.",
    loadSuccess: "Lembretes carregados",
    saveTitle: "Alterar lembretes de pagamento",
    saveTitleShort: "Alterar lembretes",
    saveDescription:
      "Defina os dias para todos, crie uma regra para um cliente ou pause uma única fatura.",
    saveSuccess: "Salvo",
    companySection: "Para todos os clientes",
    scheduleSection: "Quando o lembrete é enviado",
    customTextSection: "Seu próprio texto no e-mail (opcional)",
    overridesSection: "Clientes com regra própria",
    holdsSection: "Faturas pausadas",
    upcomingSection: "Para enviar hoje",
    deliveriesSection: "Enviados até agora",
    editAction: "Alterar",
    addOverrideAction: "Adicionar cliente",
    addHoldAction: "Pausar uma fatura",
    placeDisputeHold: "Pausar",
    releaseHold: "Voltar a lembrar",
    removeOverride: "Remover",
    runRemindersAction: "Ler e enviar",
    saveAction: "Salvar",
    back: "Voltar",
    retry: "Tentar novamente",
    pickCompany: "Escolha uma empresa para ver os lembretes dela",
    enabledLabel: "Ligados",
    disabledLabel: "Desligados",
    excludedLabel: "Sem lembretes",
    releasedLabel: "Pausa encerrada",
    notConfigured: "Nenhum",
    daysBeforeDue: "{{days}} dias antes do vencimento",
    daysAfterDue: "{{days}} dias após o vencimento",
    noOverrides: "Todos os clientes seguem a regra acima.",
    noHolds: "Nenhuma fatura está pausada.",
    noUpcoming: "Nenhum lembrete para hoje.",
    noDeliveries: "Nada enviado ainda.",
    disabledBanner:
      "Nenhum lembrete sai sozinho. Você ainda pode enviar um a partir de cada fatura.",
    stageOrderInvalid: "Cada lembrete precisa vir depois do anterior.",
    customerEmailRequired: "Escolha um cliente com e-mail.",
    invoiceIdRequired: "Escolha uma fatura.",
    invoiceNotInCompany: "Esta fatura é de outra empresa.",
    ownDays: "{{first}}, {{second}} e {{third}} dias após o vencimento",
    pausedLabel: "Pausada",
    noUpcomingOff:
      "Ligue os lembretes e as faturas que precisam de um aparecem aqui.",
  },
  run: {
    title: "Enviar lembretes de pagamento",
    titleShort: "Enviar lembretes",
    description: "Leia cada mensagem antes. Nada sai até você enviar.",
    success: "Lembretes enviados",
    previewRun: "Mostrar mensagens",
    applyRun: "Enviar todos ({{count}})",
    openPolicy: "Configurar lembretes",
    empty: "Nenhum lembrete para este dia",
    reviewAgain:
      "Alguns lembretes mudaram nesse meio-tempo e não foram enviados. Mostre as mensagens de novo e leia.",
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
        "Este cliente ou esta fatura não recebe lembretes. Você pode mudar isso nas configurações de lembretes.",
      paid: "Esta fatura já está paga.",
      cancelled: "Esta fatura foi cancelada.",
    },
    emptyHint:
      "Ou nenhuma fatura está atrasada o bastante, ou os lembretes automáticos estão desligados. Os dias ficam nas configurações.",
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
    stopped: "Não enviado",
    preview: "Ainda não enviado",
    skipped: "Ignorado",
  },
  stopReasons: {
    paid: "Já paga",
    disputed: "Contestada pelo cliente",
    excluded: "Não recebe lembretes",
    cancelled: "Cancelada",
    no_recipient: "Sem e-mail",
  },
  arrangement: {
    action: "Anotar promessa de pagamento",
    note: "Quando o cliente disse que vai pagar?",
    example: "Por exemplo, na próxima sexta",
    save: "Salvar promessa",
    saved: "Promessa de pagamento salva",
    remaining:
      "A fatura continua em aberto. Os lembretes ficam pausados até você reativá-los.",
    pause: "Os lembretes desta fatura ficam pausados até você reativá-los.",
    invoice: "Ver fatura",
    overdue: "Faturas em atraso",
  },
  holdReasons: {
    disputed: "O cliente contesta a fatura",
    excluded: "Esta fatura não deve receber lembretes",
    arrangement: "Combinamos pagar mais tarde",
  },
  actions: {
    save_policy: "Lembretes para todos os clientes",
    upsert_customer_override: "Regra para um cliente",
    delete_customer_override: "Remover a regra de um cliente",
    set_hold: "Pausar lembretes de uma fatura",
    release_hold: "Voltar a lembrar de uma fatura",
  },
  fields: {
    companyId: "Empresa",
    action: "O que você quer fazer?",
    enabled: "Enviar lembretes automaticamente",
    excluded: "Não enviar nenhum lembrete",
    preDueDays: "Aviso, dias antes do vencimento (vazio: nenhum)",
    stage1Days: "1º lembrete, dias após o vencimento",
    stage2Days: "2º lembrete, dias após o vencimento",
    stage3Days: "3º lembrete, dias após o vencimento",
    customStage1Text: "Texto extra no 1º lembrete",
    customStage2Text: "Texto extra no 2º lembrete",
    customStage3Text: "Texto extra no 3º lembrete",
    customerEmail: "Cliente",
    invoiceId: "Fatura",
    invoiceNumber: "Número da fatura",
    holdReason: "Motivo",
    holdNote: "Nota para você",
    asOfDate: "Para enviar em",
    dryRun: "Só mostrar, não enviar nada",
    stage: "Lembrete",
    status: "Status",
    stopReason: "Por que não foi enviado",
    openAmount: "Falta pagar",
    dueDate: "Data de vencimento",
    daysOverdue: "Dias em atraso",
    attemptCount: "Tentativas",
    sentAt: "Enviado em",
    scheduledForDate: "Data",
    recipientEmail: "Para",
    processedCount: "Faturas verificadas",
    sentCount: "Enviados",
    previewCount: "Prontos para enviar",
    stoppedCount: "Não enviados",
    failedCount: "Falhas",
    skippedCount: "Ignorados",
    items: "Resultados",
    saved: "Salvo",
    canManage: "Pode gerenciar",
    policy: "Para todos os clientes",
    customerOverrides: "Clientes com regra própria",
    holds: "Faturas pausadas",
    recentDeliveries: "Enviados até agora",
    upcomingPreview: "Para enviar hoje",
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
  actionHints: {
    save_policy: "Vale para todos os clientes sem regra própria.",
    upsert_customer_override:
      "Não envie lembretes a este cliente ou envie em outros dias.",
    delete_customer_override: "Depois disso, a regra para todos volta a valer.",
    set_hold: "Nenhum lembrete desta fatura sai até você encerrar a pausa.",
    release_hold: "A partir de agora esta fatura volta a receber lembretes.",
  },
};
