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
  get: {
    title: "Consultar caminho da conversa",
    titleShort: "Caminho das mensagens",
    description: "Consulte as mensagens de um caminho específico da conversa",
    container: {
      title: "Caminho da conversa",
      description: "Mensagens da ramificação selecionada da conversa",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa cujo caminho você quer consultar",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description:
        "Pasta raiz da conversa, usada pelo cliente para definir a rota",
    },
    leafMessageId: {
      label: "ID da mensagem final",
      description:
        "ID da mensagem no fim da ramificação cujo caminho você quer ver. Deixe em branco para usar a mais recente.",
    },
    before: {
      label: "ID de referência para mensagens anteriores",
      description:
        "Carregue o trecho do histórico anterior a este ID de mensagem (paginação por cursor)",
    },
    response: {
      title: "Mensagens do caminho",
      description: "Mensagens no caminho da conversa",
      messages: {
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
          sequenceId: {
            content: "ID da sequência",
          },
          authorId: {
            content: "ID do autor",
          },
          authorName: {
            content: "Nome do autor",
          },
          isAI: {
            content: "Mensagem de IA",
          },
          model: {
            content: "Modelo",
          },
          skill: {
            content: "Habilidade",
          },
          errorType: {
            content: "Tipo de erro",
          },
          errorMessage: {
            content: "Mensagem de erro",
          },
          errorCode: {
            content: "Código de erro",
          },
          metadata: {
            content: "Metadados",
          },
          upvotes: {
            content: "Votos a favor",
          },
          downvotes: {
            content: "Votos contra",
          },
          searchVector: {
            content: "Vetor de busca",
          },
          createdAt: {
            content: "Data de criação",
          },
          updatedAt: {
            content: "Data da última atualização",
          },
        },
      },
      hasOlderHistory: {
        content: "Tem histórico anterior",
      },
      hasNewerMessages: {
        content: "Tem mensagens mais recentes",
      },
      resolvedLeafMessageId: {
        content: "ID da mensagem final selecionada",
      },
      oldestLoadedMessageId: {
        content: "ID da mensagem mais antiga carregada",
      },
      compactionBoundaryId: {
        content: "ID do limite de compactação",
      },
      newerChunkAnchorId: {
        content: "ID de referência do trecho mais recente",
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
        title: "Não autorizado",
        description: "Entre para ver os caminhos das conversas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver este caminho da conversa",
      },
      notFound: {
        title: "Não encontrado",
        description: "Conversa não encontrada",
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
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito",
      },
      threadNotFound: {
        title: "Conversa não encontrada",
        description: "A conversa informada não existe",
      },
      noRootMessage: {
        title: "Sem mensagem inicial",
        description: "A conversa não tem uma mensagem inicial",
      },
      getFailed: {
        title: "Falha na consulta",
        description: "Não foi possível consultar o caminho da conversa",
      },
    },
    success: {
      title: "Sucesso",
      description: "Caminho da conversa carregado",
    },
  },
};

export default translations;
