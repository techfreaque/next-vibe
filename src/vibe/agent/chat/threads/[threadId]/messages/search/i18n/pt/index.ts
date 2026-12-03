import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensagens",
  },
  search: {
    get: {
      title: "Buscar mensagens",
      titleShort: "Buscar mensagens",
      description: "Faça uma busca de texto nas mensagens de uma conversa",
      container: {
        title: "Busca de mensagens",
        description: "Busque mensagens nesta conversa",
      },
      threadId: {
        label: "ID da conversa",
        description: "ID da conversa onde você quer buscar",
      },
      query: {
        label: "Termo de busca",
        description: "Texto que você quer encontrar nas mensagens",
      },
      sections: {
        pagination: {
          title: "Paginação",
          description: "Configurações de navegação entre páginas",
        },
      },
      page: {
        label: "Página",
        description: "Número da página a consultar",
      },
      limit: {
        label: "Limite",
        description: "Número de resultados por página",
      },
      response: {
        results: {
          message: {
            title: "Mensagem",
            id: {
              content: "ID da mensagem",
            },
            content: {
              content: "Conteúdo",
            },
            role: {
              content: "Papel na conversa",
            },
            rank: {
              content: "Pontuação de relevância",
            },
            headline: {
              content: "Trecho",
            },
            createdAt: {
              content: "Data de criação",
            },
          },
        },
        totalCount: {
          content: "Total de resultados",
        },
      },
      errors: {
        validationFailed: {
          title: "Falha na validação",
          description: "Parâmetros de busca inválidos",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre na sua conta para buscar mensagens",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Você não tem permissão para buscar mensagens nesta conversa",
        },
        notFound: {
          title: "Conversa não encontrada",
          description: "A conversa não existe ou você não tem acesso a ela",
        },
        serverError: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor durante a busca",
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
      },
      success: {
        title: "Sucesso",
        description: "Busca de mensagens concluída",
      },
    },
  },
};
