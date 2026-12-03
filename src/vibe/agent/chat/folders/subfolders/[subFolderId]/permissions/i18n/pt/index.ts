import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    folders: "Pastas",
    permissions: "Permissões",
  },
  get: {
    title: "Consultar permissões da pasta",
    titleShort: "Acesso à pasta",
    description: "Consulta os moderadores de uma pasta específica",
    noData: "Nenhum dado disponível",
    edit: "Editar",
    about: "Sobre as permissões",
    inheritFromParent: "Herda permissões da pasta superior",
    container: {
      title: "Permissões da pasta",
      description: "Consulte e gerencie as permissões de acesso à pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta",
    },
    response: {
      title: "Permissões da pasta",
      rolesView: {
        label: "Funções com acesso de leitura",
        description: "Funções que podem ver esta pasta",
      },
      rolesManage: {
        label: "Funções de gerenciamento",
        description: "Funções que podem gerenciar as configurações da pasta",
      },
      rolesCreateThread: {
        label: "Funções que podem criar conversas",
        description: "Funções que podem criar conversas nesta pasta",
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
        description: "IDs dos usuários que podem moderar esta pasta",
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
          "Ocorreu um erro de rede ao consultar as permissões da pasta",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para ver as permissões da pasta",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para ver quem pode acessar esta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "A pasta solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao consultar as permissões da pasta",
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
    success: {
      title: "Sucesso",
      description: "Permissões da pasta carregadas",
    },
    backButton: { label: "Voltar" },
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
  patch: {
    title: "Atualizar permissões da pasta",
    titleShort: "Acesso à pasta",
    description: "Atualiza a lista de moderadores de uma pasta específica",
    container: {
      title: "Atualizar permissões da pasta",
      description: "Alterar as permissões de acesso à pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta a atualizar",
    },
    rolesView: {
      label: "Funções com acesso de leitura",
      description: "Funções que podem ver esta pasta",
    },
    rolesManage: {
      label: "Funções de gerenciamento",
      description: "Funções que podem gerenciar as configurações da pasta",
    },
    rolesCreateThread: {
      label: "Funções que podem criar conversas",
      description: "Funções que podem criar conversas nesta pasta",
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
        description: "IDs dos usuários que podem moderar esta pasta",
      },
    },
    response: {
      title: "Permissões atualizadas",
      rolesView: {
        label: "Funções com acesso de leitura",
        description: "Funções que podem ver esta pasta",
      },
      rolesManage: {
        label: "Funções de gerenciamento",
        description: "Funções que podem gerenciar as configurações da pasta",
      },
      rolesCreateThread: {
        label: "Funções que podem criar conversas",
        description: "Funções que podem criar conversas nesta pasta",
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
        content: "Permissões da pasta atualizadas",
      },
      moderatorIds: {
        title: "Moderadores atuais",
        description: "Lista atualizada de moderadores desta pasta",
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
          "Ocorreu um erro de rede ao atualizar as permissões da pasta",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para atualizar as permissões da pasta",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem permissão para atualizar as permissões desta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "A pasta solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar as permissões da pasta",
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
    success: {
      title: "Sucesso",
      description: "Permissões da pasta atualizadas",
    },
    backButton: { label: "Voltar" },
    submitButton: {
      label: "Atualizar permissões",
      loadingText: "Atualizando…",
    },
  },
};
