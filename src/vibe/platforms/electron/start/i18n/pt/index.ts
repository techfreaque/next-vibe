import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Electron",
  tags: {
    electronStart: "Inicialização do Electron",
  },
  post: {
    title: "Iniciar o aplicativo Electron",
    titleShort: "Iniciar Electron",
    description:
      "Compile main/preload e abra a janela do Electron no modo de desenvolvimento, sem empacotar o aplicativo",
    form: {
      title: "Configuração de inicialização do Electron",
      description: "Configure como o aplicativo Electron será iniciado",
    },
    response: {
      title: "Resposta",
      description: "Dados da resposta de inicialização",
    },
    fields: {
      port: {
        title: "Porta",
        description: "Porta em que o servidor vibe roda (padrão: 3000)",
      },
      vibeStart: {
        title: "Executar vibe start",
        description:
          "Execute vibe start em segundo plano antes de abrir a janela",
      },
      success: {
        title: "Sucesso",
      },
      output: {
        title: "Saída",
      },
      duration: {
        title: "Duração (ms)",
      },
      errors: {
        title: "Erros",
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        compileFailed: "Falha na compilação do Electron: {{error}}",
        startFailed: "Falha ao iniciar o Electron: {{error}}",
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
    },
    success: {
      title: "Sucesso",
      description: "Aplicativo Electron iniciado",
    },
  },
};
