import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Importação de dados",
  tags: {
    leads: "Leads",
    management: "Gerenciamento",
  },

  post: {
    title: "Repetir tarefa de importação",
    titleShort: "Tentar importar de novo",
    description: "Execute de novo uma tarefa de importação que falhou",
    jobId: {
      label: "ID da tarefa",
      description: "ID da tarefa de importação que você quer repetir",
    },
    form: {
      title: "Repetir tarefa de importação",
      description: "Tente importar de novo",
    },
    response: {
      title: "Resultado da nova tentativa",
      description: "Resultado da nova tentativa de importação",
      success: {
        content: "Status da operação",
      },
      message: {
        content: "Mensagem da nova tentativa",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da tarefa é inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você precisa entrar para tentar importar de novo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para repetir esta tarefa",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "Nenhuma tarefa de importação encontrada com esse ID",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao tentar executar a tarefa de novo",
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
        title: "Conflito ao tentar de novo",
        description: "A tarefa já está em andamento",
      },
    },
    success: {
      title: "Sucesso",
      description: "A tarefa de importação foi executada de novo",
    },
  },
  widget: {
    title: "Repetir tarefa de importação",
    successMessage: "Nova tentativa de importação iniciada",
  },
};
