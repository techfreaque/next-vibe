import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  standardFolders: {
    dreams: "Sonhos",
    autopilot: "Piloto automático",
    mama: "Mamãe",
    subagents: "Subagentes",
  },
  category: "Chat",
  tags: {
    folders: "Pastas",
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
  widget: {
    config: {
      foldersShort: {
        private: "Privado",
        shared: "Compartilhado",
        public: "Público",
        incognito: "Anônimo",
        cron: "Segundo plano",
        support: "Suporte",
        remote: "Remoto",
      },
    },
    folderList: {
      menu: "Ações da pasta",
      newChatInFolder: "Nova conversa na pasta",
      moveUp: "Mover para cima",
      moveDown: "Mover para baixo",
      newSubfolder: "Nova subpasta",
      managePermissions: "Gerenciar permissões",
      projectSettings: "Configurações do projeto",
      renameFolder: "Renomear pasta",
      moveToFolder: "Mover para pasta",
      deleteFolder: "Excluir pasta",
      deleteDialog: {
        title: "Excluir pasta",
        description: 'Quer mesmo excluir "{{folderName}}"?',
      },
      pinned: "Fixados",
      pin: "Fixar",
      unpin: "Desafixar",
      today: "Hoje",
      lastWeek: "Últimos 7 dias",
      lastMonth: "Últimos 30 dias",
      older: "Anteriores",
      showMore: "Mostrar mais",
    },
    renameFolder: {
      title: "Renomear pasta",
    },
    moveFolder: {
      title: "Mover pasta",
    },
    newFolder: {
      title: "Criar pasta",
    },
    project: {
      dialogTitle: "Configurações do projeto",
    },
    permissions: {
      folderTitle: "Permissões da pasta",
    },
    accessModal: {
      title: "Você precisa de uma conta",
      privateTitle: "Conversas privadas",
      sharedTitle: "Conversas compartilhadas",
      publicTitle: "Fórum público",
      incognitoTitle: "Modo anônimo",
      backgroundTitle: "Conversas em segundo plano",
      remoteTitle: "Conversas remotas",
      privateExplanation:
        "Tenha um espaço só seu para conversar com a IA. Guardamos suas conversas com segurança nos nossos servidores e sincronizamos o histórico automaticamente entre seus dispositivos.",
      sharedExplanation:
        "Crie conversas e compartilhe por links seguros. Assim, você pode trocar ideias com sua equipe ou com amigos.",
      publicExplanation:
        "No fórum público, você conversa livremente com outras pessoas e com a IA. Você escolhe o que ler. Só removemos conteúdo que viola a lei ou nossos termos. Compartilhe ideias, questione pontos de vista e participe de conversas sem censura.",
      incognitoExplanation:
        "O histórico do modo anônimo fica no seu navegador, separado da sua conta. Suas mensagens passam pelo nosso servidor até o provedor de IA, que gera a resposta. Nunca armazenamos essas mensagens. Por motivos técnicos, guardamos temporariamente a mídia gerada.",
      backgroundExplanation:
        "Seus subagentes e agentes agendados publicam os resultados aqui. Você pode continuar conversando enquanto eles trabalham.",
      remoteExplanation:
        "Veja aqui as conversas das suas instâncias conectadas.",
      requiresAccount:
        "Para acessar {{folderName}}, crie uma conta ou entre na sua.",
      loginButton: "Entrar",
      signupButton: "Criar conta",
      close: "Fechar",
    },
    actions: {
      rename: "Renomear",
      moveToFolder: "Mover para pasta",
      pin: "Fixar",
      unpin: "Desafixar",
    },
    threadList: {
      deleteDialog: {
        title: "Excluir conversa",
        description: 'Quer mesmo excluir "{{title}}"?',
      },
    },
    sharedThread: {
      noLinks: "Toque para criar o primeiro link de compartilhamento",
      linkCount: "Links ativos: {{count}}",
      shareAction: "Compartilhar",
      moveToShared: "Mover para Compartilhado",
    },
    common: {
      cancel: "Cancelar",
      delete: "Excluir",
      noChatsFound: "Nenhuma conversa encontrada",
      noResults: "Nenhuma conversa corresponde à busca",
      searchThreads: "Pesquisar conversas",
      closeSearch: "Fechar a pesquisa",
      searchPlaceholder: "Buscar...",
      privateChats: "Conversas privadas",
      sharedChats: "Conversas compartilhadas",
      publicChats: "Conversas públicas",
      incognitoChats: "Conversas anônimas",
      backgroundChats: "Conversas em segundo plano",
      remoteChats: "Conversas remotas",
      newChat: "Nova conversa",
      newPrivateChat: "Conversa privada",
      newSharedChat: "Conversa compartilhada",
      newPublicChat: "Conversa pública",
      newIncognitoChat: "Conversa anônima",
      newPrivateFolder: "Nova pasta privada",
      newSharedFolder: "Nova pasta compartilhada",
      newPublicFolder: "Nova pasta pública",
      newIncognitoFolder: "Nova pasta anônima",
      newFolder: "Nova pasta",
    },
  },
  errors: {
    not_implemented_on_native:
      "{{method}} não está disponível na plataforma nativa. Use a versão web para esta operação.",
  },
  config: {
    folders: {
      private: "Privado",
      shared: "Compartilhado",
      public: "Público",
      background: "Segundo plano",
      incognito: "Anônimo",
      support: "Suporte",
      remote: "Remoto",
    },
  },
  get: {
    title: "Consultar pastas",
    titleShort: "Pastas",
    description: "Consulte todas as pastas da pasta raiz atual",
    rootFolderId: {
      label: "Pasta raiz",
      description:
        "Pasta raiz a consultar (private, shared, public, background, incognito)",
    },
    container: {
      title: "Detalhes da pasta",
      description: "Veja as informações da pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta",
    },
    response: {
      title: "Pastas",
      description: "Lista de pastas e suas permissões",
      rootFolderPermissions: {
        title: "Permissões da pasta raiz",
        description: "Permissões para a pasta raiz",
        canCreateThread: {
          content: "Pode criar conversas",
        },
        canCreateFolder: {
          content: "Pode criar pastas",
        },
      },
      folders: {
        folder: {
          id: { content: "ID" },
          userId: { content: "ID do usuário" },
          name: { content: "Nome" },
          icon: { content: "Ícone" },
          color: { content: "Cor" },
          parentId: { content: "Pasta superior" },
          expanded: { content: "Expandida" },
          sortOrder: { content: "Ordem de exibição" },
          rootFolderId: {
            content: "Pasta raiz",
          },
          canManage: {
            content: "Pode gerenciar",
          },
          canCreateThread: {
            content: "Pode criar conversas",
          },
          canModerate: {
            content: "Pode moderar",
          },
          canDelete: {
            content: "Pode excluir",
          },
          canManagePermissions: {
            content: "Pode gerenciar permissões",
          },
          createdAt: {
            content: "Criada em",
          },
          updatedAt: {
            content: "Atualizada em",
          },
        },
      },
      folder: {
        title: "Pasta",
        id: {
          content: "ID",
        },
        userId: {
          content: "ID do usuário",
        },
        name: {
          content: "Nome",
        },
        icon: {
          content: "Ícone",
        },
        color: {
          content: "Cor",
        },
        parentId: {
          content: "Pasta superior",
        },
        expanded: {
          content: "Expandida",
        },
        sortOrder: {
          content: "Ordem de exibição",
        },
        metadata: {
          content: "Metadados",
        },
        createdAt: {
          content: "Criada em",
        },
        updatedAt: {
          content: "Atualizada em",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da pasta é inválido",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para ver as pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "A pasta solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao carregar a pasta",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        description: "Houve um conflito ao processar sua solicitação",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pasta carregada",
    },
  },
  patch: {
    title: "Atualizar pasta",
    description: "Atualize uma pasta existente",
    container: {
      title: "Atualizar pasta",
      description: "Altere as propriedades da pasta",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta que você quer atualizar",
    },
    sections: {
      updates: {
        title: "Alterações na pasta",
        description: "Campos que podem ser atualizados",
      },
    },
    name: {
      label: "Nome",
      description: "Nome da pasta",
    },
    icon: {
      label: "Ícone",
      description: "Nome de um ícone da Lucide ou da Simple Icons",
    },
    color: {
      label: "Cor",
      description: "Código hexadecimal da cor para identificar a pasta",
    },
    parentId: {
      label: "Pasta superior",
      description:
        "Mova a pasta para dentro de outra pasta (null para mover para a raiz)",
    },
    expanded: {
      label: "Expandida",
      description: "Indica se a pasta está expandida na interface",
    },
    sortOrder: {
      label: "Ordem de exibição",
      description: "Ordem em que as pastas aparecem",
    },
    metadata: {
      label: "Metadados",
      description: "Metadados adicionais da pasta",
    },
    rolesView: {
      label: "Perfis com acesso à pasta",
      description: "Perfis que podem ver esta pasta",
    },
    rolesManage: {
      label: "Perfis com permissão para gerenciar",
      description: "Perfis que podem gerenciar as configurações da pasta",
    },
    rolesCreateThread: {
      label: "Perfis com permissão para criar conversas",
      description: "Perfis que podem criar conversas nesta pasta",
    },
    rolesPost: {
      label: "Perfis com permissão para enviar mensagens",
      description: "Perfis que podem enviar mensagens",
    },
    rolesModerate: {
      label: "Perfis com permissão para moderar",
      description: "Perfis que podem moderar o conteúdo",
    },
    rolesAdmin: {
      label: "Perfis de administração",
      description: "Perfis com acesso administrativo completo",
    },
    response: {
      title: "Pasta atualizada",
      description: "Detalhes da pasta após a atualização",
      folder: {
        title: "Pasta",
        id: {
          content: "ID",
        },
        userId: {
          content: "ID do usuário",
        },
        name: {
          content: "Nome",
        },
        icon: {
          content: "Ícone",
        },
        color: {
          content: "Cor",
        },
        parentId: {
          content: "Pasta superior",
        },
        expanded: {
          content: "Expandida",
        },
        sortOrder: {
          content: "Ordem de exibição",
        },
        metadata: {
          content: "Metadados",
        },
        createdAt: {
          content: "Criada em",
        },
        updatedAt: {
          content: "Atualizada em",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os dados informados são inválidos",
        circularReference:
          "Você não pode mover uma pasta para dentro dela mesma",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para atualizar pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "A pasta solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao atualizar a pasta",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        description: "Já existe uma pasta com esse nome",
      },
    },
    success: {
      title: "Sucesso",
      description: "A pasta foi atualizada",
    },
  },
  delete: {
    title: "Excluir pasta",
    description: "Exclua uma pasta e todo o seu conteúdo",
    container: {
      title: "Excluir pasta",
      description: "Exclua a pasta de vez",
    },
    id: {
      label: "ID da pasta",
      description: "Identificador único da pasta que você quer excluir",
    },
    response: {
      title: "Resultado da exclusão",
      description: "Confirmação de que a pasta foi excluída",
      success: {
        content: "Sucesso",
      },
      deletedFolderId: {
        content: "ID da pasta excluída",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da pasta é inválido",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para excluir pastas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta pasta",
      },
      notFound: {
        title: "Não encontrado",
        description: "A pasta solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao excluir a pasta",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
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
        description: "Você não pode excluir uma pasta com conteúdo ativo",
      },
    },
    success: {
      title: "Sucesso",
      description: "Pasta excluída",
    },
  },
  post: {
    errors: {
      forbidden: {
        title: "Acesso negado",
        incognitoNotAllowed: "O modo anônimo não permite criar pastas",
      },
      unauthorized: {
        title: "Autenticação necessária",
      },
      server: {
        title: "Erro no servidor",
      },
    },
  },
};
