import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    find_failed:
      "Não foi possível encontrar as funções do usuário {{userId}}: {{error}}",
    batch_find_failed:
      "Não foi possível consultar em lote as funções de {{count}} usuários: {{error}}",
    not_found: "A função {{role}} não foi encontrada para o usuário {{userId}}",
    lookup_failed:
      "Não foi possível consultar a função {{role}} do usuário {{userId}}: {{error}}",
    add_failed:
      "Não foi possível atribuir a função {{role}} ao usuário {{userId}}: {{error}}",
    no_data_returned: "O banco de dados não retornou dados",
    remove_failed:
      "Não foi possível remover a função {{role}} do usuário {{userId}}: {{error}}",
    check_failed:
      "Não foi possível verificar a função {{role}} do usuário {{userId}}: {{error}}",
    delete_failed:
      "Não foi possível excluir as funções do usuário {{userId}}: {{error}}",
    endpoint_not_created: "O endpoint de funções de usuário ainda não existe",
  },
  post: {
    title: "Funções de usuário",
    description: "Endpoint de funções de usuário",
    form: {
      title: "Configurar funções de usuário",
      description: "Defina os parâmetros de funções de usuário",
    },
    response: {
      title: "Resposta",
      description: "Dados retornados sobre as funções de usuário",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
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
      database_connection_failed: {
        title: "Falha na conexão com o banco de dados",
        description: "Não foi possível acessar o banco de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
  audience: {
    public: "Visitantes sem conta",
    customer: "Pessoas com login",
    partnerEmployee: "Equipe de parceiros",
    partnerAdmin: "Administradores de parceiros",
    admin: "Administradores",
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Administrador do parceiro",
      partnerEmployee: "Funcionário do parceiro",
      admin: "Administrador",
      cliOff: "CLI desativada",
      cliAuthBypass: "CLI sem verificação de autenticação",
      aiToolOff: "Ferramenta de IA desativada",
      aiAsksFirst: "A IA pergunta primeiro",
      webOff: "Web desativada",
      mcpOff: "MCP desativado",
      mcpVisible: "Visível no MCP",
      cronAllowed: "Permitido no cron",
      productionOff: "Produção desativada",
      skillOff: "Habilidade desativada",
    },
  },
};
