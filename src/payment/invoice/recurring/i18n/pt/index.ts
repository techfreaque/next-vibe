import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    recurring: "recorrente",
    settings: "configurações",
  },
  settings: {
    title: "Configurações de pagamento da empresa",
    description:
      "Defina o IBAN/BIC impresso nos PDFs e códigos QR das faturas, ative links de pagamento online e faturas recorrentes.",
    saveTitle: "Salvar configurações de pagamento",
    saveSuccess: "Configurações de pagamento salvas",
    loadSuccess: "Configurações de pagamento carregadas",
    bankSection: "Dados para transferência bancária",
    bankAccountHolder: "Titular da conta",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Links de pagamento online",
    stripeEnabled: "Adicionar um link de pagamento online às faturas emitidas",
    stripeAccountLabel: "Nome da conta de pagamentos",
    stripeClearingAccountId: "Conta transitória de pagamentos online",
    autoBookStripePayments:
      "Lançar pagamentos online no razão automaticamente",
    onlinePaymentProvider: "Pagamentos com cartão via",
    onlinePaymentsPaused:
      "Os links de pagamento online estão desligados: nenhum provedor de cartão recebe faturas agora. Seus clientes pagam por transferência para a conta acima.",
    recurringSection: "Automação de faturas recorrentes",
    recurringInvoicesEnabled:
      "Ativar emissão automática agendada de faturas recorrentes para esta empresa",
    saveAction: "Salvar configurações",
    editAction: "Editar configurações",
    notConfigured: "Não configurado",
    enabledLabel: "Ativado",
    disabledLabel: "Desativado",
    back: "Voltar",
    openRecurring: "Faturas recorrentes",
    pickCompany: "Selecione uma empresa para ver as configurações de pagamento",
    retry: "Tentar de novo",
  },
  checkout: {
    title: "Criar link de pagamento do Stripe",
    description:
      "Prepare ou atualize um link do Stripe Checkout para esta fatura emitida.",
    success: "Link de pagamento do Stripe pronto",
    paymentUrl: "Link de pagamento",
    sessionId: "Sessão de checkout",
    amountCents: "Valor em aberto (centavos)",
    reused: "Link existente reutilizado",
    action: "Preparar link de pagamento",
    openPay: "Pagar online",
  },
  recurring: {
    listTitle: "Faturas recorrentes",
    listDescription:
      "Gerencie agendas de faturas mensais, trimestrais e anuais. Desativado por empresa até ativar nas configurações de pagamento.",
    listSuccess: "Agendas recorrentes carregadas",
    createTitle: "Nova agenda de fatura recorrente",
    createDescription:
      "Defina o cliente, a frequência, a próxima execução e os itens da fatura.",
    createSuccess: "Agenda recorrente criada",
    toggleTitle: "Atualizar agenda recorrente",
    toggleDescription:
      "Ative, pause ou defina uma data final para esta agenda.",
    toggleSuccess: "Agenda recorrente atualizada",
    runTitle: "Executar faturas recorrentes vencidas",
    runDescription:
      "Visualize uma prévia ou gere e emita faturas para todas as agendas ativas vencidas.",
    runSuccess: "Execução de faturas recorrentes concluída",
    companyDisabledBanner:
      "A emissão automática recorrente está desativada para esta empresa. Ative em Configurações de pagamento da empresa quando estiver pronto.",
    openSettings: "Configurações de pagamento",
    newSchedule: "Nova agenda",
    runDue: "Executar vencidas agora",
    previewRun: "Prévia das vencidas",
    applyRun: "Emitir faturas vencidas",
    empty: "Nenhuma agenda recorrente ainda",
    emptyHint:
      "Crie uma agenda mensal ou anual para automatizar cobranças repetidas.",
    enabled: "Ativa",
    paused: "Pausada",
    enableAction: "Ativar",
    pauseAction: "Pausar",
    frequency: {
      MONTHLY: "Mensal",
      QUARTERLY: "Trimestral",
      YEARLY: "Anual",
    },
    status: {
      preview: "Vencida (prévia)",
      created: "Rascunho criado",
      issued: "Emitida",
      skipped_ended: "Encerrada",
      failed: "Falhou",
    },
    cronName: "Executor de faturas recorrentes",
    cronDescription:
      "Emite automaticamente faturas recorrentes vencidas para empresas habilitadas.",
  },
  fields: {
    companyId: "Empresa",
    invoiceId: "Fatura",
    scheduleId: "Agenda",
    title: "Título da agenda",
    customerName: "Nome do cliente",
    customerEmail: "E-mail do cliente",
    frequency: "Frequência",
    nextRunDate: "Data da próxima execução",
    endDate: "Data final (opcional)",
    dueDays: "Prazo de pagamento (dias)",
    currency: "Moeda",
    notes: "Observações da fatura",
    lineDescription: "Descrição do item",
    lineQuantity: "Quantidade",
    lineUnitPrice: "Preço unitário",
    lineTaxRate: "Alíquota de IVA (ex.: 0.19)",
    isEnabled: "Ativado",
    autoIssue: "Emitir fatura automaticamente",
    autoSendEmail: "Enviar PDF por e-mail automaticamente via hi@",
    dryRun: "Somente prévia",
    asOfDate: "Data de referência (AAAA-MM-DD)",
    schedules: "Agendas",
    companyEnabled: "Emissão automática da empresa ativada",
    processedCount: "Processadas",
    issuedCount: "Emitidas",
    failedCount: "Falharam",
    items: "Resultados da execução",
    lastRunAt: "Última execução",
  },
  errors: {
    validation: {
      title: "Verifique os dados informados",
      description: "Confira datas, valores e campos obrigatórios.",
    },
    network: {
      title: "Erro de rede",
      description: "Verifique sua conexão e tente de novo.",
    },
    unauthorized: {
      title: "É preciso entrar",
      description:
        "Entre para gerenciar faturas recorrentes e configurações de pagamento.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Seu papel nesta empresa não permite essa ação.",
    },
    notFound: {
      title: "Registro não encontrado",
      description: "A empresa, fatura ou agenda solicitada não existe.",
    },
    server: {
      title: "A operação falhou",
      description: "Tente de novo.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações ainda estão neste formulário.",
    },
    conflict: {
      title: "Ação bloqueada",
      description:
        "Verifique o estado da fatura ou das configurações da empresa.",
    },
  },
};
