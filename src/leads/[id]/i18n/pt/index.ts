import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  traffic: {
    burstNetwork: "Rede com pico de atividade: {{count}} leads em 30 dias",
    sharedAgent: "Agente de usuário compartilhado: {{count}} leads",
    title: "Tráfego e rede",
    subtitle:
      "Veja o tipo de agente, o primeiro contato e quantos leads compartilham esta rede ou este agente.",
    agent: "Agente",
    firstTouch: "Primeiro contato",
    referrer: "Origem da visita",
    landingPath: "Página de entrada",
    refCode: "Código de indicação",
    freeCredits: "Créditos grátis gastos",
    network: "Rede",
    sameAgent: "Mesmo agente de usuário",
    agentLeadsIn30d: "{{count}} leads em 30 dias",
    openLeads: "Abrir leads",
  },
  category: "Leads",
  tags: {
    leads: "Leads",
    management: "Gerenciamento",
  },

  get: {
    title: "Consultar detalhes do lead",
    titleShort: "Detalhes do lead",
    description: "Consulte os dados detalhados de um lead",
    backButton: {
      label: "Voltar aos leads",
    },
    editButton: {
      label: "Editar lead",
    },
    deleteButton: {
      label: "Excluir lead",
    },
    id: {
      label: "ID do lead",
      description: "Identificador único do lead",
    },
    form: {
      title: "Solicitação de detalhes do lead",
      description: "Parâmetros para consultar os dados do lead",
    },
    response: {
      title: "Dados do lead",
      description: "Dados completos e histórico do lead",
      basicInfo: {
        title: "Dados básicos",
        description: "Identificação e status do lead",
      },
      id: {
        content: "ID do lead",
      },
      email: {
        content: "Endereço de e-mail",
      },
      businessName: {
        content: "Nome da empresa",
      },
      contactName: {
        content: "Nome do contato",
      },
      status: {
        content: "Status do lead",
      },
      contactDetails: {
        title: "Dados de contato",
        description: "Dados e preferências de contato",
      },
      phone: {
        content: "Número de telefone",
      },
      website: {
        content: "URL do site",
      },
      country: {
        content: "País",
      },
      language: {
        content: "Idioma",
      },
      campaignTracking: {
        title: "Acompanhamento de campanha",
        description: "Dados da campanha de e-mail e do seu acompanhamento",
      },
      source: {
        content: "Origem do lead",
      },
      currentCampaignStage: {
        content: "Etapa atual da campanha",
      },
      emailJourneyVariant: {
        content: "Variante da sequência de e-mails",
      },
      emailsSent: {
        content: "E-mails enviados",
      },
      lastEmailSentAt: {
        content: "Último e-mail enviado",
      },
      engagement: {
        title: "Métricas de engajamento",
        description: "Dados de interação com os e-mails",
      },
      emailsOpened: {
        content: "E-mails abertos",
      },
      emailsClicked: {
        content: "E-mails com cliques",
      },
      lastEngagementAt: {
        content: "Última interação",
      },
      unsubscribedAt: {
        content: "Cancelou o recebimento em",
      },
      conversion: {
        title: "Acompanhamento da conversão",
        description: "Conversão do lead e etapas alcançadas",
      },
      convertedUserId: {
        content: "ID do usuário convertido",
      },
      convertedAt: {
        content: "Conversão em",
      },
      signedUpAt: {
        content: "Criou conta em",
      },
      subscriptionConfirmedAt: {
        content: "Assinatura confirmada em",
      },
      metadata: {
        title: "Dados complementares",
        description: "Notas e metadados",
        content: "Metadados",
      },
      notes: {
        content: "Notas",
      },
      createdAt: {
        content: "Criado em",
      },
      updatedAt: {
        content: "Atualizado em",
      },
      identity: {
        title: "Dispositivo e identidade",
        description: "Dados de identificação e rastreamento do dispositivo",
      },
      ipAddress: {
        content: "Endereço IP",
      },
      userAgent: {
        content: "Agente de usuário",
      },
      deviceType: {
        content: "Tipo de dispositivo",
      },
      browser: {
        content: "Navegador",
      },
      os: {
        content: "Sistema operacional",
      },
      referralCode: {
        content: "Código de indicação",
      },
      lifecycle: {
        title: "Ciclo de vida",
        description: "Datas adicionais do ciclo de vida",
      },
      bouncedAt: {
        content: "E-mail devolvido em",
      },
      invalidAt: {
        content: "Marcado como inválido em",
      },
      campaignStartedAt: {
        content: "Campanha iniciada em",
      },
      linkedLeads: {
        title: "Leads vinculados",
        description: "Leads identificados como a mesma pessoa",
        linkedLeadId: {
          content: "ID do lead vinculado",
        },
        linkReason: {
          content: "Motivo do vínculo",
        },
        linkedAt: {
          content: "Vinculado em",
        },
        email: {
          content: "E-mail",
        },
        businessName: {
          content: "Nome da empresa",
        },
        status: {
          content: "Status",
        },
        ipAddress: {
          content: "Endereço IP",
        },
        userAgent: {
          content: "Agente de usuário",
        },
        createdAt: {
          content: "Criado em",
        },
      },
      linkedUsers: {
        title: "Contas de usuário vinculadas",
        description: "Contas de usuário associadas a este lead",
        userId: {
          content: "ID do usuário",
        },
        linkReason: {
          content: "Motivo do vínculo",
        },
        linkedAt: {
          content: "Vinculado em",
        },
        email: {
          content: "E-mail",
        },
        publicName: {
          content: "Nome de exibição",
        },
      },
      referralHistory: {
        title: "Histórico de indicações",
        description:
          "Códigos dos links de indicação em que este lead clicou antes de criar conta",
        code: {
          content: "Código de indicação",
        },
        ownerUserId: {
          content: "Titular do código",
        },
        clickedAt: {
          content: "Clique em",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID do lead informado é inválido",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para ver os detalhes do lead",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver este lead",
      },
      notFound: {
        title: "Lead não encontrado",
        description: "Nenhum lead corresponde ao ID informado",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao consultar os detalhes do lead",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito de dados",
        description: "Os dados do lead mudaram",
      },
    },
    success: {
      title: "Sucesso",
      description: "Detalhes do lead carregados",
    },
  },
  patch: {
    title: "Atualizar lead",
    titleShort: "Editar lead",
    description: "Atualize os dados e o status do lead",
    backButton: {
      label: "Voltar ao lead",
    },
    deleteButton: {
      label: "Excluir lead",
    },
    submitButton: {
      label: "Salvar alterações",
      loadingText: "Salvando...",
    },
    id: {
      label: "ID do lead",
      description: "Identificador único do lead a atualizar",
    },
    form: {
      title: "Editar lead",
      description: "Altere os dados do lead",
    },
    updates: {
      title: "Atualizações do lead",
      description: "Campos a atualizar",
    },
    basicInfo: {
      title: "Dados básicos",
      description: "Atualize os dados básicos do lead",
    },
    email: {
      label: "E-mail",
      description: "Endereço de e-mail do lead",
      placeholder: "email@example.com",
    },
    businessName: {
      label: "Nome da empresa",
      description: "Nome da empresa",
      placeholder: "Acme Corporation",
    },
    contactName: {
      label: "Nome do contato",
      description: "Pessoa de contato principal",
      placeholder: "John Doe",
    },
    status: {
      label: "Status",
      description: "Status atual do lead",
      placeholder: "Selecione o status",
    },
    contactDetails: {
      title: "Dados de contato",
      description: "Atualize os dados de contato",
    },
    phone: {
      label: "Telefone",
      description: "Número de telefone do contato",
      placeholder: "+1234567890",
    },
    website: {
      label: "Site",
      description: "URL do site da empresa",
      placeholder: "https://example.com",
    },
    country: {
      label: "País",
      description: "País da empresa",
      placeholder: "Selecione o país",
    },
    language: {
      label: "Idioma",
      description: "Idioma preferido",
      placeholder: "Selecione o idioma",
    },
    campaignManagement: {
      title: "Gerenciamento de campanha",
      description: "Gerencie as configurações da campanha",
    },
    source: {
      label: "Origem",
      description: "Origem do lead",
      placeholder: "Selecione a origem",
    },
    currentCampaignStage: {
      label: "Etapa da campanha",
      description: "Etapa atual da campanha de e-mail",
      placeholder: "Selecione a etapa",
    },
    additionalDetails: {
      title: "Detalhes adicionais",
      description: "Notas e metadados",
    },
    notes: {
      label: "Notas",
      description: "Notas internas sobre o lead",
      placeholder: "Adicione notas aqui",
    },
    metadata: {
      label: "Metadados",
      description: "Metadados adicionais (JSON)",
      placeholder: '{"key": "value"}',
    },
    convertedUserId: {
      label: "ID do usuário convertido",
      description: "ID da conta de usuário após a conversão",
      placeholder: "ID do usuário",
    },
    subscriptionConfirmedAt: {
      label: "Assinatura confirmada em",
      description: "Data da confirmação da assinatura",
      placeholder: "Selecione a data",
    },
    response: {
      title: "Lead atualizado",
      description: "Dados atualizados do lead",
      basicInfo: {
        title: "Dados básicos",
        description: "Dados básicos atualizados do lead",
      },
      id: {
        content: "ID do lead",
      },
      email: {
        content: "Endereço de e-mail",
      },
      businessName: {
        content: "Nome da empresa",
      },
      contactName: {
        content: "Nome do contato",
      },
      status: {
        content: "Status do lead",
      },
      contactDetails: {
        title: "Dados de contato",
        description: "Dados de contato atualizados",
      },
      phone: {
        content: "Número de telefone",
      },
      website: {
        content: "URL do site",
      },
      country: {
        content: "País",
      },
      language: {
        content: "Idioma",
      },
      campaignTracking: {
        title: "Acompanhamento de campanha",
        description: "Dados da campanha atualizados",
      },
      source: {
        content: "Origem do lead",
      },
      currentCampaignStage: {
        content: "Etapa atual da campanha",
      },
      emailJourneyVariant: {
        content: "Variante da sequência de e-mails",
      },
      emailsSent: {
        content: "E-mails enviados",
      },
      lastEmailSentAt: {
        content: "Último e-mail enviado",
      },
      engagement: {
        title: "Métricas de engajamento",
        description: "Dados de interação com os e-mails",
      },
      emailsOpened: {
        content: "E-mails abertos",
      },
      emailsClicked: {
        content: "E-mails com cliques",
      },
      lastEngagementAt: {
        content: "Última interação",
      },
      unsubscribedAt: {
        content: "Cancelou o recebimento em",
      },
      conversion: {
        title: "Acompanhamento da conversão",
        description: "Acompanhamento das etapas de conversão",
      },
      convertedUserId: {
        content: "ID do usuário convertido",
      },
      convertedAt: {
        content: "Conversão em",
      },
      signedUpAt: {
        content: "Criou conta em",
      },
      subscriptionConfirmedAt: {
        content: "Assinatura confirmada em",
      },
      metadata: {
        title: "Dados complementares",
        description: "Notas e metadados",
        content: "Metadados",
      },
      notes: {
        content: "Notas",
      },
      createdAt: {
        content: "Criado em",
      },
      updatedAt: {
        content: "Atualizado em",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para atualizar leads",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar este lead",
      },
      notFound: {
        title: "Lead não encontrado",
        description: "Nenhum lead corresponde ao ID informado",
      },
      conflict: {
        title: "Conflito na atualização",
        description: "Outra pessoa alterou este lead",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar o lead",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Sucesso",
      description: "Lead atualizado",
    },
  },
  post: {
    title: "[id]",
    description: "Endpoint [id]",
    form: {
      title: "Configuração de [id]",
      description: "Configure os parâmetros de [id]",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta de [id]",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito nos dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
  enums: {
    leadStatus: {
      new: "Novo",
      pending: "Pendente",
      campaignRunning: "Campanha em andamento",
      websiteUser: "Usuário do site",
      newsletterSubscriber: "Inscrito na newsletter",
      inContact: "Em contato",
      signedUp: "Conta criada",
      subscriptionConfirmed: "Assinatura confirmada",
      unsubscribed: "Recebimento cancelado",
      bounced: "E-mail devolvido",
      invalid: "Inválido",
    },
    leadSource: {
      website: "Site",
      referral: "Indicação",
      socialMedia: "Redes sociais",
      emailCampaign: "Campanha de e-mail",
      csvImport: "Importação de CSV",
      api: "API",
      manual: "Manual",
      other: "Outro",
    },
    emailCampaignStage: {
      notStarted: "Não iniciada",
      initial: "Primeiro contato",
      followup1: "Retorno 1",
      followup2: "Retorno 2",
      followup3: "Retorno 3",
      nurture: "Relacionamento",
      reactivation: "Reativação",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Conversão pela IA sem censura",
      sideHustle: "Renda extra",
      quietRecommendation: "Indicação discreta",
    },
  },
  journey: {
    reviewUnavailable:
      "Não foi possível carregar os registros de carteira, consentimento e histórico.",
    title: "Histórico do lead",
    subtitle:
      "Do mais antigo ao mais recente · atividades recentes e etapas registradas",
    unavailable: "Não foi possível carregar os registros do histórico",
    campaign: "Fila da campanha",
    emailScheduled: "Próximo e-mail agendado",
    campaignRunning: "Campanha em andamento",
    noQueue: "Nenhum e-mail agendado",
    openQueue: "Abrir fila de leads",
    openAccount: "Abrir conta",
    openLead: "Abrir lead",
    attributionOnly:
      "Use os vínculos de atribuição como pistas para investigar. Um IP compartilhado ou uma visita rastreada pode envolver mais de uma pessoa.",
    recordedAccountLink: "Vínculo de conta registrado",
    recordedConversion: "Conta registrada na conversão",
    attributedAccount: "Conta registrada na atribuição de aquisição",
    previewIpMatches: "Ver possíveis correspondências de IP entre leads",
    wallets: "Registros de carteira",
    noWallets: "Nenhum registro de carteira encontrado",
    thisLeadWallet: "Carteira deste lead",
    accountWallet: "Carteira da conta",
    relatedLeadWallet: "Carteira do lead relacionado",
    newsletterConsent: "Registros de consentimento para a newsletter",
    noNewsletter: "Nenhum registro de newsletter vinculado",
    consentRecorded: "Consentimento registrado",
    consentAbsent: "Nenhum consentimento registrado",
    confirmedOn: "Confirmado em {{date}}",
    confirmationMissing: "Data de confirmação ausente",
    guestConsent: "Consentimento de visitante para modelos sem censura",
    consentVersion: "Versão do consentimento {{version}}",
    leadReference: "ID do lead {{id}}",
    accountReference: "ID da conta {{id}}",
    leadSource: "Origem do lead · {{source}}",
    guestConsentOn:
      "Consentimento para modelos sem censura registrado em {{date}}",
    guestConsentMissing:
      "Nenhum consentimento registrado para modelos sem censura",
    consentVersionMissing: "Versão do consentimento ausente",
    firstTouch: "Primeira visita · {{touch}}",
    lastTouch: "Última visita atribuída · {{touch}}",
    attributionMissing: "Nenhuma atribuição de aquisição registrada",
    linkEvidenceUnavailable:
      "Dados de consentimento e atribuição indisponíveis",
    optedOutOn: "Cancelamento registrado em {{date}}",
    optOutDateMissing: "Nenhuma data de cancelamento registrada",
    events: {
      created: "Lead criado",
      campaignStarted: "Campanha iniciada",
      emailSent: "E-mail da campanha enviado",
      emailBounced: "E-mail da campanha devolvido",
      bounced: "Lead marcado com e-mail devolvido",
      unsubscribed: "Lead cancelou o recebimento",
      invalid: "Lead marcado como inválido",
      signup: "Conta criada",
      converted: "Conversão registrada",
      subscriptionConfirmed: "Assinatura confirmada",
      firstTouch: "Primeira visita registrada",
      lastTouch: "Última visita atribuída",
      firstChat: "Primeiro chat",
      firstPayment: "Primeira conversão paga",
      leadLink: "Lead relacionado vinculado",
      accountLink: "Vínculo de conta registrado",
      referral: "Código de indicação usado",
      interaction: "Interação registrada",
      newsletterSubscribed: "Inscrição na newsletter registrada",
      newsletterConfirmed: "E-mail da newsletter confirmado",
      newsletterUnsubscribed: "Inscrição na newsletter cancelada",
    },
    evidence: {
      ipMatch: "Mesmo endereço IP",
      trackPage: "Visita rastreada e cookie de visitante",
      referral: "Link de indicação",
      manual: "Vínculo manual",
      test: "Vínculo de teste",
      login: "Vinculado ao entrar",
      signup: "Vinculado ao criar conta",
      merge: "Vínculo por unificação anterior",
    },
  },
  widget: {
    loading: "Carregando lead...",
    notFound: "Lead não encontrado.",
    loadFailed: "Não foi possível carregar o lead",
    retryLoad: "Tente de novo",
    back: "Voltar",
    leadFallbackTitle: "Lead",
    edit: "Editar",
    delete: "Excluir",
    converted: "Convertido",
    quickActions: "Ações rápidas",
    editLead: "Editar lead",
    sendTestEmail: "Enviar e-mail de teste",
    viewInSearch: "Ver na busca",
    userProfile: "Perfil do usuário",
    userDetail: "Detalhes do usuário",
    creditHistory: "Histórico de créditos",
    campaignFunnel: "Funil da campanha",
    sourceLabel: "Origem:",
    lastEmailLabel: "Último e-mail:",
    campaignPerformance: "Desempenho da campanha",
    emailsSent: "E-mails enviados",
    opened: "Abertos",
    clicked: "Com cliques",
    openRate: "Taxa de abertura",
    clickRate: "Taxa de cliques",
    clickToOpenRate: "Taxa de cliques entre e-mails abertos",
    contactDetails: "Dados de contato",
    country: "País",
    language: "Idioma",
    engagement: "Engajamento",
    emailsOpened: "E-mails abertos",
    emailsClicked: "E-mails com cliques",
    lastEngagement: "Última interação",
    unsubscribed: "Recebimento cancelado",
    conversion: "Conversão",
    signedUp: "Conta criada",
    convertedAt: "Conversão em",
    subscriptionConfirmed: "Assinatura confirmada",
    convertedUserId: "ID do usuário convertido",
    activeSubscriberSince: "Assinatura ativa desde",
    viewUserProfile: "Ver perfil do usuário",
    viewUserDetail: "Ver detalhes do usuário",
    notesAndMetadata: "Notas e metadados",
    notes: "Notas",
    metadata: "Metadados",
    created: "Criação",
    lastUpdated: "Última atualização",
    daysOld: "dias desde a criação",
    lastEngaged: "Última interação",
    ago: "atrás",
    variant: "Variante:",
    copyEmail: "e-mail",
    copyId: "ID",
    copyPhone: "telefone",
    copyUserId: "ID do usuário",
    stageNotStarted: "Não iniciada",
    stageInitial: "Inicial",
    stageFollowup1: "Retorno 1",
    stageFollowup2: "Retorno 2",
    stageFollowup3: "Retorno 3",
    stageNurture: "Relacionamento",
    stageReactivation: "Reativação",
    tabOverview: "Visão geral",
    tabDetails: "Detalhes",
    tabIdentity: "Identidade",
    tabBasic: "Básico",
    tabCampaign: "Campanha",
    tabAdvanced: "Avançado",
    deviceIdentity: "Dispositivo e identidade",
    ipAddress: "Endereço IP",
    userAgent: "Agente de usuário",
    deviceType: "Tipo de dispositivo",
    browser: "Navegador",
    os: "Sistema operacional",
    referralCode: "Código de indicação",
    lifecycleTimestamps: "Ciclo de vida",
    bouncedAt: "E-mail devolvido em",
    invalidAt: "Marcado como inválido em",
    campaignStartedAt: "Campanha iniciada em",
    linkedLeadsSection: "Leads vinculados",
    linkedLeadsEmpty: "Nenhum lead vinculado",
    linkedUsersSection: "Contas de usuário vinculadas",
    linkedUsersEmpty: "Nenhuma conta de usuário vinculada",
    linkReason: "Motivo do vínculo:",
    linkedAt: "Vinculado em:",
    copyIp: "IP",
    copyLinkedLeadId: "ID do lead",
    copyUserId2: "ID do usuário",
    more: "Mais",
    copyLeadId: "Copiar ID do lead",
    kpiFirstTouch: "Primeiro contato",
    kpiStage: "Etapa da campanha",
    kpiEmails: "E-mails abertos",
    kpiOpenRate: "{{percent}}% de abertura",
    kpiAge: "Tempo desde a criação",
    kpiAgeValue: "{{count}} dias",
    kpiAgeHint: "Criado em {{date}}",
    kpiCredits: "Créditos grátis usados",
    kpiCreditsHint: "Consumidos no plano grátis",
    notTracked: "Sem rastreamento",
    selectLead: "Selecionar lead",
    groupContact: "Contato",
    groupPipeline: "Funil",
    smartLinked: "Vinculados",
  },
  delete: {
    title: "Excluir lead",
    titleShort: "Excluir lead",
    description:
      "Exclua este lead e seu histórico de forma definitiva. Não dá para desfazer.",
    container: {
      title: "Excluir lead",
      description: "Quer mesmo excluir este lead de forma definitiva?",
    },
    backButton: {
      label: "Cancelar",
    },
    submitButton: {
      label: "Excluir lead",
      loadingText: "Excluindo...",
    },
    actions: {
      delete: "Excluir lead",
      deleting: "Excluindo lead...",
    },
    id: {
      label: "ID do lead",
      description: "Identificador único do lead a excluir",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID do lead informado é inválido",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para excluir leads",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir este lead",
      },
      notFound: {
        title: "Lead não encontrado",
        description: "Nenhum lead corresponde ao ID informado",
      },
      conflict: {
        title: "Conflito na exclusão",
        description:
          "Há registros que dependem deste lead. Não é possível excluí-lo.",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao excluir o lead",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Lead excluído",
      description: "O lead foi excluído",
    },
  },
  countries: {
    ...regionalCountryNames("pt"),
    global: "Global",
    de: "Alemanha",
    pl: "Polônia",
    fr: "França",
    us: "Estados Unidos",
  },
  languages: {
    it: "Italiano",
    es: "Espanhol",
    sk: "Eslovaco",
    hi: "Hindi",
    pt: "Português",
    id: "Indonésio",
    en: "Inglês",
    de: "Alemão",
    pl: "Polonês",
    fr: "Francês",
  },
};
