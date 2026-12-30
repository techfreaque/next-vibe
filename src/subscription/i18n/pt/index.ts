import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "cancelada",
    scheduled: "termina no fim do período",
    protectiveIntro:
      "A proteção contra fraude com cartões terminou esta subscrição. Exclua-a das estatísticas de cancelamento e dispense os e-mails de opinião ou de recuperação do cliente.",
    disputedIntro:
      "O emissor do cartão sinalizou ou contestou o pagamento. O montante foi reembolsado e o plano terminou. Dispense os e-mails de opinião ou de recuperação do cliente. Este aviso substitui qualquer aviso anterior que não indicasse o motivo.",
    plan: "Plano",
    provider: "Prestador",
    status: "Estado",
    accessEnds: "Fim do acesso",
    subscribed: "Data de subscrição",
    gross: "Montante bruto pago",
    refunded: "Montante reembolsado",
    net: "Receita líquida",
    trigger: "Motivo do evento",
    reason: "Motivo",
    feedback: "Opinião",
    comment: "Comentário",
    source: "Canal de comunicação",
    case: "ID do caso",
    refund: "Reembolso por contestação do emissor",
    user: "ID de utilizador",
    subscription: "ID de subscrição",
    unknown: "motivo não indicado",
    days: "{{count}} dias",
    active: "até terminar o acesso",
    protective: "reembolso preventivo por fraude com cartão",
    actorAdmin: "pela administração",
    actorCard: "automático devido a cartão bloqueado",
    actorRule:
      "automático segundo a regra de risco para um pacote de créditos num plano novo e por usar",
  },
  // Import checkout translations
  checkout: {
    // Main checkout titles and descriptions
    title: "Criar checkout de assinatura",
    description: "Crie uma sessão de checkout no Stripe para a assinatura",
    category: "Assinatura",

    // Tags
    tags: {
      subscription: "assinatura",
      checkout: "checkout",
      stripe: "stripe",
    },

    // Form configuration
    form: {
      title: "Configuração do checkout",
      description: "Defina os parâmetros da sessão de checkout",
      fields: {
        planId: {
          label: "Plano de assinatura",
          description: "Selecione o plano da assinatura",
          placeholder: "Escolha um plano",
        },
        billingInterval: {
          label: "Frequência de cobrança",
          description: "Selecione a frequência da cobrança",
          placeholder: "Escolha a frequência de cobrança",
        },
        provider: {
          label: "Provedor de pagamento",
          description: "Escolha como você quer pagar",
          placeholder: "Selecione o provedor de pagamento",
        },
        metadata: {
          label: "Metadados",
          description: "Metadados adicionais da sessão de checkout",
          placeholder: "Informe os metadados em JSON",
        },
      },
    },

    // Response fields
    response: {
      success: "Sessão de checkout criada",
      sessionId: "ID da sessão do Stripe",
      checkoutUrl: "URL do checkout",
      message: "Mensagem de status",
    },

    // Error types
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Erro na conexão de rede",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Os dados estão em conflito",
      },
    },

    // Success types
    success: {
      title: "Sucesso",
      description: "Sessão de checkout criada",
    },

    // POST endpoint specific translations
    post: {
      title: "Criar sessão de checkout",
      description: "Crie uma sessão de checkout para a assinatura",
      form: {
        title: "Configuração da sessão de checkout",
        description: "Defina os parâmetros da sessão de checkout",
      },
      response: {
        title: "Resposta do checkout",
        description: "Dados retornados pela sessão de checkout",
      },
      errors: {
        alreadySubscribed: {
          title: "Você já tem uma assinatura",
          description: "Você já tem uma assinatura ativa",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros do checkout inválidos",
          reason: {
            enterpriseCustomPricing:
              "O plano ENTERPRISE exige um preço personalizado",
          },
        },
        network: {
          title: "Erro de rede",
          description: "Erro na conexão de rede",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Autenticação obrigatória",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Sessão de checkout não encontrada",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações que ainda não foram salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados estão em conflito",
        },
      },
      success: {
        title: "Sucesso",
        description: "Sessão de checkout criada",
      },
    },

    // General error message
    error: "Ocorreu um erro no checkout",

    // Subscription plan labels
    plans: {
      starter: {
        title: "Starter",
      },
    },

    // Billing interval labels
    billing: {
      monthly: "Mensal",
      yearly: "Anual",
    },
  },

  // Main subscription domain
  category: "Cobrança",

  // Tags
  tags: {
    subscription: "assinatura",
    billing: "cobrança",
    get: "consulta",
    create: "criação",
    update: "atualização",
    cancel: "cancelamento",
  },

  // Subscription plans
  plans: {
    starter: {
      title: "Plano Starter",
    },
    professional: {
      title: "Plano Professional",
    },
    premium: {
      title: "Plano Premium",
    },
    enterprise: {
      title: "Plano Enterprise",
    },
  },

  // Billing intervals
  billing: {
    monthly: "Mensal",
    yearly: "Anual",
  },

  // GET endpoint
  get: {
    title: "Consultar assinatura",
    titleShort: "Minha assinatura",
    description: "Consulte os dados da sua assinatura atual",
    form: {
      title: "Dados da assinatura",
      description: "Veja as informações da sua assinatura atual",
    },
  },

  // POST endpoint
  post: {
    title: "Criar assinatura",
    titleShort: "Criar sessão",
    description: "Crie uma assinatura",
    form: {
      title: "Criação de assinatura",
      description: "Crie uma assinatura com o plano selecionado",
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira os dados da assinatura e tente novamente",
      },
      network: {
        title: "Erro de conexão",
        description:
          "Não foi possível conectar. Confira sua conexão com a internet",
      },
      unauthorized: {
        title: "Entre para continuar",
        description: "Entre na sua conta para criar uma assinatura",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para criar uma assinatura",
      },
      notFound: {
        title: "Plano não encontrado",
        description: "Não encontramos o plano que você escolheu",
      },
      server: {
        title: "Algo deu errado",
        description: "Não foi possível criar sua assinatura. Tente novamente",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
      conflict: {
        title: "A assinatura já existe",
        description: "Você já tem uma assinatura ativa",
      },
    },
    success: {
      title: "Assinatura criada",
      description: "Sua assinatura está ativa",
    },
  },

  // PUT endpoint
  put: {
    title: "Atualizar assinatura",
    titleShort: "Atualizar assinatura",
    description: "Atualize uma assinatura existente",
    form: {
      title: "Atualização da assinatura",
      description: "Altere seu plano ou a frequência de cobrança",
    },
    errors: {
      validation: {
        title: "Atualização inválida",
        description: "Confira suas alterações e tente novamente",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível salvar suas alterações. Tente novamente",
      },
      unauthorized: {
        title: "Entre para continuar",
        description: "Entre na sua conta para atualizar a assinatura",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta assinatura",
      },
      notFound: {
        title: "Assinatura não encontrada",
        description: "Não encontramos a assinatura que você quer atualizar",
      },
      server: {
        title: "Falha na atualização",
        description: "Não foi possível salvar suas alterações. Tente novamente",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito na atualização",
        description:
          "Sua assinatura mudou. Atualize a página e tente novamente",
      },
    },
    submit: {
      label: "Atualizar assinatura",
      loading: "Atualizando...",
    },
    success: {
      title: "Assinatura atualizada",
      description: "As alterações na sua assinatura foram salvas",
    },
  },

  // DELETE endpoint
  delete: {
    title: "Cancelar assinatura",
    titleShort: "Cancelar assinatura",
    description: "Cancele sua assinatura",
    warning:
      "Se você cancelar, seu acesso termina no fim do período de cobrança.",
    form: {
      title: "Cancelamento da assinatura",
      description: "Cancele sua assinatura e ajuste as opções, se quiser",
    },
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Confira os dados do cancelamento e tente novamente",
      },
      network: {
        title: "Erro de conexão",
        description:
          "Não foi possível processar o cancelamento. Tente novamente",
      },
      unauthorized: {
        title: "Entre para continuar",
        description: "Entre na sua conta para cancelar a assinatura",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para cancelar esta assinatura",
      },
      notFound: {
        title: "Assinatura não encontrada",
        description: "Não encontramos a assinatura que você quer cancelar",
      },
      server: {
        title: "Falha no cancelamento",
        description:
          "Não foi possível cancelar sua assinatura. Tente novamente",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente novamente",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito no cancelamento",
        description:
          "O status da sua assinatura mudou. Atualize a página e tente novamente",
      },
    },
    submit: {
      label: "Cancelar assinatura",
      loading: "Cancelando...",
    },
    success: {
      title: "Assinatura cancelada",
      description: "Confirmamos o cancelamento da sua assinatura",
    },
  },

  // Form fields
  form: {
    fields: {
      planId: {
        label: "Plano de assinatura",
        description: "Selecione o plano da sua assinatura",
        placeholder: "Escolha um plano",
      },
      billingInterval: {
        label: "Frequência de cobrança",
        description: "Selecione a frequência da cobrança",
        placeholder: "Escolha a frequência de cobrança",
      },
      payOnce: {
        label: "Pagar uma vez por 30 dias",
        description:
          "UPI, só na Índia. Um pagamento cobre 30 dias de um plano mensal e nunca renova.",
      },
      prefillPaymentEmail: {
        label: "Preencher meu e-mail na página de pagamento",
        description:
          "Só para cripto e cartão via NOWPayments. Enviamos seu e-mail confirmado para a ChangeNOW, que opera essa página de pagamento, para você não precisar digitá-lo. Desligado, o campo fica vazio.",
      },
      provider: {
        label: "Provedor de pagamento",
        description: "Selecione seu provedor de pagamento",
      },
      catalogProductId: {
        label: "Produto do catálogo",
        description: "Vincule um produto do catálogo a esta assinatura",
      },
      cancelAtPeriodEnd: {
        label: "Cancelar no fim do período",
        description: "Cancele a assinatura no fim do período atual",
      },
      reason: {
        label: "Por que você quer cancelar?",
        description: "Opcional. Escolha o motivo que mais se aproxima do seu.",
        placeholder: "Escolha um motivo",
      },
      comment: {
        label: "O que a gente pode melhorar?",
        description: "Opcional. Sua mensagem vai direto para a equipe.",
        placeholder: "O que teria feito você ficar?",
      },
    },
  },

  // Response fields
  response: {
    checkoutUrl: "URL do checkout",
    sessionId: "ID da sessão",
    hasSubscription: "Tem assinatura",
    id: "ID da assinatura",
    userId: "ID do usuário",
    status: "Status da assinatura",
    planId: "ID do plano",
    billingInterval: "Frequência de cobrança",
    currentPeriodStart: "Início do período atual",
    currentPeriodEnd: "Fim do período atual",
    renewalCharge: "Próxima cobrança",
    accountCurrency: "Moeda da conta",
    cancelAtPeriodEnd: "Cancelar no fim do período",
    cancelAt: "Cancelamento previsto para",
    canceledAt: "Cancelada em",
    endedAt: "Encerrada em",
    gracePeriodEndsAt: "Fim do prazo de carência",
    retryPaymentUrl: "URL para tentar o pagamento de novo",
    cardCountry: "País do cartão",
    recentCardAuthFailure: "Falha recente na autenticação do cartão",
    oneTime: "Pago uma vez",
    canPayAgain: "Pode pagar de novo",
    canKeep: "Pode ser mantido",
    upiAvailable: "UPI disponível",
    checkoutProviders: "Formas de pagamento disponíveis",
    nowPaymentsAcceptsCards: "O checkout em cripto aceita cartão",
    cardPaymentsBlocked: "Pagamentos com cartão bloqueados",
    cryptoMinUsd: "Valor mínimo em cripto (USD)",
    unpaidCheckout: "Checkout não concluído",
    trialStart: "Início do período de teste",
    trialEnd: "Fim do período de teste",
    success: "Operação concluída",
    message: "Mensagem de status",
    subscriptionId: "ID da assinatura",
    stripeCustomerId: "ID de cliente no Stripe",
    updatedFields: "Campos atualizados",
    endsAt: "Termina em",
    createdAt: "Criado em",
    updatedAt: "Atualizado em",
    provider: "Provedor de pagamento",
    providerSubscriptionId: "ID da assinatura no provedor",
  },

  // Error types
  errors: {
    tierChange: {
      pastDue:
        "Sua última renovação ainda está pendente. Renove o plano primeiro e depois troque.",
      notActive: "Seu plano está inativo. Assine um novo plano.",
      oneTime:
        "Este plano foi pago uma única vez. Escolha o próximo quando ele terminar.",
      cryptoNotSupported:
        "Planos pagos em cripto só podem mudar no fim do período. Escolha o próximo quando o atual terminar.",
      paymentRequired:
        "Seu banco pediu confirmação para a mudança de plano. Abra a fatura para concluir: {{url}}",
      failed: "Não foi possível mudar de plano: {{error}}",
      upgraded:
        "Você passou para o plano {{plan}} e recebeu {{credits}} créditos extras para este período.",
      changed: "Você mudou para o plano {{plan}}.",
      downgraded:
        "Você passa para o plano {{plan}} na próxima renovação. Até lá, seus créditos atuais continuam disponíveis.",
      unchanged: "Você já está nesse plano.",
      yearlyAtRenewal:
        "Planos anuais mudam na renovação, assim nenhum mês pago se perde. Escolha o novo plano quando o ano terminar ou fale com o suporte para mudar antes.",
      cardUnavailable:
        "O pagamento com cartão está indisponível agora. Tente mais tarde ou fale com o suporte e mudamos seu plano.",
      checkoutOpened: "Abrindo o pagamento do novo plano...",
    },
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da assinatura inválidos",
    },
    network: {
      title: "Erro de rede",
      description: "Erro na conexão de rede",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Autenticação obrigatória",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem acesso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Assinatura não encontrada",
    },
    not_found: "Assinatura não encontrada",
    not_found_description: "Não encontramos a assinatura solicitada",
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    serverError: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações que ainda não foram salvas",
    },
    use_checkout_flow: "Use o checkout para contratar uma assinatura",
    use_checkout_flow_description:
      "Para criar uma assinatura, conclua a compra pelo checkout.",
    conflict: {
      title: "Conflito",
      description: "Os dados estão em conflito",
    },
    sync_failed:
      "Não foi possível sincronizar a assinatura com o banco de dados",
    database_error: "Erro no banco de dados: {{error}}",
    create_crashed: "Não foi possível criar a assinatura",
    cancel_failed: "Não foi possível cancelar a assinatura: {{error}}",
    user_not_found: "Usuário não encontrado",
    stripe_customer_creation_failed:
      "Não foi possível criar o cliente no Stripe",
    not_implemented_on_native:
      "O método {{method}} não está disponível no app nativo. Use a versão web para realizar esta operação.",
    no_provider_id: "ID do provedor de pagamento não encontrado",
  },

  sync: {
    failed: "Não foi possível sincronizar a assinatura: {{error}}",
    stripe_error: "Erro de sincronização com o Stripe: {{error}}",
    success: "Assinatura sincronizada",
  },

  // Cancel operation
  cancel: {
    success: "Assinatura cancelada",
  },

  // Success types
  success: {
    title: "Sucesso",
    description: "Operação concluída",
  },

  // Status translations
  status: {
    incomplete: "Incompleta",
    incomplete_expired: "Incompleta e expirada",
    trialing: "Em teste",
    active: "Ativa",
    pastDue: "Em atraso",
    canceled: "Cancelada",
    unpaid: "Não paga",
    paused: "Pausada",
  },

  // Email translations
  payOnce: {
    picked: "{{plan}} com {{credits}} créditos para {{days}} dias",
    credits: "{{credits}} créditos para {{days}} dias",
    note: "Com UPI, você paga uma vez por {{days}} dias e não renova sozinho. Com cartão, renova todo mês.",
    status: "Pago uma vez, ativo até {{date}}. Não renova sozinho.",
    payAgain: "Pagar os próximos {{days}} dias",
    payAgainHint:
      "Os novos {{days}} dias começam em {{date}}, então você não perde nenhum.",
    nothingToCancel:
      "Este plano foi pago uma única vez e termina sozinho. Não há nada para cancelar.",
  },
  email: {
    success: {
      headline: "Tudo pronto. Sem censura e sem sermão.",
      subject: "Sua assinatura do {{appName}} está ativa",
      previewText:
        "Tudo pronto, {{privateName}}. São {{subscriptionCredits}} créditos por mês, {{modelCount}} modelos de chat e zero restrições.",
      activeBadge: "Ativa",
      greeting: "Oi, {{privateName}},",
      intro:
        "Sua assinatura do {{appName}} está ativa. Desde já, todos os {{modelCount}} modelos de chat estão à sua disposição.",
      models: {
        title: "{{modelCount}} modelos de chat em três categorias",
        sample: "Uma seleção dos modelos disponíveis:",
        mainstream: "Convencionais",
        mainstreamHint: "Modelos de IA de fornecedores conhecidos.",
        open: "Código aberto",
        openHint: "Modelos de IA com pesos publicamente disponíveis.",
        uncensored: "Sem censura",
        uncensoredHint: "Modelos de IA com menos restrições de conteúdo.",
      },
      included: {
        title: "Sua assinatura inclui:",
        credits:
          "{{subscriptionCredits}} créditos por mês, com renovação automática",
        creditsOnce: "{{subscriptionCredits}} créditos, prontos para usar",
        ends: "Pago uma vez, ativo até {{date}}. Não renova sozinho",
        nolimits: "Use seus créditos quando quiser, sem limite diário",
        uncensored:
          "Acesso a modelos de IA sem censura para perguntas polêmicas, debates críticos e temas tabu",
        cancel: "Cancele quando quiser nas configurações da conta",
      },
      cta: "Começar a conversar",
      packs: {
        title: "Créditos extras, sempre disponíveis",
        description:
          "Se precisar de créditos extras, você pode comprar {{packCredits}} créditos por {{packPrice}} quando quiser. Eles somam ao saldo mensal e não expiram.",
      },
      manageOnce: "Veja seu plano quando quiser nas",
      manage: "Gerencie ou cancele sua assinatura a qualquer momento nas",
      manageLink: "configurações da sua conta",
      signoff: "Boas conversas,\nEquipe {{appName}}",
    },
  },

  // Email template metadata (for preview registry)
  emailTemplates: {
    success: {
      name: "E-mail de confirmação da assinatura",
      description: "E-mail que confirma a ativação da assinatura",
      category: "assinatura",
      preview: {
        privateName: {
          label: "Nome do usuário",
          description: "Nome de exibição do usuário",
        },
        userId: {
          label: "ID do usuário",
          description: "Identificador único do usuário",
        },
        leadId: {
          label: "ID do lead",
          description: "Identificador do lead associado",
        },
        planName: {
          label: "Nome do plano",
          description: "Nome do plano de assinatura",
        },
      },
    },
  },

  // Widget-specific keys (cancel confirmation dialog, etc.)
  widget: {
    renewal: {
      label: "Renovação automática",
      turnOff: "Desativar a renovação automática",
      title: "Desativar a renovação automática?",
      description:
        "Você terá acesso até o fim do período de cobrança atual. Sua assinatura não será renovada.",
      keep: "Manter a renovação automática",
    },
    back: "Voltar",
    confirm: {
      title: "Cancelar sua assinatura?",
      description:
        "Seu acesso termina no fim do período de cobrança. Depois de confirmar, você não pode desfazer o cancelamento.",
      cancel: "Manter assinatura",
      proceed: "Sim, cancelar",
    },
  },

  // Widget display keys
  title: "Sua assinatura",
  description: "Gerencie sua assinatura e suas cobranças",
  notAvailable: "N/D",
  canceledOn: "Cancelada em",
  endedOn: "Encerrada em",
  billingInterval: "Frequência de cobrança",
  currentPeriodStart: "Início do período atual",
  endsOn: "Termina em",
  nextBillingDate: "Próxima cobrança",
  cancellation: {
    title: "Cancelamento agendado",
    description:
      "Sua assinatura será cancelada em {{date}}. Seu acesso continua até essa data.",
    keep: {
      button: "Continuar com {{plan}}",
      note:
        "Se você mantiver, hoje não paga nada. Depois ela renova em {{date}}.",
      notePrice:
        "Se você mantiver, hoje não paga nada e em {{date}} paga {{price}}.",
      failed:
        "Não deu certo. O {{plan}} ainda termina na data indicada. Tente de novo.",
    },
  },
  canceled: {
    title: "Assinatura encerrada",
    description:
      "Sua assinatura terminou. Renove para voltar a usar todos os recursos.",
  },
  pastDue: {
    renewalPaused: "A renovação do seu plano no cartão falhou",
    title: "Seu último pagamento não foi aprovado",
    description:
      "Seu plano continua ativo até {{date}}. Até lá, você pode comprar um pacote de créditos.",
    reason:
      "É comum o banco aguardar sua confirmação por 3D Secure ou por código de uso único (OTP).",
    indiaMandate:
      "Seu cartão é da Índia. Bancos indianos exigem uma autorização eletrônica aprovada (e-mandate) para cobranças recorrentes no cartão. Acima de ₹15,000, você precisa confirmar cada cobrança com um código de uso único (OTP). Confira os avisos por SMS ou no app do banco antes de cada renovação.",
    retry: "Aprovar ou tentar pagar novamente",
    buyPack: "Comprar pacote de créditos",
    payCrypto: "Pagar com cripto",
  },
  checkoutTip: {
    title: "O banco pediu um código?",
    body: "Confirme o código de uso único (OTP) ou a verificação 3D Secure pelo app do banco ou por SMS. Deixe a aba de pagamento aberta até aparecer a confirmação.",
    india:
      "Se o cartão for da Índia, verifique se as compras internacionais pela internet estão ativadas. Muitas vezes elas vêm desativadas. Ative nas configurações do cartão no app do banco e tente de novo.",
    other:
      "O pagamento ainda não passou? Tente outro cartão ou pague com cripto.",
  },
  planUnknown: {
    title: "Não foi possível carregar seu plano agora",
    body: "Seu plano não mudou. Você poderá comprar assim que ele carregar.",
    retry: "Tentar de novo",
  },
  noSubscription: {
    title: "Nenhum plano ativo",
    description:
      "Um plano adiciona créditos todo mês para todos os modelos. Os créditos que você já tem continuam até expirar.",
    cta: "Ver planos",
  },
  manage: {
    nowpayments: {
      info: "Fale com o suporte para gerenciar sua assinatura do NowPayments.",
      button: "Gerenciar assinatura",
    },
    stripe: {
      button: "Gerenciar assinatura",
    },
    whop: {
      button: "Forma de pagamento e faturas",
    },
    portal: {
      error: "Não foi possível abrir o portal do cliente. Tente novamente.",
    },
  },

  // Enum translations
  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "Incompleta",
      incompleteExpired: "Incompleta e expirada",
      trialing: "Em teste",
      active: "Ativa",
      pastDue: "Em atraso",
      canceled: "Cancelada",
      unpaid: "Não paga",
      paused: "Pausada",
      canceling: "Cancelamento em andamento",
    },
    billing: {
      monthly: "Mensal",
      yearly: "Anual",
    },
    cancellation: {
      tooExpensive: "Preço alto",
      missingFeatures: "Faltam recursos",
      switchingService: "Vou usar outro serviço",
      unused: "Uso pouco",
      customerService: "Atendimento",
      tooComplex: "Difícil de usar",
      lowQuality: "Qualidade abaixo do esperado",
      technicalIssues: "Problemas técnicos",
      badExperience: "Experiência ruim",
      other: "Outro motivo",
    },
    cancellationTrigger: {
      customerRequest: "Solicitação do cliente",
      paymentFailed: "Falha no pagamento",
      paymentDisputed: "Pagamento contestado",
      retentionPolicy: "Cancelamento automático",
      issuerAlertRefund:
        "Reembolsado após alerta de contestação do banco emissor",
      protectiveRefund: "Reembolso preventivo (proteção contra fraude)",
    },
    cancellationSource: {
      provider: "Provedor de pagamento",
      inApp: "No app",
      admin: "Admin",
      system: "Sistema",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  // Buy / pricing page translations
  quickCheckout: {
    pack: {
      title: "{{credits}} créditos",
      note: "Compra única. Os créditos nunca expiram.",
      aria: "Comprar {{credits}} créditos por {{price}} em uma única cobrança",
    },
    plan: {
      title: "{{credits}} créditos por mês",
      note: "{{plan}}. Cancele quando quiser.",
      perMonth: "/mês",
      aria: "Assinar {{plan}} por {{price}} e receber {{credits}} créditos todo mês",
    },
    upgrade: {
      title: "Mudar para {{plan}}",
      note: "{{credits}} créditos por mês",
      aria: "Mudar para {{plan}} por {{price}} e receber {{credits}} créditos todo mês",
      confirm:
        "Você paga agora a diferença até o fim deste período. Os créditos extras entram na hora.",
      confirmButton: "Mudar de plano agora",
      confirmCheckout:
        "Abre o pagamento com cartão do novo plano. Ele começa hoje com todos os créditos, e os que você já tem ficam.",
      cancel: "Cancelar",
      working: "Mudando de plano...",
    },
    opening: "Abrindo checkout...",
    secure: "Cartão ou cripto.",
    secureCard: "Pague com cartão em segundos.",
    allPlans: "Todos os planos e pagamento em cripto",
    moreOptions: "Cripto e outras opções",
    error: "O checkout não abriu. Tente de novo.",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "Para alterar a frequência de pagamento, primeiro cancele a alteração agendada no plano atual.",
      nextAfterCheckout:
        "Se pagar hoje, a próxima renovação está prevista para {{date}}, por {{price}}. As condições finais aparecem na página de pagamento.",
      replacesSchedule:
        "Ao abrir a página de pagamento, a alteração já agendada será cancelada.",
      checking: "Consultando o preço da renovação…",
      laterUpgrade: "Fazer upgrade em {{date}}",
      heading: "Quando você quer mudar de plano?",
      downgradeHeading:
        "Seu novo plano começa quando o período de cobrança atual terminar.",
      now: "Fazer upgrade agora",
      nowBody:
        "Pague {{price}} hoje. O novo ciclo de cobrança começa hoje com {{credits}} créditos. Você perde os dias restantes do plano atual. Seus créditos atuais mantêm as datas de vencimento.",
      later: "Mudar em {{date}}",
      laterBody:
        "Você não paga nada hoje. Em {{date}}, você paga {{price}} e recebe {{credits}} créditos. Até lá, você mantém seu plano e seus créditos atuais.",
      planned: "Mudança para {{plan}} em {{date}} · {{price}}",
      nowInstead: "Fazer upgrade agora",
      cancel: "Cancelar mudança",
      canceled: "Sua mudança agendada foi cancelada.",
      unavailable: "A mudança na renovação está indisponível no momento.",
      notPossible:
        "Este plano não muda sozinho. Cancele: ele continua seu até o último dia pago. Depois, escolha o novo aqui. Até lá, você não paga nada.",
      cancelFailed:
        "Não deu certo agora. A mudança continua agendada. Tente de novo daqui a pouco.",
      keepCurrent: "Manter meu plano atual",
    },
    examples: {
      heading: "O que dá para fazer com {{credits}} créditos por mês?",
      subheading:
        "Veja quantas mensagens você pode enviar por mês em alguns dos modelos mais usados.",
      perMessage: "cerca de {{credits}} créditos por mensagem",
      messages: "cerca de {{amount}} mensagens",
      note: "Medido em conversas reais dos nossos assinantes. Conversas longas custam mais; perguntas curtas, menos.",
    },
    faq: {
      heading: "Dúvidas antes de pagar",
      credit: {
        question: "Quanto vale um crédito?",
        answer:
          "Um crédito vale {{unitPrice}}. Modelos leves custam menos de um crédito por mensagem. Os mais avançados custam mais. Os exemplos acima usam os preços reais de cada modelo.",
      },
      unused: {
        question: "O que acontece com os créditos que sobram?",
        answer:
          "Os créditos do plano valem pelo mês de cobrança e são repostos na renovação. Os créditos dos pacotes nunca expiram.",
      },
      cancel: {
        question: "Posso cancelar?",
        answer:
          "Sim, quando quiser, aqui mesmo. Você mantém o plano e os créditos até o fim do período que já pagou.",
      },
      free: {
        question: "O que continua grátis?",
        answer:
          "Sem conta, você pode usar até {{freeCreditsGuest}} créditos gratuitos por mês. Até {{freeCreditsSignedIn}} créditos gratuitos por mês com uma conta verificada, ou até {{freeCreditsMax}} com o bônus da newsletter.",
      },
      api: {
        question: "A assinatura dá acesso à API?",
        answer:
          "Sim. Qualquer plano ou pacote de créditos permite criar chaves de API para clientes compatíveis com OpenAI e Anthropic. Esse acesso é pago.",
      },
      pay: {
        question: "Como posso pagar?",
        answer: "Pague com cartão pelo Whop ou com cripto pelo NOWPayments.",
      },
      more: "Mais respostas na central de ajuda",
    },
    heading: "Escolha seu plano",
    subheading:
      "Use seus créditos mensais com qualquer um dos {{modelCount}} modelos. Cancele quando quiser.",
    changeHeading: "Mudar de plano",
    changeSubheading: "Seu plano é {{plan}}, com {{credits}} créditos por mês.",
    recommended: "Recomendado",
    current: "Seu plano",
    perMonth: "/ mês",
    perYear: "/ ano",
    creditsPerMonth: "créditos por mês",
    picked: "{{plan}} com {{credits}} créditos por mês",
    pickedNote:
      "Use todos os {{modelCount}} modelos. Seus créditos renovam todo mês. Cancele quando quiser.",
    cta: {
      start: "Assinar {{plan}}",
      upgrade: "Mudar para {{plan}}",
      downgrade: "Mudar para {{plan}} na renovação",
      intervalYearly: "Mudar para {{plan}} anual",
      intervalMonthly: "Mudar para {{plan}} com cobrança mensal",
      current: "Seu plano atual",
    },
    signInHint: "Crie uma conta grátis para assinar um plano.",
    cryptoHint:
      "Vai pagar com cripto? Plus, Pro e Ultra aceitam pagamentos mensais ou anuais. No Starter, o pagamento é anual.",
    confirm: {
      upgradeTitle: "Mudar para {{plan}}?",
      upgradeBody:
        "Você paga agora a diferença até o fim deste período e recebe os créditos extras na hora. A partir da próxima renovação, serão {{price}} por mês por {{credits}} créditos.",
      upgradeButton: "Pagar e mudar de plano",
      downgradeAt: "Mudar em {{date}}",
      downgradeAtBody:
        "Você mantém seu plano e seus créditos atuais até {{date}}. Hoje não haverá cobrança. A partir dessa data, você paga {{price}} {{period}} e recebe {{credits}} créditos por mês em vez de {{previousCredits}}. Você mantém acesso aos mesmos recursos.",
      downgradeTitle: "Mudar para {{plan}}?",
      downgradeBody:
        "O novo plano começa na próxima renovação, em {{date}}. Até lá, você mantém seu plano e créditos atuais. Depois, serão {{price}} por mês por {{credits}} créditos.",
      downgradeButton: "Mudar na renovação",
      intervalTitle: "Alterar a frequência de cobrança?",
      intervalBody:
        "Seu período de cobrança recomeça hoje, e o Stripe acerta a diferença proporcional. Novo plano: {{plan}}, {{price}}{{period}} e {{credits}} créditos por mês.",
      intervalButton: "Alterar cobrança",
      checkoutNowBody:
        "Pague {{price}} {{period}} com cartão. O plano {{plan}} começa hoje e inclui {{credits}} créditos por mês. Os créditos que você já tem mantêm a validade, e o plano anterior deixa de ser renovado.",
      checkoutLaterBody:
        "Você paga hoje {{price}} {{period}} com cartão. O plano {{plan}} começa em {{date}}, quando termina o período já pago. Até lá, você mantém seu plano e seus créditos atuais.",
      checkoutButton: "Ir para o pagamento",
      cancel: "Agora não",
      working: "Aplicando a mudança...",
    },
    packsLocked: {
      title: "Pacote de {{credits}} créditos por {{price}}",
      body: "Os pacotes complementam um plano ativo. Assine um plano e compre pacotes quando os créditos estiverem acabando. Os créditos do pacote nunca expiram.",
    },
    topUp: {
      heading: "Comprar mais créditos",
      subheading:
        "Seus créditos estão acabando antes da renovação? Os créditos dos pacotes se somam aos do plano e nunca expiram.",
    },
  },
  buy: {
    provider: {
      stripe: "Cartão, PayPal e carteiras digitais",
      stripeDescription: "Cartão, PayPal, Apple Pay e Google Pay pelo Stripe",
      nowpayments: "Cripto (NowPayments)",
      nowpaymentsDescription:
        "Pague com Bitcoin, Ethereum e outras criptomoedas",
      cryptoAmountTooLow:
        "O valor está abaixo do mínimo para cripto. Escolha a cobrança anual ou um plano de valor maior.",
    },
    login: "Entrar",
    signup: "Criar conta grátis",
  },

  // Page metadata
  meta: {
    subscription: {
      title: "Assinatura",
      description:
        "Confira seu plano, as datas de cobrança e o status da assinatura. Na sua conta, você pode mudar a frequência de pagamento ou cancelar.",
    },
    buyCredits: {
      title: "Comprar créditos",
      description:
        "Compre um pacote de créditos para usar todos os modelos. Os créditos extras se somam aos do seu plano e ficam na conta até você usar.",
    },
    history: {
      title: "Histórico de cobranças",
      description:
        "Consulte o histórico de cobranças da sua conta. Confira as transações registradas e acompanhe os pagamentos da sua assinatura em um só lugar.",
    },
    overview: {
      title: "Sua assinatura",
      description:
        "Veja quando sua assinatura renova e gerencie a cobrança. Se você ainda não tem um plano, compare as opções para receber créditos todo mês.",
    },
  },
};
