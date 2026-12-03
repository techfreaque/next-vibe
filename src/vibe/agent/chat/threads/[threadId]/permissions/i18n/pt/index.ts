import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Conversas",
    permissions: "Permissões",
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Administrador do parceiro",
      partnerEmployee: "Funcionário do parceiro",
      admin: "Administrador",
    },
  },
  dialog: {
    title: "Permissões da conversa: {{threadTitle}}",
  },
  get: {
    title: "Consultar permissões da conversa",
    titleShort: "Acesso à conversa",
    description: "Consulta os moderadores de uma conversa específica",
    container: {
      title: "Permissões da conversa",
      description: "Consulte e gerencie as permissões de acesso à conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "Identificador único da conversa",
    },
    response: {
      title: "Permissões da conversa",
      rolesView: {
        label: "Funções com acesso de leitura",
        description: "Funções que podem ver esta conversa",
      },
      rolesEdit: {
        label: "Funções com acesso de edição",
        description: "Funções que podem editar as configurações da conversa",
      },
      rolesPost: {
        label: "Funções que podem publicar",
        description: "Funções que podem publicar mensagens",
      },
      rolesModerate: {
        label: "Funções de moderação",
        description: "Funções que podem moderar conteúdo",
      },
      rolesAdmin: {
        label: "Funções de administração",
        description: "Funções com acesso administrativo total",
      },
      moderatorIds: {
        title: "IDs de moderadores",
        description: "IDs dos usuários que podem moderar esta conversa",
        content: "ID do usuário",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao consultar as permissões da conversa",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para ver as permissões da conversa",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para ver quem pode acessar esta conversa",
      },
      notFound: {
        title: "Não encontrado",
        description: "A conversa solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao consultar as permissões da conversa",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito com o estado atual",
      },
    },
    backButton: {
      label: "Voltar",
    },
    success: {
      title: "Sucesso",
      description: "Permissões da conversa carregadas",
    },
  },
  patch: {
    title: "Atualizar permissões da conversa",
    titleShort: "Acesso à conversa",
    description: "Atualiza a lista de moderadores de uma conversa específica",
    container: {
      title: "Atualizar permissões da conversa",
      description: "Alterar as permissões de acesso à conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "Identificador único da conversa a atualizar",
    },
    rolesView: {
      label: "Funções com acesso de leitura",
      description: "Funções que podem ver esta conversa",
    },
    rolesEdit: {
      label: "Funções com acesso de edição",
      description: "Funções que podem editar as configurações da conversa",
    },
    rolesPost: {
      label: "Funções que podem publicar",
      description: "Funções que podem publicar mensagens",
    },
    rolesModerate: {
      label: "Funções de moderação",
      description: "Funções que podem moderar conteúdo",
    },
    rolesAdmin: {
      label: "Funções de administração",
      description: "Funções com acesso administrativo total",
    },
    permissions: {
      title: "Atualização de permissões",
      moderatorIds: {
        label: "IDs de moderadores",
        description: "IDs dos usuários que podem moderar esta conversa",
      },
    },
    response: {
      title: "Permissões atualizadas",
      rolesView: {
        label: "Funções com acesso de leitura",
        description: "Funções que podem ver esta conversa",
      },
      rolesEdit: {
        label: "Funções com acesso de edição",
        description: "Funções que podem editar as configurações da conversa",
      },
      rolesPost: {
        label: "Funções que podem publicar",
        description: "Funções que podem publicar mensagens",
      },
      rolesModerate: {
        label: "Funções de moderação",
        description: "Funções que podem moderar conteúdo",
      },
      rolesAdmin: {
        label: "Funções de administração",
        description: "Funções com acesso administrativo total",
      },
      message: {
        content: "Permissões da conversa atualizadas",
      },
      moderatorIds: {
        title: "Moderadores atuais",
        description: "Lista atualizada de moderadores desta conversa",
        content: "ID do usuário",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os IDs de moderadores informados são inválidos",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao atualizar as permissões da conversa",
      },
      unauthorized: {
        title: "Não autorizado",
        description:
          "Entre na sua conta para atualizar as permissões da conversa",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para atualizar as permissões desta conversa",
      },
      notFound: {
        title: "Não encontrado",
        description: "A conversa solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar as permissões da conversa",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito com o estado atual",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Salvar permissões",
      loadingText: "Salvando…",
    },
    success: {
      title: "Sucesso",
      description: "Permissões da conversa atualizadas",
    },
  },
};
