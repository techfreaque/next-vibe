import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    sessionErrorReason: {
      noTokenInCookies: "Nenhum token nos cookies",
    },
  },
  errors: {
    session_not_found: "Nenhuma sessão encontrada para o token {{token}}",
    session_token_missing: "Nenhum token de sessão encontrado ({{reason}})",
    session_lookup_failed: "Falha ao consultar a sessão {{token}}: {{error}}",
    current_session_failed: "Falha ao ler a sessão atual: {{error}}",
    expired_sessions_delete_failed:
      "Não foi possível excluir as sessões expiradas",
    session_creation_failed:
      "Não foi possível criar uma sessão para o usuário {{userId}}",
    session_creation_database_error:
      "Erro de banco de dados ao criar a sessão do usuário {{userId}}: {{error}}",
    user_sessions_delete_failed:
      "Falha ao excluir a sessão {{sessionId}}: {{error}}",
    expired: "A sessão expirou em {{expiresAt}}",
  },
  post: {
    title: "Sessão",
    description: "Endpoint da sessão",
    form: {
      title: "Configuração da sessão",
      description: "Configure os parâmetros da sessão",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta da sessão",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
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
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
};
