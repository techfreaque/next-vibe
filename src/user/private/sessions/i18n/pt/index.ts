import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  widget: {
    intro:
      "Todos os dispositivos conectados à sua conta. Encerre qualquer acesso que você não reconheça.",
    revokeFailed:
      "Não foi possível desconectar esse dispositivo. Tente novamente.",
    back: "Voltar",
    loading: "Carregando sessões…",
    empty: "Nenhuma sessão ativa",
    emptyHint: "Uma sessão é criada toda vez que você entra na conta",
    browserSession: "Sessão no navegador",
    revoke: "Desconectar",
    revoking: "Desconectando…",
    currentSession: "Atual",
    created: "Criada",
    expires: "Expira",
    never: "Nunca",
  },

  list: {
    title: "Dispositivos conectados",
    titleShort: "Minhas sessões",
    description: "Listar todas as sessões ativas da sua conta",
    tag: "Sessões",
    response: {
      sessions: "Sessões",
    },
    success: {
      title: "Sessões carregadas",
      description: "Suas sessões ativas foram carregadas",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
        detail: "Não foi possível carregar suas sessões: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
    },
  },
  create: {
    title: "Criar token de sessão",
    titleShort: "Criar token",
    description: "Crie um token de sessão nomeado para acesso programático",
    tag: "Sessões",
    form: {
      name: "Nome do token",
      namePlaceholder: "ex.: Meu bot de agente",
    },
    response: {
      token: "Token",
      id: "ID da sessão",
      name: "Nome",
      message: "Copie este token agora: ele não será exibido novamente",
    },
    success: {
      title: "Sessão criada",
      description: "Seu token de sessão foi criado",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
        detail: "Não foi possível criar o token de sessão: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
    },
  },
  revoke: {
    title: "Revogar sessão",
    titleShort: "Revogar sessão",
    description: "Revogar um token de sessão pelo ID",
    tag: "Sessões",
    response: {
      message: "Sessão revogada",
    },
    success: {
      title: "Sessão revogada",
      description: "A sessão foi revogada",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno no servidor",
        detail: "Não foi possível revogar a sessão: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrada",
        description: "Sessão não encontrada",
        detail: "Nenhuma sessão com o ID {{sessionId}} pertence à sua conta",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
    },
  },
};
