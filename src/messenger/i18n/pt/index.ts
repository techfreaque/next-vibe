import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "E-mail",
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
  enums: {
    // SMTP Client Enums
    smtpSecurityType: {
      none: "Nenhum",
      tls: "TLS",
      ssl: "SSL",
      starttls: "STARTTLS",
    },
    smtpAccountStatus: {
      active: "Ativo",
      inactive: "Inativo",
      error: "Erro",
      testing: "Em teste",
    },
    smtpHealthStatus: {
      healthy: "Operacional",
      degraded: "Com instabilidade",
      unhealthy: "Com falha",
      unknown: "Desconhecido",
    },
    smtpSortField: {
      name: "Nome",
      status: "Status",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
      priority: "Prioridade",
      totalEmailsSent: "Total de e-mails enviados",
      lastUsedAt: "Último uso",
    },
    smtpCampaignType: {
      leadCampaign: "Campanha para leads",
      newsletter: "Newsletter",
      signupNurture: "Acompanhamento pós-cadastro",
      retention: "Retenção",
      winback: "Reativação",
      transactional: "Transacional",
      notification: "Notificação",
      system: "Sistema",
    },
    smtpLoadBalancingStrategy: {
      roundRobin: "Rodízio",
      weighted: "Por peso",
      priority: "Prioridade",
      leastUsed: "Menos usado",
    },
    loadBalancingStrategy: {
      roundRobin: "Rodízio",
      weighted: "Por peso",
      priority: "Prioridade",
      leastUsed: "Menos usado",
    },
    smtpTestResult: {
      success: "Sucesso",
      authFailed: "Falha na autenticação",
      connectionFailed: "Falha na conexão",
      timeout: "Tempo limite excedido",
      unknownError: "Erro desconhecido",
    },
    testResult: {
      success: "Sucesso",
      authFailed: "Falha na autenticação",
      connectionFailed: "Falha na conexão",
      timeout: "Tempo limite excedido",
      unknownError: "Erro desconhecido",
    },
    smtpStatusFilter: {
      any: "Qualquer",
    },
    smtpHealthStatusFilter: {
      any: "Qualquer",
    },
    smtpCampaignTypeFilter: {
      any: "Qualquer",
    },
    smtpSelectionRuleSortField: {
      name: "Nome",
      priority: "Prioridade",
      campaignType: "Tipo de campanha",
      journeyVariant: "Variante do fluxo",
      campaignStage: "Etapa da campanha",
      country: "País",
      language: "Idioma",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
      emailsSent: "E-mails enviados",
      successRate: "Taxa de sucesso",
      lastUsedAt: "Último uso",
    },
    selectionRuleSortField: {
      name: "Nome",
      priority: "Prioridade",
      campaignType: "Tipo de campanha",
      journeyVariant: "Variante do fluxo",
      campaignStage: "Etapa da campanha",
      country: "País",
      language: "Idioma",
      createdAt: "Criado em",
      updatedAt: "Atualizado em",
      emailsSent: "E-mails enviados",
      successRate: "Taxa de sucesso",
      lastUsedAt: "Último uso",
    },
    smtpSelectionRuleStatusFilter: {
      any: "Qualquer",
      active: "Ativo",
      inactive: "Inativo",
      default: "Padrão",
      failover: "Contingência",
    },
    selectionRuleStatusFilter: {
      any: "Qualquer",
      active: "Ativo",
      inactive: "Inativo",
      default: "Padrão",
      failover: "Contingência",
    },
    // Email Messages Enums
    emailStatus: {
      pending: "Pendente",
      sent: "Enviado",
      delivered: "Entregue",
      opened: "Aberto",
      clicked: "Com cliques",
      bounced: "Devolvido",
      failed: "Falhou",
      unsubscribed: "Inscrição cancelada",
    },
    emailType: {
      transactional: "Transacional",
      marketing: "Marketing",
      notification: "Notificação",
      system: "Sistema",
      leadCampaign: "Campanha para leads",
      userCommunication: "Comunicação com usuários",
    },
    emailProvider: {
      resend: "Resend",
      sendgrid: "SendGrid",
      mailgun: "Mailgun",
      ses: "Amazon SES",
      smtp: "SMTP",
      mailjet: "Mailjet",
      postmark: "Postmark",
      other: "Outro",
    },
    emailSortField: {
      subject: "Assunto",
      recipientEmail: "E-mail do destinatário",
      recipientName: "Nome do destinatário",
      type: "Tipo",
      status: "Status",
      sentAt: "Enviado em",
      createdAt: "Criado em",
    },
    emailStatusFilter: {
      any: "Qualquer",
    },
    emailTypeFilter: {
      any: "Qualquer",
    },
    emailRetryRange: {
      noRetries: "Nenhuma nova tentativa",
      oneToTwo: "1-2 novas tentativas",
      threeToFive: "3-5 novas tentativas",
      sixPlus: "6+ novas tentativas",
    },
    // IMAP Client Enums
    imapSyncStatus: {
      pending: "Pendente",
      syncing: "Sincronizando",
      synced: "Sincronizado",
      error: "Erro",
    },
    imapOverallSyncStatus: {
      idle: "Inativo",
      running: "Em execução",
      completed: "Concluído",
      failed: "Falhou",
      cancelled: "Cancelado",
    },
    imapSortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    imapAuthMethod: {
      plain: "Plain",
      oauth2: "OAuth2",
      xoauth2: "XOAuth2",
    },
    imapSpecialUseType: {
      inbox: "Caixa de entrada",
      sent: "Enviado",
      drafts: "Rascunhos",
      trash: "Lixeira",
      junk: "Spam",
      archive: "Arquivo",
    },
    imapFolderSortField: {
      name: "Nome",
      displayName: "Nome de exibição",
      messageCount: "Total de mensagens",
      unseenCount: "Mensagens não lidas",
      createdAt: "Criado em",
    },
    imapAccountSortField: {
      name: "Nome",
      email: "E-mail",
      host: "Host",
      enabled: "Ativado",
      lastSyncAt: "Última sincronização",
      createdAt: "Criado em",
    },
    imapConnectionStatus: {
      disconnected: "Desconectado",
      connecting: "Conectando",
      connected: "Conectado",
      error: "Erro",
      timeout: "Tempo limite excedido",
    },
    imapSyncStatusFilter: {
      all: "Todos",
    },
    imapAccountStatusFilter: {
      all: "Todos",
      enabled: "Ativado",
      disabled: "Desativado",
    },
    imapAccountFilter: {
      all: "Todos",
    },
    imapMessageSortField: {
      subject: "Assunto",
      senderName: "Nome do remetente",
      senderEmail: "E-mail do remetente",
      recipientEmail: "E-mail do destinatário",
      recipientName: "Nome do destinatário",
      isRead: "Leitura",
      isFlagged: "Sinalização",
      messageSize: "Tamanho da mensagem",
      sentAt: "Enviado em",
      createdAt: "Criado em",
    },
    imapMessageStatusFilter: {
      all: "Todos",
      read: "Lida",
      unread: "Não lida",
      flagged: "Com sinalizador",
      unflagged: "Sem sinalizador",
      draft: "Rascunho",
      deleted: "Excluído",
      hasAttachments: "Com anexos",
      noAttachments: "Sem anexos",
    },
    imapHealthStatus: {
      healthy: "Operacional",
      warning: "Aviso",
      error: "Erro",
      maintenance: "Em manutenção",
    },
    imapPerformanceStatus: {
      good: "Bom",
      warning: "Aviso",
      error: "Erro",
    },
    bulkMessageAction: {
      markRead: "Marcar como lida",
      markUnread: "Marcar como não lida",
      flag: "Sinalizar",
      unflag: "Remover sinalizador",
      delete: "Excluir",
    },
    imapLoggingLevel: {
      error: "Erro",
      warn: "Aviso",
      info: "Informação",
      debug: "Depuração",
    },
    // Email Service Enums
    emailServicePriority: {
      low: "Baixa",
      normal: "Normal",
      high: "Alta",
      urgent: "Urgente",
    },
    emailServiceStatus: {
      idle: "Inativo",
      processing: "Processando",
      completed: "Concluído",
      failed: "Falhou",
      retrying: "Tentando de novo",
    },
    // SMS Service Enums
    smsProvider: {
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      plivo: "Plivo",
    },
    smsStatus: {
      pending: "Pendente",
      sent: "Enviado",
      delivered: "Entregue",
      failed: "Falhou",
      rejected: "Rejeitado",
      undelivered: "Não entregue",
    },
    smsTemplateType: {
      notification: "Notificação",
      verification: "Verificação",
      marketing: "Marketing",
      alert: "Alerta",
      reminder: "Lembrete",
    },
  },
  errors: {
    no_email: "Informe um endereço de e-mail",
    email_generation_failed: "Não foi possível gerar o e-mail",
  },
  email: {
    errors: {
      send: {
        title: "Falha ao enviar o e-mail",
      },
    },
  },
  smsService: {
    title: "Serviço de SMS",
    description: "Envie mensagens SMS por diferentes provedores",
    category: "Serviço de SMS",
    tag: "Serviço de SMS",
    errors: {
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para enviar SMS",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso ao serviço de SMS",
      },
      validation: {
        title: "Erro de validação",
        description: "Os dados da solicitação de SMS são inválidos",
      },
      internal: {
        title: "Erro interno",
        description: "O servidor encontrou um erro interno",
      },
      conflict: {
        title: "Conflito",
        description:
          "A solicitação de SMS entra em conflito com dados existentes",
      },
      notFound: {
        title: "Não encontrado",
        description: "O recurso de SMS não foi encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Um erro de rede impediu o envio do SMS",
      },
      server: {
        title: "Erro no servidor",
        description: "O servidor encontrou um erro interno",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      invalid_phone: {
        title: "Número de telefone inválido",
      },
      send: {
        title: "Falha ao enviar o SMS",
      },
    },
    send: {
      title: "Enviar SMS",
      description: "Envie um SMS ao destinatário",
      container: {
        title: "Configuração do SMS",
        description: "Defina os parâmetros de envio do SMS",
      },
      to: {
        label: "Telefone",
        description: "Número de telefone do destinatário",
        placeholder: "+1234567890",
      },
      message: {
        label: "Mensagem",
        description: "Conteúdo do SMS",
        placeholder: "Digite sua mensagem aqui...",
      },
      campaignType: {
        label: "Tipo de campanha",
        description: "Escolha o tipo de campanha para este SMS",
        placeholder: "Selecione o tipo de campanha",
      },
      leadId: {
        label: "ID do lead",
        description: "Identificador do lead associado",
        placeholder: "lead-12345",
      },
      templateName: {
        label: "Nome do modelo",
        description: "Modelo que você quer usar no SMS",
        placeholder: "Selecione o modelo",
      },
      response: {
        result: {
          title: "Resultado do SMS",
          description: "Resultado do envio do SMS",
          success: "Sucesso",
          messageId: "ID da mensagem",
          sentAt: "Enviado em",
          provider: "Provedor",
          cost: "Custo",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os dados da solicitação de SMS são inválidos",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Você não tem permissão para enviar SMS",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso ao serviço de SMS",
        },
        conflict: {
          title: "Conflito",
          description:
            "A solicitação de SMS entra em conflito com dados existentes",
        },
        notFound: {
          title: "Não encontrado",
          description: "O recurso de SMS não foi encontrado",
        },
        network: {
          title: "Erro de rede",
          description: "Um erro de rede impediu o envio do SMS",
        },
        server: {
          title: "Erro no servidor",
          description: "O servidor encontrou um erro interno",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "SMS enviado",
        description: "Seu SMS foi enviado",
      },
    },
  },
  sms: {
    errors: {
      invalid_phone: {
        title: "Número de telefone inválido",
      },
      send: {
        title: "Falha ao enviar o SMS",
      },
    },
  },
  emailService: {
    tag: "Cliente SMTP",
    category: "Serviços de e-mail",
    components: {
      email: {
        tagline: "Plataforma de IA com liberdade de expressão",
        footer: {
          needHelp: "Precisa de ajuda?",
          helpText: "Precisa de ajuda? Escreva para",
          unsubscribeText: "Quer parar de receber estes e-mails?",
          unsubscribeLink: "Cancelar inscrição",
          copyright:
            "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
          visitWebsite: "Visitar o site",
          allRightsReserved:
            "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
          feedbackHook:
            "Tem algo a dizer? Responda a este e-mail. A gente lê de verdade.",
          feedbackBody:
            "Encontrou um bug, tem uma sugestão ou sentiu falta de algo? Se a sua resposta ajudar, você ganha {{credits}} créditos. É um mês inteiro por nossa conta.",
          feedbackLink: "Responda e conte o que achou →",
          footerSeparator: " · ",
        },
      },
      post: {
        title: "Componentes",
        description: "Endpoint de componentes",
        form: {
          title: "Configuração dos componentes",
          description: "Defina os parâmetros dos componentes",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pelos componentes",
        },
        errors: {
          unauthorized: {
            title: "Autenticação necessária",
            description: "Entre na sua conta para continuar",
          },
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros da solicitação são inválidos",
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
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
    emailSending: {
      email: {
        defaultSenderName: "Sistema",
        errors: {
          sending_failed: "Não foi possível enviar o e-mail para {{recipient}}",
        },
      },
    },
    emailHandling: {
      email: {
        errors: {
          rendering_failed: "Não foi possível renderizar o modelo de e-mail",
          send_failed: "Não foi possível enviar o e-mail",
          email_failed_subject: "Falha no e-mail",
          unknown_recipient: "Destinatário desconhecido",
          unknown_sender: "Sistema",
          email_render_exception:
            "Ocorreu um erro inesperado ao renderizar o e-mail",
          batch_send_failed: "Falha no envio de e-mails em lote",
        },
      },
    },
    sending: {
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Autentique-se para enviar e-mails via SMTP",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro no servidor SMTP",
        },
        rejected: {
          title: "E-mail rejeitado",
          defaultReason: "O servidor rejeitou o e-mail",
        },
        no_recipients: {
          title: "Nenhum destinatário aceito",
          defaultReason: "O servidor não aceitou nenhum destinatário",
        },
        rate_limit: {
          title: "Limite de solicitações excedido",
        },
        capacity: {
          title: "Erro de capacidade",
        },
        no_account: {
          title: "Nenhuma conta SMTP disponível",
        },
      },
    },
    emailMetadata: {
      errors: {
        server: {
          title: "Erro no servidor ao processar metadados do e-mail",
          description: "Não foi possível salvar os metadados do e-mail",
        },
      },
    },
    enums: {
      status: {
        active: "Ativo",
        inactive: "Inativo",
        error: "Erro",
        testing: "Em teste",
      },
      securityType: {
        none: "Nenhum",
        tls: "TLS",
        ssl: "SSL",
        starttls: "STARTTLS",
      },
      statusFilter: {
        all: "Todos os status",
      },
      healthStatus: {
        healthy: "Operacional",
        degraded: "Com instabilidade",
        unhealthy: "Com falha",
        unknown: "Desconhecido",
      },
      healthStatusFilter: {
        all: "Todas as condições operacionais",
      },
      sortField: {
        name: "Nome",
        status: "Status",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
        priority: "Prioridade",
        totalEmailsSent: "Total de e-mails enviados",
        lastUsedAt: "Último uso",
      },
      campaignType: {
        leadCampaign: "Campanha para leads",
        newsletter: "Newsletter",
        signupNurture: "Acompanhamento pós-cadastro",
        retention: "Retenção",
        winback: "Reativação",
        transactional: "Transacional",
        notification: "Notificação",
        system: "Sistema",
      },
      campaignTypeFilter: {
        all: "Todos os tipos de campanha",
      },
      selectionRuleSortField: {
        name: "Nome",
        priority: "Prioridade",
        campaignType: "Tipo de campanha",
        journeyVariant: "Variante do fluxo",
        campaignStage: "Etapa da campanha",
        country: "País",
        language: "Idioma",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
        emailsSent: "E-mails enviados",
        successRate: "Taxa de sucesso",
        lastUsedAt: "Último uso",
      },
      selectionRuleStatusFilter: {
        all: "Todos",
        active: "Ativo",
        inactive: "Inativo",
        default: "Padrão",
        failover: "Contingência",
      },
      loadBalancingStrategy: {
        roundRobin: "Rodízio",
        weighted: "Por peso",
        priority: "Prioridade",
        leastUsed: "Menos usado",
      },
      testResult: {
        success: "Sucesso",
        authFailed: "Falha na autenticação",
        connectionFailed: "Falha na conexão",
        timeout: "Tempo limite excedido",
        unknownError: "Erro desconhecido",
      },
    },
  },
  imapClient: {
    category: "Cliente IMAP",
    tag: "Cliente IMAP",
    tags: {
      health: "Estado operacional",
      monitoring: "Monitoramento",
      sync: "Sincronização",
      accounts: "Contas",
      folders: "Pastas",
      messages: "Mensagens",
      config: "Configuração",
    },
    messages: {
      tag: "Mensagens",
      id: {
        widget: {
          markRead: "Marcar como lida",
          markUnread: "Marcar como não lida",
          flag: "Sinalizar",
          unflag: "Remover sinalizador",
        },
      },
      errors: {
        server: { title: "Erro no servidor" },
        notFound: { title: "Mensagem não encontrada" },
        accountNotFound: { title: "Conta não encontrada" },
        syncFailed: { title: "Falha na sincronização" },
        syncSuccess: { message: "Mensagens sincronizadas" },
        list: {
          get: {
            errors: {
              server: { title: "Erro no servidor ao listar as mensagens" },
            },
          },
        },
      },
    },
    sync: {
      category: "Cliente IMAP",

      title: "Sincronização IMAP",
      description: "Serviço de sincronização IMAP",
      container: {
        title: "Configuração da sincronização IMAP",
        description: "Defina os parâmetros da sincronização IMAP",
      },
      accountIds: {
        label: "IDs das contas",
        description: "IDs das contas IMAP que você quer sincronizar",
        placeholder: "Digite os IDs das contas separados por vírgula",
      },
      force: {
        label: "Forçar sincronização",
        description: "Sincronize mesmo que a última sincronização seja recente",
      },
      dryRun: {
        label: "Simulação",
        description: "Simule a execução sem alterar os dados",
      },
      maxMessages: {
        label: "Limite de mensagens",
        description: "Número máximo de mensagens a sincronizar por pasta",
        placeholder: "Digite o número máximo de mensagens",
      },
      post: {
        title: "Sincronizar",
        description: "Endpoint de sincronização",
        form: {
          title: "Configuração da sincronização",
          description: "Defina os parâmetros da sincronização",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pela sincronização",
          result: {
            title: "Resultados da sincronização",
            description: "Resultados detalhados da sincronização",
            accountsProcessed: "Contas processadas",
            foldersProcessed: "Pastas processadas",
            messagesProcessed: "Mensagens processadas",
            messagesAdded: "Mensagens adicionadas",
            messagesUpdated: "Mensagens atualizadas",
            messagesDeleted: "Mensagens excluídas",
            duration: "Duração",
          },
          errors: {
            error: {
              title: "Erro de sincronização",
              description: "Detalhes do erro",
              code: "Código do erro",
              message: "Mensagem de erro",
            },
          },
        },
        errors: {
          unauthorized: {
            title: "Autenticação necessária",
            description: "Entre na sua conta para continuar",
          },
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros da solicitação são inválidos",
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
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Os parâmetros da solicitação são inválidos",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso negado",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída",
      },
      widget: {
        title: "Sincronização IMAP completa",
        options: "Opções de sincronização",
        noAccounts: "Nenhuma conta IMAP configurada",
        result: "Resultado da sincronização",
        duration: "Duração",
        errors: "Erros",
        accountsProcessed: "Contas processadas",
        foldersProcessed: "Pastas processadas",
        messagesProcessed: "Mensagens processadas",
        messagesAdded: "Mensagens adicionadas",
        messagesUpdated: "Mensagens atualizadas",
        messagesDeleted: "Mensagens excluídas",
        submit: "Iniciar sincronização",
        submitting: "Sincronizando...",
      },
    },
    imapErrors: {
      accounts: {
        post: {
          error: {
            duplicate: {
              title: "A conta já existe",
            },
            server: {
              title: "Erro no servidor ao criar a conta",
            },
          },
        },
        get: {
          error: {
            not_found: {
              title: "Conta não encontrada",
            },
            server: {
              title: "Erro no servidor ao consultar a conta",
            },
          },
        },
        put: {
          error: {
            not_found: {
              title: "Conta não encontrada",
            },
            duplicate: {
              title: "Já existe uma conta com este e-mail",
            },
            server: {
              title: "Erro no servidor ao atualizar a conta",
            },
          },
        },
        delete: {
          error: {
            not_found: {
              title: "Conta não encontrada",
            },
            server: {
              title: "Erro no servidor ao excluir a conta",
            },
          },
          success: {
            title: "Conta excluída",
          },
        },
      },
      folders: {
        get: {
          error: {
            not_found: {
              title: "Pasta não encontrada",
            },
            server: {
              title: "Erro no servidor ao consultar a pasta",
            },
          },
        },
        sync: {
          error: {
            missing_account: {
              title:
                "Não foi possível localizar a conta para sincronizar a pasta",
            },
          },
        },
      },
      messages: {
        get: {
          error: {
            not_found: {
              title: "Mensagem não encontrada",
            },
            server: {
              title: "Erro no servidor ao consultar a mensagem",
            },
          },
        },
      },
      connection: {
        failed: "Falha na conexão",
        timeout: {
          title: "Tempo limite da conexão excedido",
        },
        test: {
          failed: "Falha no teste de conexão",
        },
        close: {
          failed: "Não foi possível encerrar a conexão",
        },
        folders: {
          list: {
            failed: "Não foi possível listar as pastas",
          },
        },
        messages: {
          list: {
            failed: "Não foi possível listar as mensagens",
          },
        },
      },
      sync: {
        failed: "Falha na sincronização",
        account: {
          failed: "Falha ao sincronizar a conta",
        },
        folder: {
          failed: "Falha ao sincronizar a pasta",
        },
        message: {
          failed: "Falha ao sincronizar a mensagem",
        },
        post: {
          error: {
            server: {
              title: "Erro no servidor durante a sincronização",
            },
          },
        },
      },
      validation: {
        account: {
          username: {
            required: "Informe o nome de usuário",
          },
          port: {
            invalid: "Número de porta inválido",
          },
          host: {
            invalid: "Host inválido",
          },
        },
      },
    },
    imap: {
      "example.com": "imap.example.com",
      "gmail.com": "imap.gmail.com",
      connection: {
        test: {
          success: "Teste de conexão concluído",
          failed: "Falha no teste de conexão",
          timeout: "Tempo limite do teste de conexão excedido",
        },
      },
      sync: {
        messages: {
          accounts: {
            success: "Todas as contas foram sincronizadas",
            successWithErrors: "A sincronização das contas terminou com erros",
          },
          account: {
            success: "Conta sincronizada",
            successWithErrors: "A sincronização da conta terminou com erros",
          },
          folders: {
            success: "Pastas sincronizadas",
            successWithErrors: "A sincronização das pastas terminou com erros",
          },
          messages: {
            success: "Mensagens sincronizadas",
            successWithErrors:
              "A sincronização das mensagens terminou com erros",
          },
        },
        errors: {
          default: "Falha na sincronização IMAP",
          account_failed: "Falha ao sincronizar a conta",
          folder_sync_failed: "Falha ao sincronizar a pasta",
          message_sync_error: "Erro ao sincronizar a mensagem",
          message_sync_failed: "Falha ao sincronizar a mensagem",
        },
      },
    },
    enums: {
      loggingLevel: {
        error: "Erro",
        warn: "Aviso",
        info: "Informação",
        debug: "Depuração",
      },
      syncStatus: {
        pending: "Pendente",
        syncing: "Sincronizando",
        synced: "Sincronizado",
        error: "Erro",
      },
      overallSyncStatus: {
        idle: "Inativo",
        running: "Em execução",
        completed: "Concluído",
        failed: "Falhou",
        cancelled: "Cancelado",
      },
      sortOrder: {
        asc: "Crescente",
        desc: "Decrescente",
      },
      authMethod: {
        plain: "Plain",
        oauth2: "OAuth2",
        xoauth2: "XOAuth2",
      },
      imapAuthMethod: {
        plain: "Plain",
        oauth2: "OAuth2",
        xoauth2: "XOAuth2",
      },
      specialUseType: {
        inbox: "Caixa de entrada",
        sent: "Enviado",
        drafts: "Rascunhos",
        trash: "Lixeira",
        junk: "Spam",
        archive: "Arquivo",
      },
      folderSortField: {
        name: "Nome",
        displayName: "Nome de exibição",
        messageCount: "Total de mensagens",
        unseenCount: "Mensagens não lidas",
        createdAt: "Criado em",
      },
      accountSortField: {
        name: "Nome",
        email: "E-mail",
        host: "Host",
        enabled: "Ativado",
        lastSyncAt: "Última sincronização",
        createdAt: "Criado em",
      },
      connectionStatus: {
        disconnected: "Desconectado",
        connecting: "Conectando",
        connected: "Conectado",
        error: "Erro",
        timeout: "Tempo limite excedido",
      },
      syncStatusFilter: {
        all: "Todos os status de sincronização",
      },
      accountStatusFilter: {
        all: "Todos os status de conta",
        enabled: "Ativado",
        disabled: "Desativado",
      },
      accountFilter: {
        all: "Todas as contas",
      },
      messageSortField: {
        subject: "Assunto",
        senderName: "Nome do remetente",
        senderEmail: "E-mail do remetente",
        recipientEmail: "E-mail do destinatário",
        recipientName: "Nome do destinatário",
        isRead: "Status de leitura",
        isFlagged: "Com sinalizador",
        messageSize: "Tamanho da mensagem",
        sentAt: "Enviado em",
        createdAt: "Criado em",
      },
      messageStatusFilter: {
        all: "Todas as mensagens",
        read: "Lida",
        unread: "Não lida",
        flagged: "Com sinalizador",
        unflagged: "Sem sinalizador",
        draft: "Rascunho",
        deleted: "Excluído",
        hasAttachments: "Com anexos",
        noAttachments: "Sem anexos",
      },
      healthStatus: {
        healthy: "Operacional",
        warning: "Aviso",
        error: "Erro",
        maintenance: "Em manutenção",
      },
      performanceStatus: {
        good: "Bom",
        warning: "Aviso",
        error: "Erro",
      },
    },
  },
  messages: {
    category: "Mensagens de e-mail",
    tag: "Mensagens",
    tags: {
      stats: "Estatísticas",
      analytics: "Análises",
    },
    id: {
      category: "E-mails",
      tags: {
        emails: "E-mails",
      },
      title: "Detalhes do e-mail",
      description: "Consulte um e-mail pelo identificador exclusivo",
      container: {
        title: "Detalhes do e-mail",
        description: "Veja as informações de um e-mail específico",
      },
      fields: {
        id: {
          label: "ID do e-mail",
          description:
            "Identificador exclusivo do e-mail que você quer consultar",
        },
      },
      response: {
        email: {
          title: "Detalhes do e-mail",
          description: "Informações completas do e-mail solicitado",
          id: "ID do e-mail",
          subject: "Assunto",
          recipientEmail: "E-mail do destinatário",
          recipientName: "Nome do destinatário",
          senderEmail: "E-mail do remetente",
          senderName: "Nome do remetente",
          type: "Tipo de e-mail",
          status: "Status",
          templateName: "Nome do modelo",
          emailProvider: "Provedor de e-mail",
          externalId: "ID externo",
          sentAt: "Enviado em",
          deliveredAt: "Entregue em",
          openedAt: "Aberto em",
          clickedAt: "Data do clique",
          retryCount: "Total de novas tentativas",
          error: "Mensagem de erro",
          userId: "ID do usuário",
          leadId: "ID do lead",
          createdAt: "Criado em",
          updatedAt: "Atualizado em",
        },
      },
      get: {
        errors: {
          validation: {
            title: "Erro de validação",
            description: "O ID de e-mail informado é inválido",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "Entre na sua conta para ver os detalhes do e-mail",
          },
          not_found: {
            title: "E-mail não encontrado",
            description: "Nenhum e-mail corresponde ao ID informado",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para ver este e-mail",
          },
          server: {
            title: "Erro no servidor",
            description:
              "Ocorreu um erro interno no servidor ao consultar o e-mail",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "O ID de e-mail informado é inválido",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para ver os detalhes do e-mail",
        },
        notFound: {
          title: "E-mail não encontrado",
          description: "Nenhum e-mail corresponde ao ID informado",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para ver este e-mail",
        },
        server: {
          title: "Erro no servidor",
          description:
            "Ocorreu um erro interno no servidor ao consultar o e-mail",
        },
        conflict: {
          title: "Conflito de dados",
          description:
            "Ocorreu um conflito ao processar a solicitação de e-mail",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede ao consultar o e-mail",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Há alterações não salvas",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
      },
      success: {
        title: "E-mail encontrado",
        description: "Os detalhes do e-mail estão disponíveis",
      },
      widget: {
        parties: "Remetente e destinatário",
        to: "Para",
        from: "De",
        timestamps: "Datas e horários",
        sentAt: "Enviado em",
        deliveredAt: "Entregue em",
        openedAt: "Aberto em",
        clickedAt: "Data do clique",
        technical: "Dados técnicos",
        template: "Modelo",
        provider: "Provedor",
        externalId: "ID externo",
        retryCount: "Total de novas tentativas",
        error: "Erro",
        associations: "Vínculos",
        lead: "Lead",
        user: "Usuário",
        notFound: "E-mail não encontrado",
      },
      enums: {
        status: {
          pending: "Pendente",
          sent: "Enviado",
          delivered: "Entregue",
          opened: "Aberto",
          clicked: "Com cliques",
          bounced: "Devolvido",
          failed: "Falhou",
          unsubscribed: "Inscrição cancelada",
        },
        type: {
          transactional: "Transacional",
          marketing: "Marketing",
          notification: "Notificação",
          system: "Sistema",
          leadCampaign: "Campanha para leads",
          userCommunication: "Comunicação com usuários",
        },
        provider: {
          resend: "Resend",
          sendgrid: "SendGrid",
          mailgun: "Mailgun",
          ses: "Amazon SES",
          smtp: "SMTP",
          mailjet: "Mailjet",
          postmark: "Postmark",
          other: "Outro",
        },
      },
    },
    list: {
      category: "E-mails",
      tags: {
        emails: "E-mails",
      },
      title: "Lista de e-mails",
      description: "Consulte e-mails com filtros e paginação",
      container: {
        title: "Lista de e-mails",
        description:
          "Defina os parâmetros da lista de e-mails e veja os resultados",
      },
      filters: {
        title: "Filtros",
        description: "Filtre e pesquise e-mails",
      },
      displayOptions: {
        title: "Opções de exibição",
      },
      fields: {
        dateRange: {
          title: "Período",
        },
        page: {
          label: "Página",
          description: "Número da página que você quer consultar",
          placeholder: "Digite o número da página",
        },
        limit: {
          label: "Limite",
          description: "Número de itens por página",
          placeholder: "Digite o limite",
        },
        search: {
          label: "Buscar",
          description: "Busque e-mails por assunto, destinatário ou remetente",
          placeholder: "Buscar e-mails...",
        },
        status: {
          label: "Status",
          description: "Filtre pelo status do e-mail",
          placeholder: "Selecione o status",
        },
        channel: {
          label: "Canal",
          description: "Filtre pelo canal da mensagem",
        },
        type: {
          label: "Tipo",
          description: "Filtre pelo tipo de e-mail",
          placeholder: "Selecione o tipo",
        },
        sortBy: {
          label: "Ordenar por",
          description: "Campo usado para ordenar os resultados",
          placeholder: "Selecione o campo de ordenação",
        },
        sortOrder: {
          label: "Ordem",
          description: "Sentido da ordenação",
          placeholder: "Selecione a ordem",
        },
        dateFrom: {
          label: "Data inicial",
          description: "Mostre os e-mails a partir desta data",
          placeholder: "Selecione a data inicial",
        },
        dateTo: {
          label: "Data final",
          description: "Mostre os e-mails até esta data",
          placeholder: "Selecione a data final",
        },
      },
      response: {
        emails: {
          title: "E-mails",
          emptyState: {
            title: "Nenhum e-mail encontrado",
            description: "Nenhum e-mail corresponde aos filtros atuais",
          },
          item: {
            title: "E-mail",
            description: "Detalhes do e-mail",
            id: "ID",
            subject: "Assunto",
            recipientEmail: "E-mail do destinatário",
            recipientName: "Nome do destinatário",
            senderEmail: "E-mail do remetente",
            senderName: "Nome do remetente",
            type: "Tipo",
            status: "Status",
            templateName: "Nome do modelo",
            emailProvider: "Provedor de e-mail",
            externalId: "ID externo",
            sentAt: "Enviado em",
            deliveredAt: "Entregue em",
            openedAt: "Aberto em",
            clickedAt: "Data do clique",
            retryCount: "Total de novas tentativas",
            error: "Erro",
            userId: "ID do usuário",
            leadId: "ID do lead",
            createdAt: "Criado em",
            updatedAt: "Atualizado em",
            emailCore: {
              title: "Informações básicas",
            },
            emailParties: {
              title: "Remetente e destinatário",
            },
            emailMetadata: {
              title: "Metadados",
            },
            emailEngagement: {
              title: "Acompanhamento de interações",
            },
            technicalDetails: {
              title: "Dados técnicos",
            },
            associatedIds: {
              title: "IDs associados",
            },
            timestamps: {
              title: "Datas e horários",
            },
          },
        },
        pagination: {
          title: "Paginação",
          description: "Informações de paginação",
          page: "Página atual",
          limit: "Itens por página",
          total: "Total de itens",
          totalPages: "Total de páginas",
        },
        filters: {
          title: "Filtros aplicados",
          description: "Filtros em uso",
          status: "Filtro de status",
          type: "Filtro de tipo",
          search: "Termo de busca",
          dateFrom: "Data inicial",
          dateTo: "Data final",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Os parâmetros informados são inválidos",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para acessar este recurso",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        notFound: {
          title: "Não encontrado",
          description: "Não foi possível localizar o recurso solicitado",
        },
        server: {
          title: "Erro no servidor",
          description: "O servidor encontrou um erro interno",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
        conflict: {
          title: "Conflito",
          description: "A solicitação entra em conflito com o estado atual",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
      },
      success: {
        title: "Sucesso",
        description: "E-mails carregados",
      },
      widget: {
        to: "Para",
        retries: "Novas tentativas",
        opened: "Aberto",
        clicked: "Com cliques",
        stats: "Estatísticas",
        graphs: "Gráficos",
        refresh: "Atualizar",
        searchPlaceholder: "Buscar e-mails...",
        clearSearch: "Limpar",
        emptyState: "Nenhum e-mail encontrado",
        emptyFiltered: "Nenhum e-mail corresponde aos filtros",
        page: "Página",
        tabs: {
          all: "Todos",
          sent: "Enviado",
          delivered: "Entregue",
          opened: "Aberto",
          failed: "Falhou",
          bounced: "Devolvido",
        },
      },
      enums: {
        type: {
          transactional: "Transacional",
          marketing: "Marketing",
          notification: "Notificação",
          system: "Sistema",
          leadCampaign: "Campanha para leads",
          userCommunication: "Comunicação com usuários",
        },
        typeFilter: {
          any: "Todos os tipos",
        },
        channel: {
          email: "E-mail",
          sms: "SMS",
          whatsapp: "WhatsApp",
          telegram: "Telegram",
        },
        channelFilter: {
          any: "Todos os canais",
        },
        sortField: {
          subject: "Assunto",
          recipientEmail: "E-mail do destinatário",
          recipientName: "Nome do destinatário",
          type: "Tipo",
          status: "Status",
          sentAt: "Enviado em",
          createdAt: "Criado em",
        },
        sortOrder: {
          asc: "Crescente",
          desc: "Decrescente",
        },
      },
    },
    stats: {
      category: "E-mails",
      tags: {
        stats: "Estatísticas",
        analytics: "Análises",
      },
      dateRange: {
        today: "Hoje",
        yesterday: "Ontem",
        last7Days: "Últimos 7 dias",
        last30Days: "Últimos 30 dias",
        last90Days: "Últimos 90 dias",
        thisWeek: "Esta semana",
        lastWeek: "Semana passada",
        thisMonth: "Este mês",
        lastMonth: "Mês passado",
        thisQuarter: "Este trimestre",
        lastQuarter: "Trimestre passado",
        thisYear: "Este ano",
        lastYear: "Ano passado",
        custom: "Período personalizado",
      },
      get: {
        title: "Estatísticas de e-mail",
        description: "Consulte estatísticas e métricas detalhadas de e-mail",
        form: {
          title: "Consulta de estatísticas de e-mail",
          description: "Parâmetros para consultar as estatísticas de e-mail",
        },
        startDate: {
          label: "Data inicial",
          description: "Data inicial do período analisado",
        },
        endDate: {
          label: "Data final",
          description: "Data final do período analisado",
        },
        accountId: {
          label: "ID da conta",
          description: "Veja as estatísticas de uma conta específica",
        },
        type: {
          label: "Tipo de e-mail",
          description: "Filtre pelo tipo de e-mail",
          options: {
            all: "Todos",
            sent: "Enviado",
            received: "Recebidos",
            draft: "Rascunho",
            trash: "Lixeira",
          },
        },
        groupBy: {
          label: "Agrupar por",
          description: "Critério de agrupamento das estatísticas",
          options: {
            day: "Por dia",
            week: "Por semana",
            month: "Por mês",
            account: "Por conta",
            type: "Por tipo",
          },
        },
        includeDetails: {
          label: "Incluir detalhes",
          description: "Mostre os resultados detalhados",
        },
        status: {
          label: "Status do e-mail",
          description: "Filtre pelo status do e-mail",
        },
        search: {
          label: "Buscar",
          description: "Busque e-mails por assunto ou destinatário",
        },
        timePeriod: {
          label: "Período",
          description: "Intervalo entre os pontos da série histórica",
          hour: "Hora",
          day: "Dia",
          week: "Semana",
          month: "Mês",
          quarter: "Trimestre",
          year: "Ano",
        },
        dateRangePreset: {
          label: "Período predefinido",
          description: "Use um período predefinido para filtrar",
        },
        dateFrom: {
          label: "Data inicial",
          description: "Mostre os e-mails a partir desta data",
        },
        dateTo: {
          label: "Data final",
          description: "Filtre os e-mails até esta data",
        },
        chartType: {
          label: "Tipo de gráfico",
          description: "Formato de exibição dos dados",
          line: "Gráfico de linhas",
          bar: "Gráfico de barras",
          area: "Gráfico de área",
          pie: "Gráfico de pizza",
          donut: "Gráfico de rosca",
        },
        includeComparison: {
          label: "Incluir comparação",
          description: "Compare com o período anterior",
        },
        sortBy: {
          label: "Ordenar por",
          description: "Campo pelo qual os e-mails serão ordenados",
        },
        sortOrder: {
          label: "Ordem",
          description: "Ordem crescente ou decrescente",
        },
        response: {
          title: "Resposta de estatísticas de e-mail",
          description: "Dados detalhados das métricas e estatísticas de e-mail",
          totalEmails: "Total de e-mails",
          sentEmails: "E-mails enviados",
          deliveredEmails: "E-mails entregues",
          openedEmails: "E-mails abertos",
          clickedEmails: "E-mails com cliques",
          bouncedEmails: "E-mails devolvidos",
          failedEmails: "E-mails com falha",
          draftEmails: "Rascunhos de e-mail",
          openRate: "Taxa de abertura",
          clickRate: "Taxa de cliques",
          deliveryRate: "Taxa de entrega",
          bounceRate: "Taxa de devolução",
          failureRate: "Taxa de falhas",
          emailsByProvider: "E-mails por provedor",
          emailsByTemplate: "E-mails por modelo",
          emailsByStatus: "E-mails por status",
          emailsByType: "E-mails por tipo",
          emailsWithUserId: "E-mails com ID de usuário",
          emailsWithoutUserId: "E-mails sem ID de usuário",
          emailsWithLeadId: "E-mails com ID de lead",
          emailsWithoutLeadId: "E-mails sem ID de lead",
          emailsWithErrors: "E-mails com erros",
          emailsWithoutErrors: "E-mails sem erros",
          averageRetryCount: "Média de novas tentativas",
          maxRetryCount: "Máximo de novas tentativas",
          averageProcessingTime: "Tempo médio de processamento",
          averageDeliveryTime: "Tempo médio de entrega",
          historicalData: "Dados históricos",
          groupedStats: "Estatísticas agrupadas",
          generatedAt: "Gerado em",
          dataRange: "Período dos dados",
          recentActivity: "Atividade recente",
          topPerformingTemplates: "Modelos com melhor desempenho",
          topPerformingProviders: "Provedores com melhor desempenho",
          metrics: {
            totalEmails: "Total de e-mails",
            sentEmails: "E-mails enviados",
            deliveredEmails: "E-mails entregues",
            openedEmails: "E-mails abertos",
            clickedEmails: "E-mails com cliques",
            bouncedEmails: "E-mails devolvidos",
            failedEmails: "E-mails com falha",
            deliveryRate: "Taxa de entrega",
            openRate: "Taxa de abertura",
            clickRate: "Taxa de cliques",
            bounceRate: "Taxa de devolução",
            failureRate: "Taxa de falhas",
            emails_with_errors: "E-mails com erros",
            average_retry_count: "Média de novas tentativas",
            average_processing_time: "Tempo médio de processamento (ms)",
            average_delivery_time: "Tempo médio de entrega (ms)",
            provider_historical: "Histórico por provedor",
            template_historical: "Histórico por modelo",
            engagement_historical: "Histórico de interações",
          },
          retry: {
            no_retries: "Nenhuma nova tentativa",
            with_retries: "Com novas tentativas",
          },
          association: {
            with_user: "Com usuário",
            with_lead: "Com lead",
            with_both: "Com usuário e lead",
            with_neither: "Sem vínculos",
          },
        },
        errors: {
          unauthorized: {
            title: "Autenticação necessária",
            description:
              "Entre na sua conta para acessar as estatísticas de e-mail",
          },
          validation: {
            title: "Erro de validação",
            description:
              "Os parâmetros informados na solicitação são inválidos",
          },
          server: {
            title: "Erro no servidor",
            description:
              "Ocorreu um erro interno no servidor ao consultar as estatísticas",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede ao consultar as estatísticas",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem acesso às estatísticas de e-mail",
          },
          notFound: {
            title: "Não encontrado",
            description: "Estatísticas de e-mail não encontradas",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Salve suas alterações antes de continuar",
          },
          conflict: {
            title: "Conflito",
            description:
              "Ocorreu um conflito de dados ao consultar as estatísticas",
          },
        },
        success: {
          title: "Sucesso",
          description: "Estatísticas de e-mail carregadas",
        },
      },
      widget: {
        title: "Estatísticas de e-mail",
        total: "Total",
        sent: "Enviado",
        delivered: "Entregue",
        opened: "Aberto",
        clicked: "Com cliques",
        bounced: "Devolvido",
        failed: "Falhou",
        errors: "Erros",
        engagementRates: "Taxas de interação",
        deliveryRate: "Taxa de entrega",
        openRate: "Taxa de abertura",
        clickRate: "Taxa de cliques",
        bounceRate: "Taxa de devolução",
        failureRate: "Taxa de falhas",
        byStatus: "Por status",
        byType: "Por tipo",
        avgRetries: "Média de novas tentativas",
        avgDeliveryMs: "Tempo médio de entrega",
        viewList: "Ver lista",
        refresh: "Atualizar",
        search: "Buscar e-mails...",
      },
      enums: {
        status: {
          pending: "Pendente",
          sent: "Enviado",
          delivered: "Entregue",
          opened: "Aberto",
          clicked: "Com cliques",
          bounced: "Devolvido",
          failed: "Falhou",
          unsubscribed: "Inscrição cancelada",
        },
        statusFilter: {
          any: "Todos os status",
        },
        type: {
          transactional: "Transacional",
          marketing: "Marketing",
          notification: "Notificação",
          system: "Sistema",
          leadCampaign: "Campanha para leads",
          userCommunication: "Comunicação com usuários",
        },
        typeFilter: {
          any: "Todos os tipos",
        },
        sortField: {
          subject: "Assunto",
          recipientEmail: "E-mail do destinatário",
          recipientName: "Nome do destinatário",
          type: "Tipo",
          status: "Status",
          sentAt: "Enviado em",
          createdAt: "Criado em",
        },
        sortOrder: {
          asc: "Crescente",
          desc: "Decrescente",
        },
      },
    },
    enums: {
      status: {
        pending: "Pendente",
        sent: "Enviado",
        delivered: "Entregue",
        opened: "Aberto",
        clicked: "Com cliques",
        bounced: "Devolvido",
        failed: "Falhou",
        unsubscribed: "Inscrição cancelada",
      },
      statusFilter: {
        any: "Todos os status",
      },
      type: {
        transactional: "Transacional",
        marketing: "Marketing",
        notification: "Notificação",
        system: "Sistema",
        leadCampaign: "Campanha para leads",
        userCommunication: "Comunicação com usuários",
      },
      typeFilter: {
        any: "Todos os tipos",
      },
      provider: {
        resend: "Resend",
        sendgrid: "SendGrid",
        mailgun: "Mailgun",
        ses: "Amazon SES",
        smtp: "SMTP",
        mailjet: "Mailjet",
        postmark: "Postmark",
        other: "Outro",
      },
      sortField: {
        subject: "Assunto",
        recipientEmail: "E-mail do destinatário",
        recipientName: "Nome do destinatário",
        type: "Tipo",
        status: "Status",
        sentAt: "Enviado em",
        createdAt: "Criado em",
      },
      retryRange: {
        noRetries: "Nenhuma nova tentativa",
        oneToTwo: "1-2 novas tentativas",
        threeToFive: "3-5 novas tentativas",
        sixPlus: "6+ novas tentativas",
      },
      syncStatus: {
        pending: "Sincronização pendente",
        syncing: "Sincronizando",
        synced: "Sincronizado",
        failed: "Falha na sincronização",
      },
      specialFolder: {
        inbox: "Caixa de entrada",
        sent: "Enviado",
        drafts: "Rascunhos",
        trash: "Lixeira",
        spam: "Spam",
        archive: "Arquivo",
      },
      sortOrder: {
        asc: "Crescente",
        desc: "Decrescente",
      },
    },
  },
  send: {
    title: "Enviar mensagem",
    description: "Envie uma mensagem por e-mail, SMS, WhatsApp ou Telegram",
    category: "Mensagens",
    tag: "Enviar",

    container: {
      title: "Enviar mensagem",
      description: "Envie por uma conta de mensagens configurada",
    },

    accountId: {
      label: "Conta de mensagens",
      description: "Conta usada no envio",
      placeholder: "Selecione o UUID da conta",
    },
    to: {
      label: "Destinatário",
      description: "Endereço de e-mail, telefone ou ID do chat",
      placeholder: "user@example.com ou +12025551234",
    },
    toName: {
      label: "Nome do destinatário",
      description: "Nome de exibição do destinatário (opcional)",
      placeholder: "John Doe",
    },
    subject: {
      label: "Assunto",
      description: "Assunto (usado em e-mails, opcional nos demais canais)",
      placeholder: "Digite o assunto...",
    },
    text: {
      label: "Mensagem",
      description:
        "Texto simples para SMS, WhatsApp e Telegram. No e-mail, serve de alternativa ao HTML.",
      placeholder: "Digite sua mensagem...",
    },
    html: {
      label: "Conteúdo HTML",
      description:
        "Corpo em HTML (opcional e só para e-mails). Sem HTML, o e-mail usa o texto simples.",
      placeholder: "<p>Digite o conteúdo HTML do e-mail...</p>",
    },
    senderName: {
      label: "Nome do remetente",
      description: "Nome de exibição do remetente (opcional e só para e-mails)",
      placeholder: "Sua empresa",
    },
    replyTo: {
      label: "Reply-To",
      description:
        "Endereço para receber respostas (opcional e só para e-mails)",
      placeholder: "support@example.com",
    },
    leadId: {
      label: "ID do lead",
      description: "Lead associado para rastreamento (opcional)",
      placeholder: "UUID",
    },
    campaignId: {
      label: "ID da campanha",
      description: "Campanha associada para rastreamento (opcional)",
      placeholder: "UUID",
    },

    response: {
      title: "Resultado do envio",
      description: "Informa o resultado do envio",
      messageId: { label: "ID da mensagem" },
      accountName: { label: "Conta" },
      channel: { label: "Canal" },
      provider: { label: "Provedor" },
      sentAt: { label: "Enviado em" },
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados informados e tente de novo",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para enviar mensagens",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor durante o envio",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a este recurso",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante o envio",
      },
      notFound: {
        title: "Conta não encontrada",
        description: "A conta de mensagens informada não foi encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação entra em conflito com dados existentes",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },

    success: {
      title: "Mensagem enviada",
      description: "Sua mensagem foi enviada",
    },
  },
  smtpClient: {
    tag: "Cliente SMTP",
    category: "Serviços de e-mail",
    components: {
      email: {
        tagline: "Plataforma de IA com liberdade de expressão",
        footer: {
          needHelp: "Precisa de ajuda?",
          helpText: "Precisa de ajuda? Escreva para",
          unsubscribeText: "Quer parar de receber estes e-mails?",
          unsubscribeLink: "Cancelar inscrição",
          copyright:
            "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
          visitWebsite: "Visitar o site",
          allRightsReserved:
            "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
          feedbackHook:
            "Tem algo a dizer? Responda a este e-mail. A gente lê de verdade.",
          feedbackBody:
            "Encontrou um bug, tem uma sugestão ou sentiu falta de algo? Se a sua resposta ajudar, você ganha {{credits}} créditos. É um mês inteiro por nossa conta.",
          feedbackLink: "Responda e conte o que achou →",
          footerSeparator: " · ",
        },
      },
      post: {
        title: "Componentes",
        description: "Endpoint de componentes",
        form: {
          title: "Configuração dos componentes",
          description: "Defina os parâmetros dos componentes",
        },
        response: {
          title: "Resposta",
          description: "Dados retornados pelos componentes",
        },
        errors: {
          unauthorized: {
            title: "Autenticação necessária",
            description: "Entre na sua conta para continuar",
          },
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros da solicitação são inválidos",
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
            description: "Ocorreu um conflito de dados",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída",
        },
      },
    },
    emailSending: {
      email: {
        defaultSenderName: "Sistema",
        errors: {
          sending_failed: "Não foi possível enviar o e-mail para {{recipient}}",
        },
      },
    },
    emailHandling: {
      email: {
        errors: {
          rendering_failed: "Não foi possível renderizar o modelo de e-mail",
          send_failed: "Não foi possível enviar o e-mail",
          email_failed_subject: "Falha no e-mail",
          unknown_recipient: "Destinatário desconhecido",
          unknown_sender: "Sistema",
          email_render_exception:
            "Ocorreu um erro inesperado ao renderizar o e-mail",
          batch_send_failed: "Falha no envio de e-mails em lote",
        },
      },
    },
    sending: {
      errors: {
        unauthorized: {
          title: "Autenticação necessária",
          description: "Autentique-se para enviar e-mails via SMTP",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro no servidor SMTP",
        },
        rejected: {
          title: "E-mail rejeitado",
          defaultReason: "O servidor rejeitou o e-mail",
        },
        no_recipients: {
          title: "Nenhum destinatário aceito",
          defaultReason: "O servidor não aceitou nenhum destinatário",
        },
        rate_limit: {
          title: "Limite de solicitações excedido",
        },
        capacity: {
          title: "Erro de capacidade",
        },
        no_account: {
          title: "Nenhuma conta SMTP disponível",
        },
      },
    },
    emailMetadata: {
      errors: {
        server: {
          title: "Erro no servidor ao processar metadados do e-mail",
          description: "Não foi possível salvar os metadados do e-mail",
        },
      },
    },
    enums: {
      status: {
        active: "Ativo",
        inactive: "Inativo",
        error: "Erro",
        testing: "Em teste",
      },
      securityType: {
        none: "Nenhum",
        tls: "TLS",
        ssl: "SSL",
        starttls: "STARTTLS",
      },
      statusFilter: {
        all: "Todos os status",
      },
      healthStatus: {
        healthy: "Operacional",
        degraded: "Com instabilidade",
        unhealthy: "Com falha",
        unknown: "Desconhecido",
      },
      healthStatusFilter: {
        all: "Todas as condições operacionais",
      },
      sortField: {
        name: "Nome",
        status: "Status",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
        priority: "Prioridade",
        totalEmailsSent: "Total de e-mails enviados",
        lastUsedAt: "Último uso",
      },
      campaignType: {
        leadCampaign: "Campanha para leads",
        newsletter: "Newsletter",
        signupNurture: "Acompanhamento pós-cadastro",
        retention: "Retenção",
        winback: "Reativação",
        transactional: "Transacional",
        notification: "Notificação",
        system: "Sistema",
      },
      campaignTypeFilter: {
        all: "Todos os tipos de campanha",
      },
      selectionRuleSortField: {
        name: "Nome",
        priority: "Prioridade",
        campaignType: "Tipo de campanha",
        journeyVariant: "Variante do fluxo",
        campaignStage: "Etapa da campanha",
        country: "País",
        language: "Idioma",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
        emailsSent: "E-mails enviados",
        successRate: "Taxa de sucesso",
        lastUsedAt: "Último uso",
      },
      selectionRuleStatusFilter: {
        all: "Todos",
        active: "Ativo",
        inactive: "Inativo",
        default: "Padrão",
        failover: "Contingência",
      },
      loadBalancingStrategy: {
        roundRobin: "Rodízio",
        weighted: "Por peso",
        priority: "Prioridade",
        leastUsed: "Menos usado",
      },
      testResult: {
        success: "Sucesso",
        authFailed: "Falha na autenticação",
        connectionFailed: "Falha na conexão",
        timeout: "Tempo limite excedido",
        unknownError: "Erro desconhecido",
      },
    },
  },

  // Core emails level translations
  tag: "E-mails",
  tags: {
    stats: "Estatísticas",
    analytics: "Análises",
  },
  error: {
    default: "Ocorreu um erro",
  },
  template: {
    tagline: "IA sem censura",
  },
  footer: {
    visitWebsite: "Visitar o site",
    allRightsReserved: "Todos os direitos reservados",
  },

  // Email Templates
  templates: {
    leads: {
      batch: {
        update: {
          meta: {
            name: "E-mail sobre atualização de leads em lote",
            description:
              "E-mail que sai quando há uma atualização de leads em lote",
          },
          preview: {
            totalMatched: "Total de leads encontrados",
            totalMatched_description:
              "Número de leads que correspondem aos critérios",
            totalProcessed: "Total processado",
            totalProcessed_description: "Número de leads processados",
            totalUpdated: "Total atualizado",
            totalUpdated_description: "Número de leads atualizados sem erros",
            errorsCount: "Total de erros",
            errorsCount_description: "Número de erros durante o processamento",
            dryRun: "Simulação",
            dryRun_description: "Gere só uma prévia, sem alterar os dados",
            userId: "ID do usuário",
            userId_description: "ID do usuário que executa a ação",
          },
        },
      },
      welcome: {
        meta: {
          name: "E-mail de boas-vindas para leads",
          description: "E-mail que dá boas-vindas a novos leads",
        },
        preview: {
          leadId: "ID do lead",
          leadId_description: "Identificador exclusivo do lead",
          businessName: "Nome da empresa",
          businessName_description: "Nome da empresa (opcional)",
          email: "E-mail",
          email_description: "Endereço de e-mail do lead",
          userId: "ID do usuário",
          userId_description: "ID do usuário associado (opcional)",
        },
      },
    },
    contact: {
      form: {
        meta: {
          name: "Envio do formulário de contato",
          description:
            "E-mail que sai quando alguém envia o formulário de contato",
        },
        preview: {
          name: "Nome",
          name_description: "Nome do contato",
          email: "E-mail",
          email_description: "Endereço de e-mail do contato",
          company: "Empresa",
          company_description: "Nome da empresa (opcional)",
          subject: "Assunto",
          subject_description: "Assunto da mensagem",
          message: "Mensagem",
          message_description: "Conteúdo da mensagem",
          isForCompany: "Para a conta da empresa",
          isForCompany_description:
            "Indica se o e-mail vai para a equipe da empresa",
          userId: "ID do usuário",
          userId_description: "ID do usuário associado (opcional)",
          leadId: "ID do lead",
          leadId_description: "ID do lead associado (opcional)",
        },
      },
    },
    newsletter: {
      unsubscribe: {
        meta: {
          name: "Confirmação de cancelamento da newsletter",
          description:
            "E-mail que confirma o cancelamento da inscrição na newsletter",
        },
        preview: {
          email: "E-mail",
          email_description: "Endereço de e-mail que sairá da lista",
        },
      },
      welcome: {
        meta: {
          name: "E-mail de boas-vindas à newsletter",
          description:
            "E-mail de boas-vindas para quem se inscreve na newsletter",
        },
        preview: {
          email: "E-mail",
          email_description: "Endereço de e-mail de quem se inscreveu",
          name: "Nome",
          name_description: "Nome de quem se inscreveu (opcional)",
          leadId: "ID do lead",
          leadId_description: "ID do lead associado (opcional)",
          userId: "ID do usuário",
          userId_description: "ID do usuário associado (opcional)",
        },
      },
    },
    password: {
      reset: {
        confirm: {
          meta: {
            name: "Confirmação de redefinição de senha",
            description: "E-mail que confirma a redefinição da senha",
          },
          preview: {
            publicName: "Nome público",
            publicName_description: "Nome que aparece no perfil do usuário",
            userId: "ID do usuário",
            userId_description: "Identificador exclusivo do usuário",
          },
        },
        request: {
          meta: {
            name: "Solicitação para redefinir a senha",
            description: "E-mail com o link para redefinir a senha",
          },
          preview: {
            publicName: "Nome público",
            publicName_description: "Nome que aparece no perfil do usuário",
            userId: "ID do usuário",
            userId_description: "Identificador exclusivo do usuário",
            passwordResetUrl: "URL para redefinir a senha",
            passwordResetUrl_description:
              "URL usada para definir uma nova senha",
          },
        },
      },
    },
    signup: {
      welcome: {
        meta: {
          name: "Boas-vindas após criar a conta",
          description:
            "E-mail que dá boas-vindas a quem acaba de criar uma conta",
        },
        preview: {
          privateName: "Nome privado",
          privateName_description: "Nome do usuário com acesso restrito",
          userId: "ID do usuário",
          userId_description: "Identificador exclusivo do usuário",
          leadId: "ID do lead",
          leadId_description: "ID do lead associado",
        },
      },
    },
    users: {
      welcome: {
        meta: {
          name: "E-mail de boas-vindas ao usuário",
          description: "E-mail para receber novos usuários",
        },
        preview: {
          userId: "ID do usuário",
          userId_description: "Identificador exclusivo do usuário",
          email: "E-mail",
          email_description: "Endereço de e-mail do usuário",
          privateName: "Nome privado",
          privateName_description: "Nome do usuário com acesso restrito",
          publicName: "Nome público",
          publicName_description: "Nome que aparece no perfil do usuário",
          leadId: "ID do lead",
          leadId_description: "ID do lead associado (opcional)",
        },
      },
    },
    subscription: {
      success: {
        meta: {
          name: "Assinatura confirmada",
          description: "E-mail de confirmação da assinatura",
        },
        preview: {
          privateName: "Nome privado",
          privateName_description: "Nome do usuário com acesso restrito",
          userId: "ID do usuário",
          userId_description: "Identificador exclusivo do usuário",
          leadId: "ID do lead",
          leadId_description: "ID do lead associado",
          planName: "Nome do plano",
          planName_description: "Nome do plano de assinatura",
        },
      },
    },
    admin: {
      signup: {
        meta: {
          name: "Admin: novo cadastro",
          description: "Aviso à administração quando alguém cria uma conta",
        },
        preview: {
          privateName: "Nome privado",
          publicName: "Nome público",
          email: "E-mail",
          userId: "ID do usuário",
          subscribeToNewsletter: "Inscrição na newsletter",
        },
      },
      subscription: {
        meta: {
          name: "Admin: nova assinatura",
          description:
            "Aviso à administração quando um usuário assina um plano",
        },
        preview: {
          privateName: "Nome privado",
          publicName: "Nome público",
          email: "E-mail",
          planName: "Nome do plano",
          statusName: "Status",
        },
      },
      user_create: {
        meta: {
          name: "Admin: nova conta criada",
          description:
            "Aviso à administração quando o sistema cria uma conta de usuário",
        },
        preview: {
          privateName: "Nome privado",
          publicName: "Nome público",
          email: "E-mail",
          userId: "ID do usuário",
          leadId: "ID do lead",
        },
      },
      contact: {
        meta: {
          name: "Admin: envio do formulário de contato",
          description:
            "Aviso à administração quando alguém envia o formulário de contato",
        },
        preview: {
          name: "Nome do remetente",
          email: "E-mail do remetente",
          subject: "Assunto",
          message: "Mensagem",
          company: "Empresa",
          userId: "ID do usuário",
          leadId: "ID do lead",
        },
      },
    },
  },

  // Email Preview System
  preview: {
    render: {
      post: {
        title: "Gerar prévia do e-mail",
        titleShort: "Gerar prévia",
        description: "Gere no servidor uma prévia dos modelos de e-mail",
        container: {
          title: "Configuração da prévia do e-mail",
        },
        success: {
          title: "Prévia gerada",
          description: "A prévia do e-mail está pronta",
        },
        fields: {
          templateId: {
            label: "ID do modelo",
            description: "ID do modelo de e-mail que você quer renderizar",
          },
          language: {
            label: "Idioma",
            description: "Idioma usado para gerar o e-mail",
          },
          country: {
            label: "País",
            description: "País usado para gerar o e-mail",
          },
          props: {
            label: "Propriedades do modelo",
            description:
              "Propriedades usadas para preencher o modelo de e-mail",
          },
          html: {
            title: "HTML renderizado",
          },
          subject: {
            title: "Assunto do e-mail",
          },
          templateVersion: {
            title: "Versão do modelo",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Os dados da solicitação de prévia são inválidos",
          },
          network: {
            title: "Erro de rede",
            description: "Um erro de rede impediu a geração da prévia",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "Você não tem autorização para gerar prévias",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para gerar prévias",
          },
          notFound: {
            title: "Não encontrado",
            description: "Modelo de e-mail não encontrado",
          },
          server: {
            title: "Erro no servidor",
            description: "Não foi possível gerar a prévia do e-mail",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito ao gerar a prévia",
          },
        },
      },
      title: "Prévia do e-mail",
      preview: "Prévia",
      version: "Versão",
      submit: "Gerar prévia",
      submitting: "Gerando prévia...",
    },
    sendTest: {
      post: {
        title: "Enviar e-mail de teste",
        titleShort: "E-mail de teste",
        description:
          "Envie um e-mail de teste com dados personalizados para o modelo",
        container: {
          title: "Configuração do e-mail de teste",
        },
        success: {
          title: "E-mail de teste enviado",
          description: "O e-mail de teste foi enviado",
        },
        fields: {
          templateId: {
            label: "ID do modelo",
            description: "ID do modelo de e-mail que você quer enviar",
          },
          recipientEmail: {
            label: "E-mail do destinatário",
            description: "Endereço de e-mail que receberá a mensagem de teste",
          },
          language: {
            label: "Idioma",
            description: "Idioma usado para gerar o e-mail",
          },
          country: {
            label: "País",
            description: "País usado para gerar o e-mail",
          },
          props: {
            label: "Propriedades do modelo",
            description:
              "Propriedades usadas para preencher o modelo de e-mail",
          },
          success: {
            title: "Sucesso",
          },
          message: {
            title: "Mensagem sobre o resultado",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description:
              "Os dados da solicitação de envio de teste são inválidos",
          },
          network: {
            title: "Erro de rede",
            description: "Um erro de rede impediu o envio do e-mail de teste",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description:
              "Você não tem autorização para enviar e-mails de teste",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para enviar e-mails de teste",
          },
          notFound: {
            title: "Não encontrado",
            description: "Modelo de e-mail não encontrado",
          },
          server: {
            title: "Erro no servidor",
            description: "Não foi possível enviar o e-mail de teste",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito durante o envio",
          },
        },
      },
      error: {
        templateNotFound: "Modelo de e-mail {{templateId}} não encontrado",
        invalidProps: "Propriedades inválidas para o modelo: {{error}}",
        sendFailed: "Não foi possível enviar o e-mail de teste: {{error}}",
      },
      success: "E-mail de teste enviado",
      successDetail: "E-mail de teste enviado para {{email}}",
      title: "Enviar e-mail de teste",
      failed: "Não foi possível enviar o e-mail de teste",
      submit: "Enviar e-mail de teste",
      submitting: "Enviando...",
    },
  },
  messaging: {
    category: "Mensagens",
    tag: "Mensagens",
    enums: {
      channel: {
        email: "E-mail",
        sms: "SMS",
        whatsapp: "WhatsApp",
        telegram: "Telegram",
      },
      channelFilter: {
        any: "Todos os canais",
      },
      provider: {
        twilio: "Twilio",
        awsSns: "AWS SNS",
        messagebird: "MessageBird",
        http: "HTTP",
        whatsappBusiness: "WhatsApp Business",
        telegramBot: "Bot do Telegram",
      },
      accountStatus: {
        active: "Ativo",
        inactive: "Inativo",
        error: "Erro",
        testing: "Em teste",
      },
    },
    send: {
      errors: {
        accountNotFound: "Conta de mensagens {{accountId}} não encontrada",
        sendFailed: "Não foi possível enviar a mensagem",
        unexpected: "Erro inesperado ao enviar a mensagem: {{error}}",
      },
    },
  },
  providers: {
    errors: {
      smtpSendFailed: "Falha no envio via SMTP",
      smtpAccountNotFound: "Conta IMAP não encontrada",
      smtpListInboxFailed: "Não foi possível listar a caixa de entrada",
      smtpListFoldersFailed: "Não foi possível listar as pastas",
      smtpMoveMessageFailed: "Não foi possível mover a mensagem",
      smtpMarkReadFailed: "Não foi possível marcar a mensagem",
      resendKeyNotConfigured: "Falta configurar a chave de API do Resend",
      resendSendFailed: "Falha no envio pelo Resend",
      resendProviderError: "Erro no provedor Resend",
      resendNoInbox: "O Resend não oferece caixa de entrada",
      resendNoFolders: "O Resend não oferece suporte a pastas",
      smsSendFailed: "Falha no envio por SMS",
      whatsappSendFailed: "Falha no envio pelo WhatsApp",
      telegramSendFailed: "Falha no envio pelo Telegram",
      accountNotFound: "Conta de mensagens não encontrada",
      notSupported: "O provedor não oferece suporte a esta operação",
    },
  },
};
