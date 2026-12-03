import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informações",
  get: {
    title: "Buscar com Kagi",
    titleShort: "Kagi Search",
    dynamicTitle: "Kagi: {{query}}",
    description:
      "Pesquise na internet ou receba respostas com IA usando o Kagi. O modo FastGPT traz respostas completas com fontes, enquanto o modo busca retorna resultados diretos.",
    form: {
      title: "Parâmetros da busca",
      description: "Configure sua consulta no Kagi",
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
        description: "Consulta ou pergunta clara e específica.",
        placeholder: "Digite sua busca...",
      },
      mode: {
        title: "Modo de busca",
        description:
          "Escolha entre respostas com IA (FastGPT) ou resultados diretos da busca",
        options: {
          fastgpt: "FastGPT (respostas com IA)",
          search: "Busca (resultados diretos)",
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
      output: {
        title: "Resposta",
        description: "Resposta gerada por IA pelo FastGPT",
      },
      query: {
        title: "Consulta",
        description: "Consulta de busca executada",
      },
      references: {
        title: "Referências",
        description: "Fontes e citações",
        reference: "Referência",
        item: {
          title: "Referência",
          description: "Referência de fonte com citação",
          url: "URL",
          snippet: "Trecho",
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
        description: "Configure {{label}} para ativar a busca no Kagi",
      },
    },
    success: {
      title: "Busca concluída",
      description: "A busca no Kagi foi concluída com sucesso",
    },
  },
  tags: {
    search: "Busca",
    web: "Web",
    ai: "IA",
  },
};
