import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    moderation: "Moderação",
  },
  get: {
    loading: "Carregando chats denunciados",
    retry: "Tentar novamente",
    untitled: "Chat sem título",
    publicFeed: "Feed público",
    sharedChat: "Chat compartilhado",
    cancel: "Cancelar",
    confirm: {
      remove:
        "“{{title}}” some para todos. Você pode restaurar depois com “Arquivar”.",
      banAuthor:
        "“{{title}}” some para todos. A conta do autor é banida e desconectada de todos os dispositivos.",
    },
    reportedMessage: "Abrir mensagem denunciada",
    title: "Conteúdo denunciado",
    titleShort: "Fila de moderação",
    description:
      "Veja publicações do feed público e conversas compartilhadas que receberam denúncias ou foram ocultadas. Os casos mais urgentes aparecem primeiro.",
    fields: {
      minReports: {
        label: "Mínimo de denúncias",
        description:
          "Número mínimo de denúncias abertas para incluir na fila (padrão: 1)",
      },
      limit: {
        label: "Limite",
        description: "Número máximo de conversas no resultado",
      },
      offset: {
        label: "Deslocamento",
        description: "Número de conversas a pular na paginação",
      },
    },
    response: {
      threads: {
        id: { content: "ID da conversa" },
        title: { content: "Título" },
        rootFolderId: { content: "Pasta" },
        authorId: { content: "ID do autor" },
        authorName: { content: "Autor" },
        authorBanned: { content: "Autor banido" },
        moderationStatus: { content: "Status" },
        reportCount: { content: "Denúncias" },
        reasons: { content: "Motivos" },
        latestNote: { content: "Nota mais recente" },
        updatedAt: { content: "Data da última atualização" },
      },
      totalCount: { content: "Total" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: { title: "Erro de rede", description: "Falha na conexão" },
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar a fila de moderação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Fila carregada",
      description: "Conteúdo denunciado carregado",
    },
    note: "“{{note}}”",
    empty: "Nenhuma denúncia na fila. Tudo em ordem na comunidade.",
    status: {
      visible: "Visível",
      underReview: "Em análise",
      removed: "Removido",
      authorBanned: "Autor banido",
    },
    reasons: {
      spam: "Spam",
      illegal: "Ilegal",
      abuse: "Abuso",
      harassment: "Assédio",
      csamFlag: "Segurança infantil",
      other: "Outro",
    },
    action: {
      dismiss: "Arquivar",
      remove: "Remover",
      banAuthor: "Remover e banir o autor",
    },
    backButton: {
      label: "Voltar",
    },
  },
  patch: {
    title: "Moderar conteúdo",
    titleShort: "Moderar",
    description:
      "Arquive as denúncias e restaure a conversa, remova a conversa ou remova e bana o autor",
    fields: {
      id: {
        label: "ID da conversa",
        description: "ID da conversa a moderar",
      },
      action: {
        label: "Ação",
        description:
          "dismiss = restaurar e limpar as denúncias, remove = ocultar de forma permanente, ban = remover e banir o autor",
      },
    },
    actions: {
      dismiss: "Arquivar denúncias e restaurar",
      remove: "Remover conteúdo",
      banAuthor: "Remover e banir o autor",
    },
    response: {
      patchId: { content: "ID da conversa" },
      patchStatus: { content: "Novo status" },
      patchReportCount: { content: "Total de denúncias" },
      authorBanned: { content: "Autor banido" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: { title: "Erro de rede", description: "Falha na conexão" },
      unauthorized: {
        title: "Não autorizado",
        description: "Acesso de administrador necessário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Requer acesso de administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível moderar a conversa",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
      noAuthor: {
        title: "Autor sem conta",
        description:
          "Um visitante publicou esta conversa. Não há conta para banir.",
      },
    },
    success: {
      title: "Conteúdo moderado",
      description: "Ação concluída",
    },
  },
};
