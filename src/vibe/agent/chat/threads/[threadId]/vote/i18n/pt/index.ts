import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Mensagens",
  },
  threadVote: {
    cast: "Votar no tópico",
    read: "Consultar os votos do tópico",
    up: "Votar a favor do tópico",
    down: "Votar contra o tópico",
    score: "Votos no tópico",
    combinedScore: "Votos no tópico + votos nas mensagens",
    signIn: "Entre na sua conta para votar nos tópicos",
    notFound: "Tópico não encontrado",
  },
  post: {
    threadId: {
      label: "ID da conversa",
    },
    vote: {
      label: "Voto",
      description: "Vote a favor, contra ou remova seu voto",
      options: {
        upvote: "Votar a favor",
        downvote: "Votar contra",
        remove: "Remover voto",
      },
    },
    response: {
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
        title: "Acesso não autorizado",
      },
      forbidden: {
        title: "Acesso negado",
        incognitoNotAllowed:
          "Não é possível acessar conversas anônimas no servidor",
      },
      notFound: {
        title: "Não encontrado",
      },
      server: {
        title: "Erro no servidor",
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
        description: "Houve um conflito ao registrar o voto",
      },
    },
    success: {
      title: "Voto registrado",
      description: "Seu voto foi registrado",
    },
  },
};
