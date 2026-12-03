import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",
  tag: "Banco de dados",
  post: {
    title: "Testar conexão com o banco de dados",
    titleShort: "Testar conexão com o banco",
    description: "Verifique a conexão e o funcionamento do banco de dados",
    form: {
      title: "Configuração do teste de conexão",
      description: "Configure os parâmetros do teste de conexão",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta ao teste de conexão",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description:
          "Entre na sua conta para acessar as operações do banco de dados",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos no teste de conexão",
      },
      server: {
        title: "Erro no servidor",
        description:
          "Erro interno do servidor ao testar a conexão com o banco de dados",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante o teste de conexão",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede ao conectar ao banco de dados",
        detail:
          "Falha no teste de conexão com o banco de dados. Detalhes: {{error}}",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem as permissões necessárias",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso do banco de dados não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados durante a operação",
      },
    },
    success: {
      title: "Teste de conexão concluído",
      description: "Conexão com o banco de dados estabelecida",
    },
  },
  fields: {
    silent: {
      title: "Modo silencioso",
      description: "Teste a conexão sem exibir mensagens de saída",
    },
    keepConnectionOpen: {
      title: "Manter conexão aberta",
      description:
        "Mantenha a conexão com o banco de dados aberta após o teste",
    },
    success: {
      title: "Status do teste",
      content: "Sucesso",
    },
    isAccessible: {
      title: "Acesso ao banco de dados",
      content: "Acessível",
    },
    output: {
      title: "Mensagem de saída",
      content: "Saída",
    },
    connectionInfo: {
      title: "Dados da conexão",
      totalConnections: {
        content: "Total de conexões",
      },
      idleConnections: {
        content: "Conexões ociosas",
      },
      waitingClients: {
        content: "Clientes em espera",
      },
    },
  },
  status: {
    success: "Sucesso",
    failed: "Falha",
    timeout: "Tempo limite excedido",
    error: "Erro",
  },
  connectionType: {
    primary: "Primária",
    replica: "Réplica",
    cache: "Cache",
  },
};
