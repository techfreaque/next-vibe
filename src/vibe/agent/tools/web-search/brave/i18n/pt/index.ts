import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informações",
  get: {
    title: "Buscar na web",
    titleShort: "Brave Search",
    dynamicTitle: "Busca: {{query}}",
    description:
      "Pesquise na internet informações atuais, notícias, fatos ou eventos recentes. Use quando precisar de dados atualizados ou para checar fatos.",
    form: {
      title: "Parâmetros da busca",
      description: "Configure sua consulta na web",
    },
    submitButton: {
      label: "Buscar",
      loadingText: "Buscando...",
    },
    backButton: {
      label: "Voltar",
    },
    fields: {
      query: {
        title: "Consulta de busca",
        description:
          "Consulta clara e objetiva. Prefira palavras-chave em vez de perguntas longas.",
        placeholder: "Digite sua busca...",
      },
      maxResults: {
        title: "Máximo de resultados",
        description: "Número de resultados retornados (1-10)",
      },
      includeNews: {
        title: "Incluir notícias",
        description:
          "Inclui resultados de notícias sobre acontecimentos atuais",
      },
      freshness: {
        title: "Recência",
        description: "Filtra os resultados pela data de publicação",
        options: {
          day: "Último dia",
          week: "Última semana",
          month: "Último mês",
          year: "Último ano",
        },
      },
    },
    response: {
      success: {
        title: "Sucesso",
        description: "Indica se a busca foi concluída com sucesso",
      },
      message: {
        title: "Mensagem",
        description: "Mensagem de status sobre a busca",
      },
      query: {
        title: "Consulta",
        description: "Consulta de busca executada",
      },
      results: {
        title: "Resultados",
        description: "Lista de resultados da busca",
        result: "Resultado",
        item: {
          title: "Resultado da busca",
          description: "Resultado individual da busca",
          url: "URL",
          snippet: "Trecho",
          age: "Idade",
          source: "Fonte",
        },
      },
      cached: {
        title: "Em cache",
        description: "Indica se os resultados vieram do cache",
      },
      timestamp: {
        title: "Data e hora",
        description: "Quando a busca foi realizada",
      },
    },
    errors: {
      queryEmpty: {
        title: "Informe uma consulta de busca",
        description: "Digite o que você quer pesquisar",
      },
      queryTooLong: {
        title:
          "A consulta de busca é longa demais (máximo de {{maxLength}} caracteres)",
        description: "A consulta deve ter no máximo 400 caracteres",
      },
      timeout: {
        title: "Tempo esgotado na busca",
        description: "A busca demorou demais para responder",
      },
      searchFailed: {
        title: "Falha na busca",
        description: "Ocorreu um erro ao pesquisar",
      },
      validation: {
        title: "Busca inválida",
        description: "Confira os parâmetros da busca e tente novamente",
      },
      internal: {
        title: "Algo deu errado",
        description: "Não foi possível concluir sua busca. Tente novamente",
      },
      notConfigured: {
        title:
          "Chave de API do {{label}} não configurada. Adicione {{envKey}}=<sua-chave> ao seu arquivo .env. Obtenha sua chave em {{url}}",
        description: "Configure {{label}} para ativar a busca na web",
      },
    },
    success: {
      title: "Busca concluída",
      description: "A busca na web foi concluída com sucesso",
    },
  },
  tags: {
    search: "Busca",
    web: "Web",
    internet: "Internet",
  },
};
