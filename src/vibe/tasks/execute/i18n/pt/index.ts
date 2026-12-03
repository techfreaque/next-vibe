import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Execução de tarefas",
  tags: {
    execute: "Executar",
  },
  errors: {
    executeTask: "Não foi possível executar a tarefa",
    forbidden: "Você não tem permissão para executar esta tarefa",
    alreadyRunning: "A tarefa já está em execução",
    notFound: "Tarefa {{taskId}} não encontrada",
  },
  post: {
    title: "Executar tarefa",
    titleShort: "Executar tarefa",
    description:
      "Execute uma tarefa pelo ID e aguarde o resultado na mesma chamada",
    container: {
      title: "Execução da tarefa",
      description: "Execute uma tarefa específica e aguarde o resultado",
    },
    fields: {
      taskId: {
        label: "Chave da tarefa",
        description: "ID da tarefa a executar",
      },
      success: {
        title: "Sucesso",
      },
      message: {
        title: "Mensagem",
      },
    },
    response: {
      taskId: "ID da tarefa",
      taskName: "Nome da tarefa",
      executedAt: "Data da execução",
      duration: "Duração (ms)",
      status: "Status",
      output: "Saída",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      internal: {
        title: "Erro interno",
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
        title: "Acesso negado",
        description: "Você não tem permissão para executar esta tarefa",
      },
      notFound: {
        title: "Não encontrado",
        description: "Tarefa não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "A tarefa já está em execução",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
    },
    submitButton: {
      label: "Executar tarefa",
      loadingText: "Executando...",
    },
    success: {
      title: "Sucesso",
      description: "Tarefa executada",
    },
  },
};
