import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    historyFailed: "Rodadas de tarefas com falha",
    historySuccessful: "Rodadas de tarefas com sucesso",
    historyTotal: "Todos os pulsos",
  },
  category: "Gerenciamento de tarefas",

  tags: {
    pulse: "Pulse",
    monitoring: "Monitoramento",
  },

  errors: {
    fetchCronTaskHistory:
      "Não foi possível carregar o histórico de execuções do Pulse",
  },

  get: {
    title: "Histórico de execuções do Pulse",
    titleShort: "Histórico do Pulse",
    description: "Consulte os ciclos históricos de execução do Pulse",
    fields: {
      startDate: {
        label: "Data inicial",
        description: "Filtrar ciclos do Pulse após esta data",
      },
      endDate: {
        label: "Data final",
        description: "Filtrar ciclos do Pulse antes desta data",
      },
      status: {
        label: "Status",
        description: "Filtrar por status da execução",
        placeholder: "Todos os status",
      },
      limit: {
        label: "Limite de resultados",
        description: "Número máximo de resultados retornados",
        placeholder: "50",
      },
      offset: {
        label: "Deslocamento de resultados",
        description: "Número de resultados a pular na paginação",
        placeholder: "0",
      },
    },
    response: {
      executions: { title: "Execuções do Pulse" },
      totalCount: { title: "Total de registros" },
      hasMore: { title: "Há mais resultados" },
      summary: { title: "Resumo da execução" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Os parâmetros de requisição informados são inválidos",
      },
      network: {
        title: "Erro de conexão",
        description: "Ocorreu um erro de rede ao carregar o histórico do Pulse",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Você não tem permissão para ver o histórico do Pulse",
      },
      forbidden: {
        title: "Acesso negado",
        description: "O acesso ao histórico do Pulse foi negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Registro de execução do Pulse não encontrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Histórico carregado",
      description: "Histórico de execuções do Pulse carregado com sucesso",
    },
  },
  pulse: {
    execution: {
      success: "Sucesso",
      failure: "Falha",
      timeout: "Tempo esgotado",
      cancelled: "Cancelada",
      pending: "Pendente",
    },
  },
  widget: {
    taskNameUnavailable: "Nome da tarefa indisponível",
    title: "Histórico do Pulse",
    empty: "Nenhuma execução do Pulse encontrada",
    details: "Detalhes",
    discovered: "{{count}} encontradas",
    due: "{{count}} pendentes",
    succeeded: "{{count}} ok",
    failed: "{{count}} com falha",
    tasksExecuted: "Executadas",
    tasksSucceeded: "Concluídas",
    tasksFailed: "Com falha",
    tasksSkipped: "Ignoradas",
    header: {
      cronHistory: "Histórico cron",
      stats: "Estatísticas",
      refresh: "Atualizar",
    },
    summary: {
      total: "Total",
      successful: "Bem-sucedidas",
      failed: "Com falha",
      successRate: "Taxa de sucesso",
      avgDuration: "Duração média",
    },
    filter: {
      all: "Todas",
      success: "Sucesso",
      failure: "Com falha",
      timeout: "Tempo esgotado",
    },
    pagination: {
      info: "Página {{page}} de {{totalPages}} ({{total}} no total)",
      prev: "Anterior",
      next: "Próxima",
    },
  },
};
