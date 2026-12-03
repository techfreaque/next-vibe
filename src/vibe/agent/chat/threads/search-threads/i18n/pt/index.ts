/**
 * Traduções da API de busca de conversas
 */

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
  tags: {
    threads: "Conversas",
  },
  search: {
    get: {
      title: "Buscar conversas",
      titleShort: "Buscar conversas",
      description:
        "Faça uma busca de texto completo em títulos, prévias e prompts de sistema das conversas.",
      container: {
        title: "Busca de conversas",
        description: "Busque conversas e veja os resultados por relevância.",
      },
      query: {
        label: "Termo de busca",
        description:
          "Digite os termos de busca. Use aspas para buscar frases ou combine termos com AND e OR.",
        placeholder: "Buscar conversas...",
      },
      sections: {
        pagination: {
          title: "Paginação",
          description: "Ajuste a paginação dos resultados.",
        },
      },
      page: {
        label: "Página",
        description: "Número da página (a partir de 1)",
      },
      limit: {
        label: "Resultados por página",
        description: "Quantidade de resultados por página (1 a 100)",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Ordene por relevância ou data.",
        options: {
          relevance: "Relevância",
          date: "Data (mais recentes primeiro)",
        },
      },
      includeArchived: {
        label: "Incluir arquivadas",
        description: "Inclua conversas arquivadas nos resultados.",
      },
      response: {
        results: {
          title: "Resultados da busca",
          description: "Conversas que correspondem à busca",
          thread: {
            id: {
              label: "ID da conversa",
            },
            title: {
              label: "Título",
            },
            preview: {
              label: "Prévia",
            },
            rank: {
              label: "Pontuação de relevância",
              description:
                "Quanto maior a pontuação, mais o resultado se aproxima da busca.",
            },
            headline: {
              label: "Trecho",
              description: "Trecho com os termos encontrados em destaque",
            },
            status: {
              label: "Status",
            },
            createdAt: {
              label: "Criação",
            },
            updatedAt: {
              label: "Atualização",
            },
          },
        },
        totalResults: {
          label: "Total de resultados",
          description: "Total de conversas que correspondem à busca",
        },
      },
      errors: {
        validationFailed: {
          title: "Falha na validação",
          description: "Os parâmetros da busca são inválidos.",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre para buscar conversas.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para buscar conversas.",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma conversa encontrada",
        },
        serverError: {
          title: "Erro no servidor",
          description: "O servidor encontrou um erro interno durante a busca.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito",
        },
      },
      success: {
        title: "Sucesso",
        description: "A busca foi concluída.",
      },
    },
  },
};
