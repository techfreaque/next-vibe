import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    missingUrlParam:
      "Falta o parâmetro de URL {{paramName}} para o endpoint {{endpoint}}",
    urlConstructionFailed: "Falha ao montar a URL: {{error}}",
    validationFailed: "Falha na validação: {{error}}",
    htmlResponseReceived:
      "A resposta de {{url}} veio em HTML, embora o aplicativo esperasse JSON (status {{status}}). Confira se o servidor da API está rodando e se o endpoint existe.",
    networkError: "Ocorreu um erro de rede: {{error}}",
    failedToLoadPage: "Não foi possível carregar a página",
  },
  generate: {
    post: {
      title: "Gerar arquivos de índice do Expo",
      titleShort: "Índices do Expo",
      description:
        "Gere adaptadores de compatibilidade do Expo Router para páginas do Next.js",
      response: {
        fields: {
          success: "Sucesso",
          created: "Arquivos criados",
          skipped: "Arquivos ignorados",
          errors: "Erros",
          message: "Mensagem",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Parâmetros da solicitação inválidos",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Você não tem autorização para executar esta ação",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro ao gerar os arquivos de índice",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para executar esta ação",
        },
        notFound: {
          title: "Não encontrado",
          description: "Diretório de origem não encontrado",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito",
        },
      },
      success: {
        title: "Sucesso",
        description:
          "Arquivos gerados: {{created}}. Arquivos ignorados: {{skipped}}. Erros: {{errors}}.",
      },
    },
  },
};
