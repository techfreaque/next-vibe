import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensagens",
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
  chat: {
    enums: {
      role: {
        user: "Usuário",
        assistant: "Assistente",
        system: "Sistema",
        tool: "Ferramenta",
        error: "Erro",
      },
    },
  },
  get: {
    title: "Consultar mensagem",
    titleShort: "Mensagem",
    description: "Consulte uma mensagem pelo ID",
    container: {
      title: "Detalhes da mensagem",
      description: "Veja as informações da mensagem",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa que contém a mensagem",
    },
    messageId: {
      label: "ID da mensagem",
      description: "ID da mensagem que você quer consultar",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa, usada para roteamento no cliente",
    },
    admissionCheck: {
      label: "Verificação de envio",
      description:
        "O chat ativa isto quando verifica se uma mensagem enviada chegou ao servidor. Se ela não existir, é uma resposta normal.",
    },
    response: {
      title: "Dados da mensagem",
      description: "Detalhes da mensagem",
      message: {
        title: "Mensagem",
        id: {
          content: "ID da mensagem",
        },
        threadId: {
          content: "ID da conversa",
        },
        role: {
          content: "Papel",
        },
        content: {
          content: "Conteúdo",
        },
        parentId: {
          content: "ID da mensagem pai",
        },
        authorId: {
          content: "ID do autor",
        },
        isAI: {
          content: "Gerada por IA",
        },
        model: {
          content: "Modelo",
        },
        tokens: {
          content: "Tokens",
        },
        createdAt: {
          content: "Data de criação",
        },
        updatedAt: {
          content: "Última atualização",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para ver as mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta mensagem",
      },
      notFound: {
        title: "Não encontrado",
        description: "Mensagem não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      threadNotFound: {
        title: "Conversa não encontrada",
        description: "A conversa informada não existe",
      },
      messageNotFound: {
        title: "Mensagem não encontrada",
        description: "A mensagem informada não existe",
      },
    },
    backButton: {
      label: "Voltar",
    },
    success: {
      title: "Sucesso",
      description: "Mensagem carregada",
    },
  },
  patch: {
    title: "Atualizar mensagem",
    titleShort: "Atualizar mensagem",
    description: "Atualize o conteúdo de uma mensagem",
    container: {
      title: "Editar mensagem",
      description: "Atualize o conteúdo da mensagem",
    },
    form: {
      title: "Editar mensagem",
      description: "Atualize o conteúdo da mensagem",
    },
    sections: {
      message: {
        title: "Conteúdo da mensagem",
        description: "Edite a mensagem",
      },
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa que contém a mensagem",
    },
    messageId: {
      label: "ID da mensagem",
      description: "ID da mensagem que você quer atualizar",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa, usada para roteamento no cliente",
    },
    content: {
      label: "Conteúdo",
      description: "Conteúdo atualizado da mensagem",
      placeholder: "Digite o conteúdo da mensagem...",
    },
    role: {
      label: "Papel",
      description: "Papel da mensagem (user, assistant, system)",
    },
    response: {
      title: "Mensagem atualizada",
      description: "Detalhes da mensagem atualizada",
      message: {
        title: "Mensagem",
        id: {
          content: "ID da mensagem",
        },
        threadId: {
          content: "ID da conversa",
        },
        role: {
          content: "Papel",
        },
        content: {
          content: "Conteúdo",
        },
        parentId: {
          content: "ID da mensagem pai",
        },
        createdAt: {
          content: "Data de criação",
        },
        updatedAt: {
          content: "Última atualização",
        },
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Dados da mensagem inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para atualizar mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para atualizar esta mensagem",
      },
      notFound: {
        title: "Não encontrado",
        description: "Mensagem não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      threadNotFound: {
        title: "Conversa não encontrada",
        description: "A conversa informada não existe",
      },
      messageNotFound: {
        title: "Mensagem não encontrada",
        description: "A mensagem informada não existe",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Salvar alterações",
      loadingText: "Salvando…",
    },
    success: {
      title: "Sucesso",
      description: "Mensagem atualizada",
    },
  },
  delete: {
    title: "Excluir mensagem",
    titleShort: "Excluir mensagem",
    description: "Exclua uma mensagem da conversa",
    container: {
      title: "Excluir mensagem",
      description: "Remova a mensagem da conversa",
    },
    confirmTitle: "Excluir mensagem",
    confirmText: "Excluir esta mensagem? Essa ação é permanente.",
    backButton: {
      label: "Cancelar",
    },
    submitButton: {
      label: "Excluir",
      loadingText: "Excluindo…",
    },
    deleteButton: {
      label: "Excluir",
      loadingText: "Excluindo…",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa que contém a mensagem",
    },
    messageId: {
      label: "ID da mensagem",
      description: "ID da mensagem que você quer excluir",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa, usada para roteamento no cliente",
    },
    response: {
      success: { content: "Sucesso" },
      role: { content: "Papel" },
      content: { content: "Conteúdo" },
      parentId: { content: "ID da mensagem pai" },
      authorId: { content: "ID do autor" },
      isAI: { content: "Gerada por IA" },
      model: { content: "Modelo" },
      createdAt: { content: "Data de criação" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      network: {
        title: "A mensagem não foi excluída",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para excluir mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para excluir esta mensagem",
      },
      notFound: {
        title: "Não encontrado",
        description: "Mensagem não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description:
          "Não é possível excluir uma mensagem que tem respostas vinculadas",
      },
      threadNotFound: {
        title: "Conversa não encontrada",
        description: "A conversa informada não existe",
      },
      messageNotFound: {
        title: "Mensagem não encontrada",
        description: "A mensagem informada não existe",
      },
      messageStillStreaming:
        "Esta mensagem ainda está sendo escrita. Pare a resposta ou espere ela terminar e depois apague.",
    },
    success: {
      title: "Sucesso",
      description: "Mensagem excluída",
    },
  },
  vote: {
    category: "Chat",
    tags: {
      messages: "Mensagens",
    },
    post: {
      title: "Votar na mensagem",
      description: "Vote a favor ou contra a mensagem",
      container: {
        title: "Votar",
        description: "Registre seu voto nesta mensagem",
      },
      form: {
        title: "Votar na mensagem",
        description: "Vote a favor, vote contra ou retire seu voto",
      },
      threadId: {
        label: "ID da conversa",
        description: "ID da conversa que contém a mensagem",
      },
      messageId: {
        label: "ID da mensagem",
        description: "ID da mensagem em que você quer votar",
      },
      rootFolderId: {
        label: "Pasta raiz",
        description: "Pasta raiz da conversa, usada para roteamento no cliente",
      },
      vote: {
        label: "Votar",
        description: "Seu voto: a favor, contra ou retirar",
        placeholder: "Selecione o tipo de voto...",
        options: {
          upvote: "Votar a favor",
          downvote: "Votar contra",
          remove: "Retirar voto",
        },
      },
      response: {
        title: "Resultado da votação",
        description: "Contagem de votos atualizada",
        upvotes: {
          content: "Votos a favor",
        },
        downvotes: {
          content: "Votos contra",
        },
        userVote: {
          content: "Seu voto",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Dados do voto inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para votar nas mensagens",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para votar nesta mensagem",
          incognitoNotAllowed:
            "Conversas anônimas ficam indisponíveis no servidor",
        },
        notFound: {
          title: "Não encontrado",
          description: "Mensagem não encontrada",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha ao registrar o voto",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações pendentes",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito ao votar",
        },
      },
      success: {
        title: "Voto registrado",
        description: "Seu voto foi registrado",
      },
    },
  },
};
