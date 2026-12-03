import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "E-mails",
  tags: {
    emails: "E-mails",
  },
  title: "Detalhes do e-mail",
  titleShort: "Detalhes do e-mail",
  description: "Consulte um e-mail pelo ID",
  container: {
    title: "Detalhes do e-mail",
    description: "Veja os dados de um e-mail específico",
  },
  fields: {
    id: {
      label: "ID do e-mail",
      description: "Identificador único do e-mail que você quer consultar",
    },
  },
  response: {
    email: {
      title: "Detalhes do e-mail",
      description: "Dados completos do e-mail solicitado",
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
      sentAt: "Data de envio",
      deliveredAt: "Data de entrega",
      openedAt: "Data de abertura",
      clickedAt: "Data do clique",
      retryCount: "Número de novas tentativas",
      error: "Mensagem de erro",
      userId: "ID do usuário",
      leadId: "ID do lead",
      createdAt: "Data de criação",
      updatedAt: "Data da última atualização",
    },
  },
  get: {
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID de e-mail informado é inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para ver os detalhes do e-mail",
      },
      not_found: {
        title: "E-mail não encontrado",
        description: "Nenhum e-mail encontrado com o ID informado",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver este e-mail",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno ao consultar o e-mail",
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
      title: "Não autorizado",
      description: "Entre para ver os detalhes do e-mail",
    },
    notFound: {
      title: "E-mail não encontrado",
      description: "Nenhum e-mail encontrado com o ID informado",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para ver este e-mail",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno ao consultar o e-mail",
    },
    conflict: {
      title: "Erro de conflito",
      description: "Ocorreu um conflito ao processar a solicitação de e-mail",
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
    title: "E-mail carregado",
    description: "Os detalhes do e-mail foram carregados",
  },
  widget: {
    parties: "Remetente e destinatário",
    to: "Para",
    from: "De",
    timestamps: "Datas e horários",
    sentAt: "Data de envio",
    deliveredAt: "Data de entrega",
    openedAt: "Data de abertura",
    clickedAt: "Data do clique",
    technical: "Detalhes técnicos",
    template: "Modelo",
    provider: "Provedor",
    externalId: "ID externo",
    retryCount: "Número de novas tentativas",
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
      clicked: "Clicado",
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
};
