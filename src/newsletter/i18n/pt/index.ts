import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  status: {
    title: "Status da newsletter",
    description:
      "Verifique o status de inscrição na newsletter para um endereço de e-mail",
    category: "Newsletter",
    tags: {
      status: "Status",
    },
    form: {
      title: "Consultar status da newsletter",
      description:
        "Informe um endereço de e-mail para consultar o status de inscrição na newsletter",
    },
    email: {
      label: "E-mail",
      description: "Endereço de e-mail para verificar o status de inscrição",
      placeholder: "voce@exemplo.com",
      helpText: "Digite o endereço de e-mail que você deseja consultar",
    },
    response: {
      subscribed: "Status da inscrição",
      status: "Status atual",
    },
    errors: {
      validation: {
        title: "E-mail inválido",
        description: "Informe um endereço de e-mail válido",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro ao consultar o status da inscrição",
      },
      unauthorized: {
        title: "Não autorizado",
        description:
          "Você não tem autorização para consultar o status desta inscrição",
      },
      notFound: {
        title: "Não encontrado",
        description:
          "Nenhuma informação de inscrição encontrada para este e-mail",
      },
    },
    success: {
      title: "Status obtido",
      description: "Status da inscrição na newsletter consultado com sucesso",
    },
  },
  subscribe: {
    category: "Newsletter",
    tags: {
      newsletter: "Newsletter",
      subscription: "Inscrição",
    },
    email: {
      label: "E-mail",
      description: "Seu endereço de e-mail para inscrição na newsletter",
      placeholder: "voce@exemplo.com",
      helpText: "Usaremos este endereço para enviar novidades da newsletter",
    },
    name: {
      label: "Nome",
      description: "Seu nome (opcional)",
      placeholder: "João Silva",
      helpText: "Ajude a personalizar as mensagens da sua newsletter",
    },
    preferences: {
      label: "Preferências da newsletter",
      description: "Escolha os temas de newsletter que você quer receber",
      placeholder: "Selecione suas preferências",
      helpText: "Você pode alterar essas preferências quando quiser",
    },
    leadId: {
      label: "ID do lead",
      description: "Identificador opcional do lead",
      placeholder: "123e4567-e89b-12d3-a456-426614174000",
      helpText: "Uso interno apenas",
    },
    response: {
      success: "Inscrição na newsletter confirmada com sucesso",
      message: "Mensagem de confirmação",
      leadId: "Identificador do lead",
      subscriptionId: "ID da inscrição",
      userId: "ID do usuário",
      alreadySubscribed:
        "Este endereço de e-mail já está inscrito na nossa newsletter",
    },
    errors: {
      email_generation_failed: "Falha ao gerar o e-mail",
      badRequest: {
        title: "Solicitação inválida",
        description: "Os parâmetros enviados são inválidos",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro ao processar sua inscrição",
      },
    },
    post: {
      title: "Inscrição na newsletter",
      description: "Inscreva-se para receber novidades e avisos da newsletter",
      form: {
        title: "Inscrição na newsletter",
        description: "Configure suas preferências da newsletter",
      },
      response: {
        title: "Resposta da inscrição",
        description: "Dados de confirmação da inscrição na newsletter",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de solicitação inválidos",
        },
        internal: {
          title: "Erro interno",
          description: "Ocorreu um erro ao processar sua inscrição",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso proibido",
        },
        conflict: {
          title: "Já inscrito",
          description:
            "Este endereço de e-mail já está inscrito na nossa newsletter",
        },
        badRequest: {
          title: "Solicitação inválida",
          description: "Os parâmetros enviados são inválidos",
        },
      },
      success: {
        title: "Inscrição confirmada",
        description: "Você se inscreveu na nossa newsletter com sucesso",
      },
    },
    repository: {
      starting: "Iniciando inscrição na newsletter",
      linking_to_lead: "Vinculando inscrição da newsletter ao lead",
      lead_found: "Lead encontrado para a inscrição na newsletter",
      lead_updated: "Lead atualizado com os dados da newsletter",
      lead_update_failed: "Falha ao atualizar lead com os dados da newsletter",
      lead_not_found: "Lead não encontrado ou inelegível para atualização",
      lead_linking_error: "Erro ao vincular lead a partir da newsletter",
      missing_lead_id: "Tentativa de inscrição na newsletter sem leadId",
      already_subscribed: "Usuário já inscrito na newsletter",
      reactivating: "Reativando inscrição na newsletter",
      creating_new: "Criando nova inscrição na newsletter",
      created_successfully: "Inscrição na newsletter criada com sucesso",
      subscription_failed: "Falha na inscrição da newsletter",
    },
    sms: {
      no_phone_number:
        "Nenhum telefone disponível para enviar o SMS de boas-vindas da newsletter",
      sending_welcome:
        "Enviando SMS de boas-vindas ao novo inscrito da newsletter",
      welcome_error: "Erro ao enviar SMS de boas-vindas da newsletter",
      no_admin_phone:
        "Nenhum telefone de administrador configurado; ignorando notificação por SMS",
      sending_admin_notification:
        "Enviando SMS de notificação ao administrador sobre inscrição na newsletter",
      admin_notification_error:
        "Erro ao enviar SMS de notificação ao administrador",
      welcome: {
        message:
          "Oi, {{name}}! Boas-vindas à nossa newsletter. Fique de olho nas novidades!",
      },
      admin_notification: {
        message:
          "Nova inscrição na newsletter: {{displayName}} ({{email}}) se inscreveu",
      },
    },
    route: {
      sms_failed_continuing:
        "As notificações por SMS falharam, mas o processo continua",
    },
    emailTemplates: {
      welcome: {
        name: "E-mail de boas-vindas da newsletter",
        description:
          "E-mail de boas-vindas enviado aos novos inscritos da newsletter",
        category: "newsletter",
        preview: {
          email: {
            label: "E-mail",
            description: "Endereço de e-mail do inscrito",
          },
          name: {
            label: "Nome do inscrito",
            description: "Nome do inscrito (opcional)",
          },
          leadId: {
            label: "ID do lead",
            description: "Identificador de rastreamento do lead para métricas",
          },
          userId: {
            label: "ID do usuário",
            description: "Identificador da conta do usuário (opcional)",
          },
        },
      },
    },
    emailTemplate: {
      welcome: {
        title: "Boas-vindas à newsletter do {{appName}}!",
        subject: "Boas-vindas ao {{appName}}: novidades sobre IA sem censura",
        preview:
          "Inscrição confirmada! Receba novidades sobre IA sem censura, novos modelos e dicas exclusivas.",
        greeting_with_name: "Oi, {{name}}!",
        greeting: "Olá!",
        message:
          "Boas-vindas à newsletter do {{appName}}! Agora você faz parte da nossa comunidade de pessoas que preferem conversas diretas e sem censura com IA.",
        what_to_expect: "Veja o que você vai receber:",
        benefit_1: "Lançamentos e atualizações de novos modelos de IA",
        benefit_2: "Dicas práticas para tirar o máximo da IA sem censura",
        benefit_3: "Ofertas exclusivas e acesso antecipado a novos recursos",
        benefit_4: "Destaques e casos reais da comunidade",
        frequency:
          "Enviamos atualizações a cada poucas semanas. Zero spam, só conteúdo que vale a leitura.",
        unsubscribe_text: "Não quer mais receber estes e-mails?",
        unsubscribe_link: "Cancelar inscrição",
      },
      admin_notification: {
        title: "Nova inscrição na newsletter",
        subject: "Nova inscrição na newsletter",
        preview: "Um novo usuário se inscreveu na newsletter",
        message: "Um novo usuário se inscreveu na newsletter.",
        subscriber_details: "Detalhes do inscrito",
        email: "E-mail",
        name: "Nome",
        preferences: "Preferências",
        view_in_admin: "Ver no painel admin",
      },
    },
  },
  unsubscribe: {
    category: "Newsletter",
    tags: {
      newsletter: "Newsletter",
    },
    email: {
      label: "E-mail",
      description: "Endereço de e-mail para cancelar a inscrição na newsletter",
      placeholder: "voce@exemplo.com",
      unsubscribe: {
        title: "Cancelar inscrição na newsletter",
        preview: "Você cancelou sua inscrição na nossa newsletter com sucesso",
        greeting: "Olá",
        confirmation:
          "Cancelamos a inscrição de {{email}} na nossa newsletter com sucesso",
        resubscribe_info:
          "Se mudar de ideia, você pode voltar a se inscrever quando quiser no nosso site",
        resubscribe_button: "Inscrever-se novamente",
        support_message:
          "Se tiver qualquer dúvida, fale com nossa equipe de suporte",
        subject: "Confirmação de cancelamento da newsletter",
        admin_unsubscribe_notification: {
          title: "Notificação de cancelamento na newsletter",
          preview: "Um usuário cancelou a inscrição na newsletter",
          message: "Um usuário cancelou a inscrição na newsletter",
          email: "E-mail",
          date: "Data",
          view_dashboard: "Ver painel",
          subject: "Cancelamento de newsletter: notificação do admin",
        },
      },
    },
    response: {
      success: "Inscrição na newsletter cancelada com sucesso",
      message: "Mensagem de confirmação",
    },
    errors: {
      email_generation_failed: "Falha ao gerar o e-mail",
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro ao processar seu pedido de cancelamento",
      },
    },
    post: {
      title: "Cancelar inscrição na newsletter",
      description: "Deixe de receber atualizações da newsletter",
      form: {
        title: "Cancelar inscrição na newsletter",
        description:
          "Informe seu e-mail para cancelar a inscrição na nossa newsletter",
      },
      response: {
        title: "Resposta do cancelamento",
        description: "Confirmação do cancelamento da newsletter",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Endereço de e-mail inválido",
        },
        internal: {
          title: "Erro interno",
          description:
            "Ocorreu um erro ao processar seu pedido de cancelamento",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso proibido",
        },
      },
      success: {
        title: "Inscrição cancelada",
        description: "Sua inscrição na nossa newsletter foi cancelada",
      },
    },
    sync: {
      failed: "Falha ao sincronizar cancelamentos da newsletter",
      error: "Erro na sincronização de cancelamentos da newsletter",
      tag: "Sincronização de newsletter",
      post: {
        title: "Sincronizar cancelamentos da newsletter",
        titleShort: "Sincronizar cancelamentos",
        description:
          "Sincroniza o status dos leads a partir dos cancelamentos da newsletter",
        container: {
          title: "Configuração da sincronização de cancelamentos",
          description: "Defina os parâmetros da sincronização de cancelamentos",
        },
        fields: {
          batchSize: {
            label: "Tamanho do lote",
            description: "Quantidade de registros processados por lote",
          },
          dryRun: {
            label: "Simulação",
            description: "Executar sem aplicar alterações",
          },
        },
        response: {
          leadsProcessed: "Leads processados",
          leadsUpdated: "Leads atualizados",
          executionTimeMs: "Tempo de execução (ms)",
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação obrigatória",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso proibido",
          },
          server: {
            title: "Erro do servidor",
            description: "Ocorreu um erro ao sincronizar os cancelamentos",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de solicitação inválidos",
          },
        },
        success: {
          title: "Sincronização concluída",
          description:
            "Sincronização de cancelamentos da newsletter concluída com sucesso",
        },
      },
    },
    emailTemplates: {
      unsubscribe: {
        name: "E-mail de cancelamento da newsletter",
        description:
          "E-mail de confirmação enviado a quem cancela a inscrição na newsletter",
        category: "newsletter",
        preview: {
          email: {
            label: "E-mail",
            description:
              "Endereço de e-mail cujo cancelamento está sendo feito",
          },
        },
      },
    },
    sms: {
      confirmation: {
        message:
          "Você cancelou sua inscrição na newsletter do {{appName}}. Se foi por engano, acesse nosso site para se inscrever novamente.",
      },
      admin_notification: {
        message: "Cancelamento de newsletter: {{email}} cancelou a inscrição.",
      },
      errors: {
        confirmation_failed: {
          title: "Falha no SMS de confirmação",
          description:
            "Não foi possível enviar o SMS de confirmação de cancelamento",
        },
        admin_notification_failed: {
          title: "Falha no SMS de notificação do admin",
          description:
            "Não foi possível enviar o SMS de notificação ao administrador",
        },
      },
    },
  },
  email: {
    welcome: {
      title: "Boas-vindas à nossa newsletter",
      preview: "Boas-vindas à nossa newsletter! Obrigado por se inscrever",
      greeting: "Olá",
      greeting_with_name: "Olá, {{name}}",
      message:
        "Boas-vindas à newsletter do {{appName}}! Obrigado por se inscrever.",
      what_to_expect: "Veja o que esperar da nossa newsletter:",
      benefit_1: "Novidades de produto e novos recursos",
      benefit_2: "Análises e tendências do setor",
      benefit_3: "Conteúdos e dicas exclusivas",
      benefit_4: "Ofertas e promoções especiais",
      frequency: "Enviamos edições semanais com as principais novidades.",
      unsubscribe_text:
        "Você pode cancelar sua inscrição quando quiser clicando",
      unsubscribe_link: "aqui",
      subject: "Boas-vindas à nossa newsletter!",
    },
    admin_notification: {
      title: "Nova inscrição na newsletter",
      preview: "Um novo usuário se inscreveu na newsletter",
      message: "Um novo usuário se inscreveu na sua newsletter.",
      subscriber_details: "Detalhes do inscrito",
      email: "E-mail",
      name: "Nome",
      preferences: "Preferências",
      view_in_admin: "Ver no painel admin",
      subject: "Nova inscrição na newsletter: notificação do admin",
    },
    unsubscribe: {
      title: "Cancelar inscrição na newsletter",
      preview: "Você cancelou sua inscrição na nossa newsletter com sucesso",
      greeting: "Olá",
      confirmation:
        "Cancelamos a inscrição de {{email}} na nossa newsletter com sucesso",
      resubscribe_info:
        "Se mudar de ideia, você pode voltar a se inscrever quando quiser no nosso site",
      resubscribe_button: "Inscrever-se novamente",
      support_message:
        "Se tiver qualquer dúvida, fale com nossa equipe de suporte",
      subject: "Confirmação de cancelamento da newsletter",
      admin_unsubscribe_notification: {
        title: "Notificação de cancelamento na newsletter",
        preview: "Um usuário cancelou a inscrição na newsletter",
        message: "Um usuário cancelou a inscrição na newsletter",
        email: "E-mail",
        date: "Data",
        view_dashboard: "Ver painel",
        subject: "Cancelamento de newsletter: notificação do admin",
      },
    },
  },
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Novidades do produto",
      companyUpdates: "Atualizações da empresa",
      industryInsights: "Análises do setor",
      events: "Eventos",
    },
    status: {
      subscribed: "Inscrito",
      unsubscribed: "Cancelado",
      pending: "Pendente",
      bounced: "Devolvido",
      complained: "Marcado como spam",
    },
    creditBonus: {
      unavailable: "Bônus indisponível",
      active: "Bônus ativo",
      pendingConfirmation: "Confirme seu e-mail para liberar",
      claimedElsewhere: "Já resgatado por outra conta",
      accountRequired: "Requer conta gratuita",
    },
  },
  hooks: {
    errors: {
      missing_lead_id: "Inscrição na newsletter: leadId ausente",
    },
  },
  errors: {
    email_generation_failed: "Falha ao gerar o e-mail",
  },
  error: {
    general: {
      internal_server_error: "Erro interno do servidor",
    },
    default: "Ocorreu um erro",
  },
  subscription: {
    error: {
      description: "Não foi possível concluir a inscrição na newsletter",
    },
    unsubscribe: {
      error: "Não foi possível cancelar a inscrição na newsletter",
      confirmQuestion: "Tem certeza de que deseja cancelar sua inscrição?",
    },
  },
};
