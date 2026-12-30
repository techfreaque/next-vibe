import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    messaging: "Mensagens",
  },
  title: "Contas de mensagens",
  titleShort: "Contas",
  description: "Liste as contas de mensagens de todos os canais",

  fields: {
    channel: {
      label: "Canal",
      description: "Filtre por canal",
    },
    provider: {
      label: "Provedor",
      description: "Filtre por provedor",
    },
    status: {
      label: "Status",
      description: "Filtre pela situação da conta",
    },
    search: {
      label: "Buscar",
      description: "Busque por nome ou descrição",
      placeholder: "Buscar contas...",
    },
    page: {
      label: "Página",
      description: "Número da página",
    },
    limit: {
      label: "Limite",
      description: "Número de contas por página",
    },
    sortBy: {
      label: "Ordenar por",
      description: "Campo usado para ordenar as contas",
    },
    sortOrder: {
      label: "Ordem",
      description: "Ordem crescente ou decrescente",
    },
  },

  response: {
    account: {
      title: "Conta",
      description: "Detalhes da conta de mensagens",
      id: "ID",
      name: "Nome",
      channel: "Canal",
      provider: "Provedor",
      status: "Status",
      healthStatus: "Estado operacional",
      priority: "Prioridade",
      messagesSentTotal: "Mensagens enviadas",
      lastUsedAt: "Último uso",
      createdAt: "Criação",
      isDefault: "Padrão",
      smtpFromEmail: "E-mail do remetente",
      fromId: "ID do remetente",
    },
    pagination: {
      title: "Paginação",
      description: "Dados de paginação",
      page: "Página",
      limit: "Por página",
      total: "Total",
      totalPages: "Total de páginas",
    },
  },

  widget: {
    pickerTitle: "Escolher uma caixa de correio",
    pickerSearch: "Buscar caixa por nome ou endereço",
    pickerEmpty: "Nenhuma caixa encontrada",
    create: "Adicionar conta",
    graphs: "Grafos",
    refresh: "Atualizar",
    emptyState: "Nenhuma conta de mensagens configurada",
    searchPlaceholder: "Buscar contas...",
    deleteConfirm: "Excluir esta conta?",
    deleteConfirmYes: "Excluir",
    deleteConfirmNo: "Cancelar",
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros de filtro inválidos",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Acesso de administrador necessário",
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
    server: {
      title: "Erro no servidor",
      description: "Não foi possível consultar as contas",
      detail: "Não foi possível carregar as contas: {{error}}",
    },
    networkError: {
      title: "Erro de rede",
      description: "Falha na comunicação pela rede",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
  },

  success: {
    title: "Contas carregadas",
    description: "As contas de mensagens foram carregadas",
  },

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
      smtp: "SMTP",
      resend: "Resend",
      ses: "Amazon SES",
      mailgun: "Mailgun",
      sendgrid: "SendGrid",
      mailjet: "Mailjet",
      postmark: "Postmark",
      twilio: "Twilio",
      awsSns: "AWS SNS",
      messagebird: "MessageBird",
      http: "HTTP",
      whatsappBusiness: "WhatsApp Business",
      telegramBot: "Bot do Telegram",
    },
    providerFilter: {
      any: "Todos os provedores",
    },
    status: {
      active: "Ativa",
      inactive: "Inativa",
      error: "Erro",
      testing: "Em teste",
    },
    statusFilter: {
      any: "Todos os status",
    },
    healthStatus: {
      healthy: "Normal",
      degraded: "Com instabilidade",
      unhealthy: "Com falha",
      unknown: "Desconhecido",
    },
    healthStatusFilter: {
      any: "Todos",
    },
    sortField: {
      name: "Nome",
      channel: "Canal",
      provider: "Provedor",
      status: "Status",
      priority: "Prioridade",
      messagesSentTotal: "Mensagens enviadas",
      lastUsedAt: "Último uso",
      createdAt: "Criação",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
  },
};
