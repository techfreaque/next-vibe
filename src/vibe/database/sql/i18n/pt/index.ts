import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",

  tag: "sql",
  post: {
    title: "Executar SQL",
    titleShort: "Executar SQL",
    description: "Execute consultas SQL no banco de dados",
    form: {
      title: "Configuração da consulta SQL",
      description: "Configure os parâmetros da consulta SQL",
    },
    response: {
      title: "Resposta da consulta",
      description: "Resultados da execução da consulta SQL",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para executar SQL",
      },
      validation: {
        title: "Erro de validação",
        description: "A consulta SQL ou seus parâmetros são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor durante a execução de SQL",
      },
      internal: {
        title: "Erro interno",
        description: "Não foi possível executar a consulta SQL",
      },
      database: {
        title: "Erro no banco de dados",
        description: "Ocorreu um erro no banco de dados durante a consulta",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a execução de SQL",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede durante a execução de SQL",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem as permissões necessárias para executar SQL",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos SQL não encontrados",
      },
      conflict: {
        title: "Conflito",
        description: "A consulta SQL gerou um conflito",
      },
    },
    success: {
      title: "Consulta executada",
      description: "A execução da consulta SQL terminou",
    },
  },
  fields: {
    query: {
      title: "Consulta SQL",
      description: "Consulta SQL a executar",
    },
    queryFile: {
      title: "Caminho do arquivo de consulta",
      description: "Caminho do arquivo SQL a executar",
      placeholder: "/path/to/query.sql",
    },
    dryRun: {
      title: "Simulação",
      description: "Confira a consulta sem executá-la",
    },
    verbose: {
      title: "Saída detalhada",
      description: "Mostre informações detalhadas da consulta",
    },
    limit: {
      title: "Limite de linhas",
      description: "Número máximo de linhas a retornar (1–1000)",
    },
    success: {
      title: "Status da execução",
    },
    output: {
      title: "Saída",
    },
    results: {
      title: "Resultados da consulta",
    },
    rowCount: {
      title: "Contagem de linhas",
    },
    hasMore: {
      title: "Há mais linhas",
      note: "Só aparecem as primeiras {{limit}} linhas. Há mais: aumente o limite de linhas (--limit) ou conte na consulta.",
    },
    queryType: {
      title: "Tipo de consulta",
    },
  },
};
