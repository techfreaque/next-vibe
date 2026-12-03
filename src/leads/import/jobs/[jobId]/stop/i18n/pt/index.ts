import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Importação de dados",
  tags: {
    leads: "Leads",
    management: "Gerenciamento",
  },

  post: {
    title: "Interromper tarefa de importação",
    titleShort: "Interromper importação",
    description: "Interrompa uma tarefa de importação em andamento",
    jobId: {
      label: "ID da tarefa",
      description: "ID da tarefa de importação que você quer interromper",
    },
    form: {
      title: "Interromper tarefa de importação",
      description: "Interrompa a importação em andamento",
    },
    response: {
      title: "Resultado da interrupção",
      description: "Resultado da interrupção da importação",
      success: {
        content: "Status da operação",
      },
      message: {
        content: "Mensagem da interrupção",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da tarefa é inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para interromper tarefas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para interromper esta tarefa",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "Nenhuma tarefa de importação encontrada com esse ID",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao interromper a tarefa",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito ao interromper",
        description: "Só é possível interromper tarefas em andamento",
      },
    },
    success: {
      title: "Sucesso",
      description: "A tarefa de importação foi interrompida",
    },
  },
  widget: {
    title: "Interromper tarefa de importação",
    successMessage: "Tarefa interrompida",
  },
};
