import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    failedToLoadBrowserIdentity:
      "Não foi possível carregar a identidade do navegador. Atualize a página.",
  },
  meta: {
    title: "Criar conta: {{appName}}",
    description:
      "Crie sua conta no {{appName}} e converse com modelos de IA mainstream e sem censura no mesmo chat. Créditos grátis incluídos.",
    category: "Autenticação",
    imageAlt: "Criar conta no {{appName}}",
    keywords: "criar conta, cadastro, registro, {{appName}}",
    ogTitle: "Crie sua conta no {{appName}}",
    ogDescription:
      "Entre para o {{appName}} e converse hoje mesmo com modelos de IA mainstream e sem censura",
    twitterTitle: "Crie sua conta no {{appName}}",
    twitterDescription: "Crie sua conta e comece a conversar no {{appName}}",
  },
  post: {
    title: "Cadastro",
    description: "Endpoint de cadastro",
    form: {
      title: "Configuração de cadastro",
      description: "Configure os parâmetros de cadastro",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta do cadastro",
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
