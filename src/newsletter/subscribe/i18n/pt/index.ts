import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Newsletter",
  enum: {
    preferences: {
      marketing: "Marketing",
      productNews: "Novidades do produto",
      companyUpdates: "Notícias da empresa",
      industryInsights: "Análises do setor",
      events: "Eventos",
    },
    creditBonus: {
      active: "Bônus ativo",
      pendingConfirmation: "Confirme seu e-mail para receber o bônus",
      claimedElsewhere: "Outra conta já resgatou o bônus",
      accountRequired: "É preciso ter uma conta gratuita",
    },
  },
  tags: {
    newsletter: "Newsletter",
    subscription: "Assinatura",
  },
  email: {
    label: "E-mail",
    description: "Seu endereço de e-mail para assinar a newsletter",
    placeholder: "user@example.com",
    helpText: "Usaremos este endereço para enviar a newsletter",
  },
  name: {
    label: "Nome",
    description: "Seu nome (opcional)",
    placeholder: "John Doe",
    helpText: "Seu nome ajuda a personalizar os e-mails que você recebe",
  },
  preferences: {
    label: "Preferências da newsletter",
    description: "Escolha que tipos de e-mail você quer receber",
    placeholder: "Selecione suas preferências",
    helpText: "Você pode mudar suas preferências quando quiser",
  },
  leadId: {
    label: "ID do lead",
    description: "Identificador opcional do lead",
    placeholder: "123e4567-e89b-12d3-a456-426614174000",
    helpText: "Apenas para uso interno",
  },
  response: {
    success: "Assinatura da newsletter confirmada",
    message: "Mensagem de confirmação",
    leadId: "Identificador do lead",
    subscriptionId: "ID da assinatura",
    userId: "ID do usuário",
    creditBonus: "Bônus de créditos grátis",
    bonusCredits: "Créditos extras por mês",
    alreadySubscribed: "Este e-mail já recebe a nossa newsletter",
  },
  errors: {
    email_generation_failed: "Não foi possível gerar o e-mail",
    badRequest: {
      title: "Solicitação inválida",
      description: "A solicitação contém parâmetros inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Não foi possível processar sua assinatura",
      detail: "Falha na assinatura: {{error}}",
    },
  },
  post: {
    title: "Assinatura da newsletter",
    titleShort: "Assinar",
    description: "Assine para receber novidades e avisos",
    form: {
      title: "Assinatura da newsletter",
      description: "Defina o que você quer receber na newsletter",
    },
    response: {
      title: "Resposta da assinatura",
      description: "Dados de confirmação da assinatura da newsletter",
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
      internal: {
        title: "Erro interno",
        description: "Não foi possível processar sua assinatura",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      conflict: {
        title: "E-mail já cadastrado",
        description: "Este e-mail já recebe a nossa newsletter",
      },
      badRequest: {
        title: "Solicitação inválida",
        description: "A solicitação contém parâmetros inválidos",
      },
    },
    success: {
      title: "Assinatura confirmada",
      description: "Você já está na lista da nossa newsletter",
    },
  },
  repository: {
    starting: "Iniciando a assinatura da newsletter",
    linking_to_lead: "Vinculando a assinatura da newsletter ao lead",
    lead_found: "Lead localizado para a assinatura da newsletter",
    lead_updated: "Lead atualizado com os dados da assinatura da newsletter",
    lead_update_failed: "Falha ao atualizar o lead com os dados da newsletter",
    lead_not_found: "Lead não encontrado ou sem condições para atualização",
    lead_linking_error: "Erro ao vincular a assinatura da newsletter ao lead",
    missing_lead_id: "Tentativa de assinar a newsletter sem leadId",
    already_subscribed: "Usuário já assina a newsletter",
    reactivating: "Reativando a assinatura da newsletter",
    creating_new: "Criando uma assinatura da newsletter",
    created_successfully: "Assinatura da newsletter criada",
    subscription_failed: "Falha na assinatura da newsletter",
  },
  sms: {
    no_phone_number: "Sem número de telefone para enviar o SMS de boas-vindas",
    sending_welcome: "Enviando SMS de boas-vindas a quem assinou a newsletter",
    welcome_error: "Erro ao enviar o SMS de boas-vindas da newsletter",
    no_admin_phone:
      "Sem telefone de administrador configurado. O aviso por SMS será ignorado",
    sending_admin_notification:
      "Enviando ao administrador o SMS de nova assinatura da newsletter",
    admin_notification_error: "Erro ao enviar o aviso por SMS ao administrador",
    welcome: {
      message:
        "Oi, {{name}}! Você está na nossa lista. Fique de olho nas novidades!",
    },
    admin_notification: {
      message:
        "Nova assinatura da newsletter: {{displayName}} ({{email}}) entrou na lista",
    },
  },
  route: {
    sms_failed_continuing: "Falha nos avisos por SMS. O processamento continua",
  },
  emailTemplates: {
    welcome: {
      name: "E-mail de boas-vindas da newsletter",
      description:
        "E-mail de boas-vindas para quem acaba de assinar a newsletter",
      category: "newsletter",
      preview: {
        email: {
          label: "E-mail",
          description: "E-mail de quem assinou",
        },
        name: {
          label: "Nome de quem assinou",
          description: "Nome de quem assinou (opcional)",
        },
        leadId: {
          label: "ID do lead",
          description: "ID para acompanhar o lead nos relatórios",
        },
        userId: {
          label: "ID do usuário",
          description: "ID da conta do usuário (opcional)",
        },
      },
    },
  },
  emailTemplate: {
    welcome: {
      title: "IA sem censura, zero sermão. Você está na lista.",
      subject: "Você entrou: novos modelos de IA sem censura primeiro",
      confirm_subject:
        "Confirme sua inscrição na newsletter e garanta {{bonusCredits}} créditos extras por mês",
      preview: "Modelos novos, comparações e novidades sobre recursos.",
      greeting_with_name: "Olá {{name}},",
      greeting: "Olá,",
      message:
        "Quais modelos de IA novos estão disponíveis? Em que eles diferem? Quais respondem também a perguntas polêmicas? A newsletter do {{appName}} conta o que muda na plataforma e o que isso significa para você.",
      what_to_expect: "O que você recebe:",
      benefit_1:
        "Novos modelos sem censura e de código aberto assim que entram no ar",
      benefit_2:
        "Testes diretos: onde as IAs mainstream bloqueiam e as nossas respondem",
      benefit_3: "Novidades sobre modelos e recursos",
      benefit_4: "Avisos sobre novos recursos do chat",
      frequency:
        "Você recebe a newsletter quando há novidades relevantes. Pode cancelar a inscrição a qualquer momento com um clique.",
      unsubscribe_text: "Não quer mais receber estes e-mails?",
      unsubscribe_link: "Cancelar inscrição",
      confirm_title:
        "Sua vantagem: {{bonusCredits}} créditos grátis a mais todo mês",
      confirm_text:
        "Com uma conta grátis e a newsletter ativa, você recebe {{bonusCredits}} créditos grátis extras todo mês, {{totalCredits}} no total. Confirme agora sua inscrição na newsletter.",
      confirm_button: "Confirmar newsletter e garantir créditos extras",
      confirm_ignore:
        "Não se inscreveu na nossa newsletter? Pode ignorar este e-mail.",
    },
    admin_notification: {
      trends: "Comparar inscrições e cancelamentos recentes",
      confirmation: "Status da confirmação",
      pending: "Aguardando confirmação",
      title: "Nova assinatura da newsletter",
      subject: "Nova assinatura da newsletter",
      preview: "Uma pessoa acaba de assinar a newsletter",
      message: "Uma pessoa acaba de assinar a newsletter.",
      subscriber_details: "Dados de quem assinou",
      email: "E-mail",
      name: "Nome",
      preferences: "Preferências",
      view_in_admin: "Ver no painel de administração",
    },
  },
};
