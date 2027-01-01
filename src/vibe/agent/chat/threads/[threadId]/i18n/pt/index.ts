import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  enums: {
    threadStatus: {
      active: "Ativa",
      archived: "Arquivada",
      deleted: "Excluída",
    },
  },
  config: {
    folders: {
      private: "Conversas privadas",
      shared: "Conversas compartilhadas",
      public: "Conversas públicas",
      incognito: "Conversas anônimas",
      background: "Conversas em segundo plano",
      remote: "Conversas remotas",
    },
  },
  tags: {
    threads: "Conversas",
  },
  errors: {
    not_implemented_on_native:
      "{{method}} não está disponível na plataforma nativa. Use a versão web para esta operação.",
  },
  get: {
    title: "Consultar conversa",
    titleShort: "Conversa",
    description: "Busque uma conversa específica pelo ID",
    container: {
      title: "Detalhes da conversa",
      description: "Veja as informações detalhadas da conversa",
    },
    id: {
      label: "ID da conversa",
      description: "Identificador único da conversa",
      placeholder: "Digite o ID da conversa...",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa (usada para roteamento no cliente)",
    },
    response: {
      thread: {
        title: "Detalhes da conversa",
        description: "Informações completas da conversa",
        id: {
          content: "ID da conversa",
        },
        userId: {
          content: "ID do usuário",
        },
        leadId: {
          content: "ID do lead",
        },
        threadTitle: {
          content: "Título",
        },
        rootFolderId: {
          content: "ID da pasta raiz",
        },
        folderId: {
          content: "ID da pasta",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Modelo padrão",
        },
        defaultTone: {
          content: "Skill padrão",
        },
        defaultFavorite: {
          content: "Skill salva",
        },
        systemPrompt: {
          content: "Prompt do sistema",
        },
        pinned: {
          content: "Fixada",
        },
        archived: {
          content: "Arquivada",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Publicada",
        },
        streamingState: {
          content: "Estado do streaming",
        },
        searchVector: {
          content: "Vetor de busca",
        },
        preview: {
          content: "Prévia",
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
        description: "ID da conversa inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para ver conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta conversa",
        accessRecovery:
          "Sua conta não tem acesso a esta conversa, então nenhuma ferramenta consegue abri-la. Troque para uma conta com acesso ou peça o texto ao dono dela.",
      },
      notFound: {
        title: "Conversa não encontrada",
        description: "A conversa solicitada não foi encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro no servidor: {{error}}",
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
        description: "Ocorreu um conflito",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conversa carregada com sucesso",
    },
  },
  patch: {
    title: "Atualizar conversa",
    titleShort: "Atualizar conversa",
    description: "Atualize uma conversa existente",
    container: {
      title: "Atualizar conversa",
      description: "Altere as configurações da conversa",
    },
    id: {
      label: "ID da conversa",
      description:
        "ID exato da conversa, copiado de uma lista de conversas ou de um link. Nunca escreva de memória. Para dar nome ao chat atual, use rename-thread",
      placeholder: "Digite o ID da conversa...",
    },
    sections: {
      updates: {
        title: "Atualizações da conversa",
        description: "Campos a atualizar",
      },
    },
    threadTitle: {
      label: "Título",
      description: "Título da conversa",
      placeholder: "Digite o título da conversa...",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa (usada para roteamento no cliente)",
    },
    folderId: {
      label: "Pasta",
      description: "Pasta onde colocar a conversa",
    },
    status: {
      label: "Status",
      description: "Status da conversa",
    },
    defaultModel: {
      label: "Modelo padrão",
      description: "Modelo de IA padrão para esta conversa",
    },
    defaultTone: {
      label: "Skill padrão",
      description: "Skill padrão para esta conversa",
    },
    defaultFavorite: {
      label: "Skill salva",
      description: "Skill salva cujas configurações este chat usa",
    },
    systemPrompt: {
      label: "Prompt do sistema",
      description: "Prompt do sistema personalizado para esta conversa",
    },
    pinned: {
      label: "Fixada",
      description: "Fixe esta conversa no topo",
    },
    titleSetByUser: {
      label: "Título escolhido pelo usuário",
      description:
        "Ligado: a IA mantém este título e não renomeia a conversa. Um título novo liga a opção. Desligue para a IA voltar a dar nome à conversa.",
    },
    archived: {
      label: "Arquivada",
      description: "Arquive esta conversa",
    },
    tags: {
      label: "Tags",
      description: "Tags para organização",
    },
    published: {
      label: "Publicada",
      description:
        "Deixe esta conversa acessível publicamente por link (apenas pastas SHARED)",
    },
    response: {
      thread: {
        title: "Conversa atualizada",
        description: "Detalhes da conversa após a atualização",
        id: {
          content: "ID da conversa",
        },
        userId: {
          content: "ID do usuário",
        },
        leadId: {
          content: "ID do lead",
        },
        threadTitle: {
          content: "Título",
        },
        rootFolderId: {
          content: "ID da pasta raiz",
        },
        folderId: {
          content: "ID da pasta",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Modelo padrão",
        },
        defaultTone: {
          content: "Skill padrão",
        },
        systemPrompt: {
          content: "Prompt do sistema",
        },
        pinned: {
          content: "Fixada",
        },
        archived: {
          content: "Arquivada",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Publicada",
        },
        searchVector: {
          content: "Vetor de busca",
        },
        preview: {
          content: "Prévia",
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
        description: "Dados da conversa inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para atualizar conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta conversa",
      },
      notFound: {
        title: "Conversa não encontrada",
        description: "A conversa a atualizar não foi encontrada",
        detail: "Conversa não encontrada: {{threadId}}",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro no servidor: {{error}}",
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
        description: "Ocorreu um conflito ao atualizar",
        titleSetByUser:
          "Este título foi escolhido pelo usuário. Mantenha. Mude só quando o usuário pedir um título novo.",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conversa atualizada com sucesso",
    },
  },
  delete: {
    title: "Excluir conversa",
    titleShort: "Excluir conversa",
    description: "Exclua uma conversa do chat",
    container: {
      title: "Excluir conversa",
      description: "Remover a conversa permanentemente",
    },
    id: {
      label: "ID da conversa",
      description: "Identificador único da conversa a excluir",
      placeholder: "Digite o ID da conversa...",
      helpText: "ATENÇÃO: esta ação não pode ser desfeita",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa (usada para roteamento no cliente)",
    },
    response: {
      userId: {
        content: "Proprietário",
      },
      title: {
        content: "Título",
      },
      folderId: {
        content: "Pasta",
      },
      status: {
        content: "Status",
      },
      preview: {
        content: "Prévia",
      },
      createdAt: {
        content: "Criada em",
      },
      updatedAt: {
        content: "Atualizada em",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da conversa inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para excluir conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta conversa",
      },
      notFound: {
        title: "Conversa não encontrada",
        description: "A conversa a excluir não foi encontrada",
        detail: "Conversa não encontrada: {{threadId}}",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        detail: "Erro no servidor: {{error}}",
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
        description:
          "Não é possível excluir a conversa porque existem dependências",
      },
    },
    success: {
      title: "Sucesso",
      description: "Conversa excluída com sucesso",
    },
  },
  widget: {
    screenshot: {
      capture: "Capturar tela",
      capturing: "Capturando...",
    },
  },
};
