import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  pages: {
    error: {
      title: "Algo deu errado!",
      message: "Desculpe, aconteceu algo inesperado.",
      errorId: "ID do erro: {{id}}",
      error_message: "Erro: {{message}}",
      stackTrace: "Stack trace: {{stack}}",
      tryAgain: "Tentar de novo",
      backToHome: "Voltar ao início",
    },
    frame: {
      endpointNotFound: 'Endpoint "{{endpointId}}" não encontrado',
      endpointLoadFailed: "Não foi possível carregar o endpoint",
    },
    notFound: {
      title: "Página não encontrada",
      description: "A página que você procura não existe ou foi movida.",
      goBack: "Voltar",
      goHome: "Ir para o início",
    },
  },
  meta: {
    title: "404: página não encontrada",
    category: "Erro",
    description: "A página que você procura não existe",
    imageAlt: "404 não encontrada",
    keywords: "404, não encontrada, erro",
  },
  post: {
    title: "[...notFound]",
    description: "Endpoint [...notFound]",
    form: {
      title: "Configuração de [...notFound]",
      description: "Configure os parâmetros de [...notfound]",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta de [...notFound]",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso fazer login",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da requisição inválidos",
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
        title: "Acesso proibido",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída",
    },
  },
};
