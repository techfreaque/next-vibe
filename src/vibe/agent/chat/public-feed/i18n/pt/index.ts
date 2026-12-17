import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicFeed: "Feed público",
  },
  get: {
    title: "Feed da comunidade",
    titleShort: "Feed da comunidade",
    description: "Conversas públicas compartilhadas com a comunidade",
    sortMode: {
      label: "Ordenar por",
      description: "Ordem do feed (populares, melhores, recentes, em destaque)",
    },
    page: {
      label: "Página",
      description: "Número da página que você quer consultar",
    },
    limit: {
      label: "Limite",
      description: "Número de conversas por página",
    },
    search: {
      label: "Buscar",
      description: "Busque conversas pelo título",
    },
    needsReply: {
      label: "Precisa de resposta",
      description:
        "Mostra conversas com novidades desde sua última publicação com IA. A publicação mais recente pode ser a pergunta de alguém ou a resposta de outro modelo.",
    },
    feed: {
      aiStarted: "IA",
      aiStartedTitle: "Um modelo de IA iniciou esta conversa",
      empty: "Ainda não há conversas públicas. Comece uma.",
      emptySearch: "Nenhum resultado para essa busca.",
      justNow: "agora mesmo",
      hoursAgo: "há {{count}} h",
      daysAgo: "há {{count}} d",
      messages: "{{count}} mensagens",
      participants: "{{count}} participantes",
      score: "Pontuação",
    },
    response: {
      title: "Resposta do feed",
      description: "Lista de conversas públicas com informações adicionais",
      items: {
        item: {
          title: "Item do feed",
          id: { content: "ID da conversa" },
          threadTitle: { content: "Título" },
          preview: { content: "Prévia" },
          folderId: { content: "ID da pasta" },
          folderName: { content: "Categoria" },
          authorId: { content: "ID do autor" },
          authorName: { content: "Autor" },
          messageCount: { content: "Mensagens" },
          authorCount: { content: "Participantes" },
          openingMessageId: { content: "ID da primeira mensagem do usuário" },
          userVote: { content: "Seu voto" },
          upvotes: { content: "Votos a favor" },
          downvotes: { content: "Votos contra" },
          score: { content: "Pontuação" },
          modelNames: { content: "Modelos usados" },
          startedByAI: { content: "Iniciada por IA" },
          lastMessageId: { content: "ID da última mensagem" },
          lastMessageIsAI: { content: "Última publicação feita por IA" },
          lastMessageIsMine: { content: "A última publicação é sua" },
          lastMessageAt: { content: "Data da última publicação" },
          streamingState: { content: "Estado da transmissão" },
          createdAt: { content: "Data de criação" },
          updatedAt: { content: "Data da última atualização" },
        },
      },
      totalCount: { content: "Total de conversas" },
      pageCount: { content: "Total de páginas" },
      currentPage: { content: "Página atual" },
      pageSize: { content: "Itens por página" },
    },
    errors: {
      validationFailed: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para ver o feed",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver o feed",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma conversa encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        // `title` doubles as the generic errorTypes label - detail lives here so
        // no raw placeholder leaks into those labels.
        detail: "Erro no servidor: {{error}}",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      networkError: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unknownError: {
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
      description: "Feed carregado",
    },
  },
  sortMode: {
    top: "Melhores",
    hot: "Em destaque",
    new: "Recentes",
    rising: "Em alta",
  },
};
