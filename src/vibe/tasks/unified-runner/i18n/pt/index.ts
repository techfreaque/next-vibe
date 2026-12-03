import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento de tarefas",

  description: "Executa tarefas em segundo plano e gerencia tarefas auxiliares",
  common: {
    taskName: "Nome da tarefa",
    taskNamesDescription: "Nomes das tarefas para filtrar",
    detailed: "Detalhado",
    detailedDescription: "Incluir informações detalhadas",
    active: "Ativo",
    total: "Total",
    uptime: "Tempo ativo",
    id: "ID",
    status: "Status",
    lastRun: "Última execução",
    nextRun: "Próxima execução",
    schedule: "Agendamento",
  },
  post: {
    title: "Executor unificado de tarefas",
    titleShort: "Executor de tarefas",
    description:
      "Gerencie o executor unificado para tarefas em segundo plano e tarefas auxiliares",
    container: {
      title: "Gerenciamento do executor unificado de tarefas",
      description:
        "Controle o executor unificado que gerencia tarefas em segundo plano e tarefas auxiliares",
    },
    fields: {
      action: {
        label: "Ação",
        description: "Ação a executar no executor de tarefas",
        options: {
          start: "Iniciar executor",
          stop: "Parar executor",
          status: "Consultar status",
          restart: "Reiniciar executor",
        },
      },
      taskFilter: {
        label: "Filtro de tarefas",
        description: "Filtrar tarefas por tipo",
        options: {
          all: "Todas as tarefas",
          cron: "Somente tarefas cron",
          side: "Somente tarefas auxiliares",
        },
      },
      dryRun: {
        label: "Simulação",
        description: "Executa uma simulação sem aplicar alterações reais",
      },
    },
    response: {
      success: "Sucesso da operação",
      actionResult: "Resultado da ação",
      message: "Mensagem de resposta",
      timestamp: "Data e hora",
    },
    reasons: {
      previousInstanceRunning: "A instância anterior ainda está em execução",
    },
    messages: {
      taskSkipped: "A tarefa foi ignorada",
      taskCompleted: "Tarefa concluída com sucesso",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de requisição inválidos",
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
        title: "Erro de conexão",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      execution: {
        title: "Erro na execução da tarefa",
        description: "Não foi possível executar a tarefa",
      },
      taskAlreadyRunning: {
        title: "Tarefa já em execução",
        description: "A tarefa informada já está em execução",
      },
      sideTaskExecution: {
        title: "Erro na execução de tarefa auxiliar",
        description: "Não foi possível executar a tarefa auxiliar",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
    },
  },
};
