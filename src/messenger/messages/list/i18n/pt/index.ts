import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "E-mails",
  tags: {
    emails: "E-mails",
  },
  title: "Lista de e-mails",
  titleShort: "Histórico de e-mails",
  description: "Consulta e-mails em uma lista com filtros e paginação",
  container: {
    title: "Lista de e-mails",
    description: "Defina os filtros da lista de e-mails e veja os resultados",
  },
  filters: {
    title: "Filtros",
    description: "Busque e filtre e-mails",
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
      description: "Número da página a consultar",
      placeholder: "Informe o número da página",
    },
    limit: {
      label: "Limite",
      description: "Número de itens por página",
      placeholder: "Informe o limite",
    },
    search: {
      label: "Buscar",
      description: "Busca e-mails por assunto, destinatário ou remetente",
      placeholder: "Buscar e-mails…",
    },
    status: {
      label: "Status",
      description: "Filtra pelo status do e-mail",
      placeholder: "Selecione o status",
    },
    channel: {
      label: "Canal",
      description: "Filtra pelo canal da mensagem",
    },
    type: {
      label: "Tipo",
      description: "Filtra pelo tipo de e-mail",
      placeholder: "Selecione o tipo",
    },
    sortBy: {
      label: "Ordenar por",
      description: "Campo usado para ordenar a lista",
      placeholder: "Selecione o campo de ordenação",
    },
    sortOrder: {
      label: "Ordem",
      description: "Ordem crescente ou decrescente",
      placeholder: "Selecione a ordem",
    },
    dateFrom: {
      label: "Data inicial",
      description: "Filtra e-mails a partir desta data",
      placeholder: "Selecione a data inicial",
    },
    dateTo: {
      label: "Data final",
      description: "Filtra e-mails até esta data",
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
        description: "Dados do e-mail",
        id: "ID",
        subject: "Assunto",
        recipientEmail: "E-mail do destinatário",
        recipientName: "Nome do destinatário",
        senderEmail: "E-mail do remetente",
        senderName: "Nome do remetente",
        type: "Tipo",
        status: "Status",
        channel: "Canal",
        templateName: "Nome do modelo",
        emailProvider: "Provedor de e-mail",
        externalId: "ID externo",
        sentAt: "Data e hora do envio",
        deliveredAt: "Data e hora da entrega",
        openedAt: "Data e hora da abertura",
        clickedAt: "Data e hora do clique",
        retryCount: "Número de novas tentativas",
        error: "Erro",
        userId: "ID do usuário",
        leadId: "ID do lead",
        createdAt: "Data e hora de criação",
        updatedAt: "Última atualização",
        emailCore: {
          title: "Informações principais",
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
      description: "Dados da paginação",
      page: "Página atual",
      limit: "Itens por página",
      total: "Total de itens",
      totalPages: "Total de páginas",
    },
    filters: {
      title: "Filtros aplicados",
      description: "Filtros em uso",
      status: "Filtro por status",
      type: "Filtro por tipo",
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
      title: "Não autorizado",
      description: "Entre na sua conta para acessar este recurso",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não tem permissão para acessar este recurso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não encontramos o recurso solicitado",
    },
    server: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
      detail_list: "Não foi possível carregar as mensagens: {{error}}",
      detail_get: "Não foi possível carregar a mensagem: {{error}}",
      detail_create: "Não foi possível salvar a mensagem: {{error}}",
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
      description: "A solicitação conflita com o estado atual",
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
    clicked: "Com clique",
    stats: "Estatísticas",
    graphs: "Gráficos",
    refresh: "Atualizar",
    searchPlaceholder: "Buscar e-mails…",
    clearSearch: "Limpar",
    emptyState: "Nenhum e-mail encontrado",
    emptyFiltered: "Nenhum e-mail corresponde aos seus filtros",
    page: "Página",
    previousPage: "Página anterior",
    nextPage: "Próxima página",
    tabs: {
      all: "Todos",
      sent: "Enviados",
      delivered: "Entregues",
      opened: "Abertos",
      failed: "Com falha",
      bounced: "Devolvidos",
    },
  },
  enums: {
    status: {
      pending: "Pendente",
      sent: "Enviado",
      delivered: "Entregue",
      opened: "Aberto",
      clicked: "Com clique",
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
};
