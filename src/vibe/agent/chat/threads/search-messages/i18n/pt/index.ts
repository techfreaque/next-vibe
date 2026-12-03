import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensagens",
  },
  search: {
    get: {
      title: "Busca global de mensagens",
      titleShort: "Buscar mensagens",
      description:
        "Busque mensagens em todas as conversas com pesquisa em texto completo",
      container: {
        title: "Busca global de mensagens",
        description: "Pesquise mensagens em todas as suas conversas",
      },
      query: {
        label: "Termo de busca",
        description: "Texto para procurar nas mensagens",
      },
      sections: {
        filters: {
          title: "Filtros",
          description: "Filtros opcionais para refinar os resultados",
        },
        pagination: {
          title: "Paginação",
          description: "Configurações de navegação entre páginas",
        },
      },
      rootFolderId: {
        label: "Pasta raiz",
        description:
          "Limita a busca a um tipo específico de pasta raiz (private, shared, public, background)",
      },
      role: {
        label: "Papel da mensagem",
        description:
          "Filtra pelo papel da mensagem (user, assistant, system, tool, error)",
      },
      startDate: {
        label: "Data inicial",
        description: "Inclui apenas mensagens criadas após esta data",
      },
      endDate: {
        label: "Data final",
        description: "Inclui apenas mensagens criadas antes desta data",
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
            title: "Mensagem encontrada",
            messageId: {
              content: "ID da mensagem",
            },
            threadId: {
              content: "ID da conversa",
            },
            threadTitle: {
              content: "Título da conversa",
            },
            role: {
              content: "Papel",
            },
            headline: {
              content: "Trecho do conteúdo",
            },
            createdAt: {
              content: "Criado em",
            },
            rootFolderId: {
              content: "Pasta raiz",
            },
          },
        },
        total: {
          content: "Total de resultados",
        },
        page: {
          content: "Página atual",
        },
      },
      errors: {
        validationFailed: {
          title: "Falha na validação",
          description: "Os parâmetros de busca informados são inválidos",
        },
        network: {
          title: "Erro de conexão",
          description: "Não foi possível se conectar ao servidor",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Entre na sua conta para buscar mensagens",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para realizar esta busca",
        },
        notFound: {
          title: "Nada encontrado",
          description: "Nenhum resultado encontrado para a sua busca",
        },
        serverError: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno durante a busca",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações que ainda não foram salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito",
        },
      },
      success: {
        title: "Sucesso",
        description: "Busca global de mensagens concluída",
      },
    },
  },
};
