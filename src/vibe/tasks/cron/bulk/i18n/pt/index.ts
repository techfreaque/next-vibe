import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Endpoint da API",
  tags: {
    tasks: "Tarefas",
    cron: "Cron",
    bulk: "Em lote",
  },
  post: {
    title: "Ação em lote nas tarefas",
    titleShort: "Tarefas em lote",
    description:
      "Exclua, ative, desative ou execute várias tarefas cron de uma vez",
    fields: {
      ids: {
        label: "IDs das tarefas",
        description: "IDs das tarefas às quais a ação se aplica",
      },
      action: {
        label: "Ação",
        description: "Ação a aplicar às tarefas selecionadas",
        options: {
          delete: "Excluir",
          enable: "Ativar",
          disable: "Desativar",
          run: "Executar agora",
        },
      },
      succeeded: {
        label: "Processadas",
        description: "Número de tarefas processadas sem erros",
      },
      failed: {
        label: "Falhas",
        description: "Número de tarefas que falharam no processamento",
      },
      errors: {
        label: "Erros",
        description: "Lista de erros por tarefa",
      },
    },
    errors: {
      fetchFailed:
        "Não foi possível obter os IDs das tarefas para a ação em lote",
      validation: {
        title: "Falha na validação",
        description: "Os dados da ação em lote são inválidos",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não tem permissão para executar ações em lote",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro ao executar a ação em lote",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem acesso a este recurso",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao processar a ação em lote",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não foi possível encontrar uma ou mais tarefas",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      completed: {
        title: "Ação em lote concluída",
        description: "A ação em lote foi aplicada às tarefas selecionadas",
      },
    },
  },
};
