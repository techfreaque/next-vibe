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
  post: {
    title: "Votar na mensagem",
    titleShort: "Votar na mensagem",
    description: "Vote a favor ou contra uma mensagem",
    container: {
      title: "Voto",
      description: "Registre seu voto nesta mensagem",
    },
    form: {
      title: "Votar na mensagem",
      description: "Vote a favor, contra ou remova seu voto",
    },
    threadId: {
      label: "ID da conversa",
      description: "ID da conversa que contém a mensagem",
    },
    messageId: {
      label: "ID da mensagem",
      description: "ID da mensagem na qual você quer votar",
    },
    rootFolderId: {
      label: "Pasta raiz",
      description: "Pasta raiz da conversa, usada para roteamento no cliente",
    },
    vote: {
      label: "Voto",
      description: "Vote a favor, contra ou remova seu voto",
      placeholder: "Selecione o tipo de voto…",
      options: {
        upvote: "Votar a favor",
        downvote: "Votar contra",
        remove: "Remover voto",
      },
    },
    response: {
      title: "Resultado da votação",
      description: "Contagem atualizada de votos",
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
        title: "Sua avaliação não foi salva",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para votar em mensagens",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para votar nesta mensagem",
        incognitoNotAllowed:
          "Não é possível acessar conversas anônimas no servidor",
      },
      notFound: {
        title: "Não encontrado",
        description: "Mensagem não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível registrar o voto",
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
