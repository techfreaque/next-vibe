import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notificações",
  tags: {
    notifications: "Notificações",
    list: "Lista",
    unread: "Não lidas",
    read: "Lidas",
  },
  enums: {
    type: {
      paymentRunApproval: "Lote para aprovar",
      taskComplete: "Tarefa concluída",
      taskFailed: "Falha na tarefa",
      earning: "Ganho",
      dreamerResult: "Resultado do Dreamer",
      creditLow: "Poucos créditos",
      system: "Sistema",
      contractNotice: "Prazo de aviso prévio",
      contractEnding: "Contrato terminando",
      waitsForApproval: "Aguardando aprovação",
      paymentRunReturned: "Lote devolvido",
    },
  },
  // Copy per type. Rendered in the recipient's own locale when the
  // notification is created. {{params}} come from the event source.
  templates: {
    paymentRunApproval: {
      body: "Confira valores e contas e depois aprove ou devolva.",
      title: "O lote {{name}} espera por você",
    },
    taskComplete: {
      title: "{{name}} terminou",
      body: "Sua tarefa em segundo plano terminou. Abra para ver o resultado.",
    },
    taskFailed: {
      title: "{{name}} falhou",
      body: "Ocorreu um erro na sua tarefa em segundo plano. Abra a tarefa para ver o motivo.",
    },
    earning: {
      title: "Você ganhou {{amount}} créditos",
      body: "Comissão do pagamento da sua indicação em {{date}}. Já pode usar os créditos.",
    },
    dreamerResult: {
      title: "{{name}} tem um resultado",
      body: "Sua execução do Dreamer terminou.",
    },
    creditLow: {
      title: "Seus créditos estão acabando",
      body: "Restam {{amount}} créditos. Recarregue o saldo para evitar que a próxima execução pare.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: prazo de aviso prévio chegando",
      body: "Restam {{amount}} dias para rescindir, renegociar ou deixar renovar.",
    },
    contractEnding: {
      title: "{{name}} termina em breve",
      body: "O prazo de aviso prévio passou. O contrato termina em {{amount}} dias.",
    },
    waitsForApproval: {
      title: "{{name}} espera a sua aprovação",
      body: "Uma tarefa em segundo plano quer usar uma ferramenta. Abra a conversa e permita ou recuse.",
    },
    fallbackTaskName: "Tarefa em segundo plano",
    paymentRunReturned: {
      title: "O lote {{name}} voltou",
      body: "Altere o necessário e envie de novo. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notificações",
      titleShort: "Notificações",
      description:
        "Avisos sobre seu trabalho e sua conta. Os não lidos mais recentes aparecem primeiro.",
      emptyTitle: "Nenhuma notificação",
      emptyHint: "Novos avisos aparecerão aqui.",
      markAllRead: "Marcar todas como lidas",
      unread: "Não lidas",
      search: "Buscar notificações",
      status: "Status de leitura",
      inboxUnread: "Não lidas em toda a caixa de entrada",
      group: "Tipo de notificação",
      teamUnread: "Trabalho da equipe não lido",
      team: "Trabalho da equipe",
      technical: "Avisos técnicos",
      markAllConfirm:
        "Quer marcar como lidas todas as notificações da caixa de entrada, inclusive as que não aparecem aqui?",
      cancel: "Cancelar",
      markedAll: "Todas as notificações foram marcadas como lidas",
      response: {
        notifications: {
          id: "ID",
          type: "Tipo",
          title: "Título",
          body: "Mensagem",
          link: "Link",
          read: "Status de leitura",
          readState: "Lidas",
          createdAt: "Recebida em",
        },
        unreadCount: "Não lidas",
      },
    },
  },
  record: {
    title: "Notificação",
    description: "Leia o aviso e abra o item vinculado.",
    openResult: "Abrir item vinculado",
    openContract: "Abrir contrato",
  },
  unreadCount: {
    get: {
      title: "Total de notificações não lidas",
      titleShort: "Total de não lidas",
      description: "Veja quantas notificações você ainda não abriu.",
      response: {
        unreadCount: "Notificações não lidas",
      },
    },
  },
  read: {
    post: {
      title: "Marcar notificações como lidas",
      titleShort: "Marcar como lida",
      description:
        "Marque uma ou todas as notificações como lidas. Envie um ID ou all=true.",
      id: {
        label: "ID da notificação",
        description: "Notificação a marcar como lida",
      },
      all: {
        label: "Marcar todas como lidas",
        description: "Marque toda a lista de não lidas como lida",
      },
      response: {
        updatedCount: "Marcadas como lidas",
      },
      submit: {
        label: "Marcar como lida",
        loading: "Atualizando...",
      },
    },
  },
  bell: {
    label: "Notificações",
    empty: "Você está em dia com as notificações.",
    markAllRead: "Marcar todas como lidas",
    viewAll: "Ver todas",
    loading: "Carregando...",
    unreadBadge: "{{count}} notificações não lidas",
  },
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Envie um ID de notificação ou all=true",
    },
    network: {
      title: "Erro de rede",
      description: "Erro na conexão de rede",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Entre para ver suas notificações",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    notFound: {
      title: "Não encontrado",
      description: "Notificação não encontrada",
    },
    serverError: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
      detail: "Tivemos um problema aqui: {{error}}",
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
      description: "Conflito no estado da notificação",
    },
    idOrAllRequired: "Envie um ID de notificação ou all=true.",
  },
  success: {
    title: "Sucesso",
    description: "Operação concluída",
  },
};
