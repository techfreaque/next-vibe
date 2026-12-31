import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Cliente SMTP",
  category: "Serviços de e-mail",
  components: {
    email: {
      tagline: "Plataforma de IA com liberdade de expressão",
      footer: {
        needHelp: "Precisa de ajuda?",
        helpText: "Precisa de ajuda? Escreva para",
        unsubscribeText: "Quer parar de receber estes e-mails?",
        unsubscribeLink: "Cancelar assinatura",
        copyright:
          "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
        visitWebsite: "Visitar o site",
        allRightsReserved:
          "© {{currentYear}} {{appName}}. Todos os direitos reservados.",
        feedbackHook: "Sua opinião nos ajuda a melhorar o {{appName}}.",
        feedbackBody:
          "Encontrou um erro, sentiu falta de um recurso ou tem uma sugestão? Um feedback útil pode render até {{credits}} créditos.",
        feedbackLink: "Responder com uma sugestão →",
        footerSeparator: " · ",
        legalOperator: "{{owner}} opera {{companyName}} em {{address}}.",
        legalContact: "Contato",
        legalNotice: "Aviso legal",
      },
    },
    post: {
      title: "Componentes",
      description: "Endpoint de componentes",
      form: {
        title: "Configuração de componentes",
        description: "Defina os parâmetros dos componentes",
      },
      response: {
        title: "Resposta",
        description: "Dados da resposta dos componentes",
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "É preciso entrar na conta",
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
          description: "Houve um conflito de dados",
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
        sending_failed:
          "Não foi possível enviar o e-mail para {{recipient}}: {{error}}",
        invalid_locale:
          "Não foi possível enviar para {{recipient}}: '{{locale}}' não é um código de idioma e região válido",
      },
    },
  },
  emailHandling: {
    email: {
      errors: {
        rendering_failed:
          "Não foi possível renderizar o modelo de e-mail: {{error}}",
        send_failed: "Não foi possível enviar o e-mail: {{error}}",
        email_failed_subject: "Falha no e-mail",
        unknown_recipient: "Destinatário desconhecido",
        unknown_sender: "Sistema",
        email_render_exception: "Exceção ao renderizar o e-mail",
        batch_send_failed: "Falha ao enviar o lote de e-mails",
        batch_send_failed_item: "Falha no envio em lote: {{error}}",
        batch_send_failed_all: "Falha ao enviar o lote de e-mails: {{errors}}",
      },
    },
  },
  sending: {
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso entrar na conta para enviar por SMTP",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro no servidor SMTP",
        detail: "Falha no envio por SMTP: {{error}}",
        detail_account:
          "Falha de SMTP em {{accountName}} ({{accountId}}): {{error}}",
        detail_attempt:
          "A conta SMTP {{accountId}} falhou na tentativa {{attempt}}: {{error}}",
        detail_exhausted:
          "A conta SMTP {{accountId}} esgotou as tentativas de envio",
      },
      rejected: {
        title: "O servidor rejeitou o e-mail para {{recipient}}: {{reason}}",
        defaultReason: "O servidor rejeitou o e-mail",
      },
      no_recipients: {
        title: "Nenhum destinatário aceito para {{recipient}}",
        defaultReason: "Nenhum destinatário aceito",
      },
      newsletterOff:
        "A newsletter está desativada, então o link de cancelamento deste e-mail não funcionaria",
      inProgress: "Este e-mail está sendo enviado agora",
      paced: {
        title:
          "Os envios para {{group}} são espaçados, o próximo horário abre em {{seconds}} s",
      },
      app_hold: {
        title:
          "Este e-mail não foi enviado. Saíram e-mails demais na última hora, e as últimas vagas ficam para os códigos de acesso. Envie de novo em alguns minutos.",
      },
      bulk_hold: {
        title:
          "Saíram e-mails demais na última hora. Newsletters e campanhas esperam e serão enviadas mais tarde.",
      },
      capacity: {
        title: "Falha ao verificar a capacidade: {{error}}",
      },
      no_account: {
        title: "Nenhuma conta SMTP disponível",
        detail_criteria:
          "Nenhuma conta SMTP para {{campaignType}} / {{journeyVariant}} / {{campaignStage}} / {{country}} / {{language}}",
        detail_campaign:
          "Nenhuma conta SMTP para o tipo de campanha {{campaignType}}",
        detail_account: "Conta SMTP {{accountId}} não encontrada",
      },
    },
  },
  emailMetadata: {
    errors: {
      server: {
        title: "Erro no servidor ao processar metadados de e-mail",
        description: "Não foi possível salvar os metadados do e-mail",
        detail_store:
          "Não foi possível salvar os metadados de {{recipient}}: {{error}}",
        detail_engagement:
          "Não foi possível atualizar o engajamento da mensagem {{emailId}}: {{error}}",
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
      healthy: "Normal",
      degraded: "Degradado",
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
      updatedAt: "Última atualização",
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
      createdAt: "Data de criação",
      updatedAt: "Última atualização",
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
      weighted: "Ponderado",
      priority: "Prioridade",
      leastUsed: "Menos usado",
    },
    testResult: {
      success: "Sucesso",
      authFailed: "Falha de autenticação",
      connectionFailed: "Falha de conexão",
      timeout: "Tempo limite excedido",
      unknownError: "Erro desconhecido",
    },
  },
};
