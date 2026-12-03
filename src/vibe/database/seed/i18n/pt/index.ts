import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",

  tag: "Carga inicial",
  post: {
    title: "Carregar dados iniciais",
    titleShort: "Carga inicial",
    description: "Preencha o banco de dados com os dados iniciais",
    form: {
      title: "Configuração da carga inicial",
      description: "Configure os parâmetros da carga inicial",
    },
    response: {
      title: "Resposta da carga inicial",
      description: "Resultado da carga de dados iniciais no banco",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para carregar dados iniciais no banco",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos para a carga inicial",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor durante a carga inicial",
        detail: "Falha na carga inicial do banco de dados. Detalhes: {{error}}",
      },
      internal: {
        title: "Erro interno",
        description: "Não foi possível fazer a carga inicial no banco de dados",
      },
      database: {
        title: "Erro no banco de dados",
        description:
          "Ocorreu um erro no banco de dados durante a carga inicial",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a carga inicial",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede durante a carga inicial",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Você não tem as permissões necessárias para carregar os dados iniciais",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos de carga inicial não encontrados",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados durante a carga inicial",
      },
    },
    success: {
      title: "Dados iniciais carregados",
      description: "A carga inicial no banco de dados terminou",
    },
  },
  fields: {
    environment: {
      title: "Ambiente",
      description: "Ambiente de destino da carga inicial (dev, test, prod)",
    },
    success: {
      title: "Status da carga",
    },
    seedsExecuted: {
      title: "Cargas executadas",
    },
    collections: {
      title: "Coleções da carga inicial",
      item: {
        title: "Coleção",
      },
      name: {
        title: "Nome da coleção",
      },
      status: {
        title: "Status",
      },
      recordsCreated: {
        title: "Registros criados",
      },
    },
    totalRecords: {
      title: "Total de registros",
    },
    duration: {
      title: "Duração (ms)",
    },
  },
};
