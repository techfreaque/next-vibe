import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações de banco de dados",

  tag: "studio",
  post: {
    title: "Studio do banco de dados",
    titleShort: "Studio do banco",
    description:
      "Abra o Studio para gerenciar o banco de dados em uma interface visual",
    form: {
      title: "Configuração do Studio",
      description: "Configure os parâmetros do Studio do banco de dados",
    },
    response: {
      title: "Resposta do Studio",
      description: "Resultado da inicialização do Studio do banco de dados",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para acessar o Studio do banco de dados",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros do Studio inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor ao iniciar o Studio",
        detail: "O Drizzle Studio não iniciou após {{seconds}}s: {{error}}",
      },
      internal: {
        title: "Erro interno",
        description: "Não foi possível iniciar o Studio do banco de dados",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao iniciar o Studio",
      },
      network: {
        title: "Erro de rede",
        description: "Erro de rede ao iniciar o Studio",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Permissões insuficientes para acessar o Studio do banco de dados",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos do Studio não encontrados",
      },
      conflict: {
        title: "Conflito",
        description: "A porta do Studio está em conflito",
      },
    },
    success: {
      title: "Studio iniciado",
      description: "Studio do banco de dados iniciado",
    },
  },
  fields: {
    port: {
      title: "Porta",
      description: "Número da porta do Studio do banco de dados (1024-65535)",
    },
    openBrowser: {
      title: "Abrir navegador",
      description: "Abra o Studio automaticamente no navegador",
    },
    success: {
      title: "Status da operação",
    },
    url: {
      title: "URL do Studio",
    },
    portUsed: {
      title: "Porta usada",
    },
    output: {
      title: "Saída da inicialização",
    },
    duration: {
      title: "Tempo de inicialização",
    },
  },
};
