import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestão de tarefas",

  errors: {
    cronTaskNotFound: "Tarefa cron não encontrada",
    repositoryInternalError: "Ocorreu um erro interno",
    fetchCronTaskHistoryDetail:
      "Não foi possível carregar o histórico da tarefa {{taskId}} (limite {{limit}}): {{error}}",
    fetchCronTaskHistoryAllDetail:
      "Não foi possível carregar o histórico de tarefas (limite {{limit}}): {{error}}",
  },

  enums: {
    taskScope: {
      enabled: "Somente tarefas ativadas",
      all: "Todas as tarefas, incluindo ocultas e desativadas",
    },
  },

  get: {
    tags: {
      tasks: "Tarefas",
      monitoring: "Monitoramento",
    },
    title: "Histórico de execução de tarefas",
    titleShort: "Histórico de tarefas",
    description: "Veja os registros históricos de execução das tarefas cron",
    fields: {
      taskScope: {
        label: "Escopo das tarefas",
        description: "Alinhar ao escopo de um relatório de saúde de tarefas.",
      },
      taskId: {
        label: "ID da tarefa",
        description: "Filtrar por ID específico da tarefa",
        placeholder: "Digite o ID da tarefa",
      },
      taskName: {
        label: "Nome da tarefa",
        description: "Filtrar por nome da tarefa (correspondência parcial)",
        placeholder: "Digite o nome da tarefa",
      },
      status: {
        label: "Status da execução",
        description: "Filtrar por status da execução",
        placeholder: "Selecione os status",
        options: {
          PENDING: "Pendente",
          SCHEDULED: "Agendada",
          RUNNING: "Em execução",
          COMPLETED: "Concluída",
          FAILED: "Falhou",
          ERROR: "Erro",
          TIMEOUT: "Tempo esgotado",
          SKIPPED: "Ignorada",
          CANCELLED: "Cancelada",
          STOPPED: "Parada",
          BLOCKED: "Bloqueada",
        },
      },
      priority: {
        label: "Prioridade da tarefa",
        description: "Filtrar por nível de prioridade da tarefa",
        placeholder: "Selecione as prioridades",
        options: {
          LOW: "Baixa",
          MEDIUM: "Média",
          HIGH: "Alta",
          CRITICAL: "Crítica",
        },
      },
      startDate: {
        label: "Data inicial",
        description: "Filtrar execuções após esta data",
      },
      endDate: {
        label: "Data final",
        description: "Filtrar execuções antes desta data",
      },
      limit: {
        label: "Limite de resultados",
        description: "Número máximo de resultados a retornar",
        placeholder: "50",
      },
      offset: {
        label: "Deslocamento de resultados",
        description: "Número de resultados a pular na paginação",
        placeholder: "0",
      },
    },
    response: {
      title: "Resposta do histórico de tarefas",
      description: "Dados históricos de execução das tarefas cron",
      executions: {
        title: "Registros de execução",
      },
      totalCount: {
        title: "Total",
      },
      hasMore: {
        title: "Tem mais resultados",
      },
      statusCounts: {
        title: "Contagens por status",
      },
      summary: {
        title: "Resumo das execuções",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de solicitação inválidos",
      },
      internal: {
        title: "Erro interno do servidor",
        description: "Falha ao carregar o histórico de tarefas",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não tem permissão para ver o histórico de tarefas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Tarefa ou registro de execução não encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao buscar o histórico de tarefas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "O acesso ao histórico de tarefas está bloqueado",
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
        titleChanges: "Alterações não salvas",
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Histórico carregado",
      description: "Histórico de execução de tarefas carregado com sucesso",
    },
    log: {
      fetchSuccess: "{{count}} registros de execução carregados com sucesso",
      fetchError: "Falha ao buscar o histórico de execução de tarefas",
    },
    request: {
      title: "Parâmetros da solicitação",
      description: "Filtrar o histórico de execução de tarefas",
    },
    unknownTask: "Tarefa desconhecida",
  },
  widget: {
    nothingNew: "Nada de novo, nada foi cobrado",
    standby: "Executada pelo servidor de reserva",
    runDetails: "Detalhes da execução",
    runId: "ID da execução",
    emptyFiltered:
      "Nenhuma execução corresponde a esta visão. Ajuste tarefa, status, prioridade ou datas.",
    emptyUnfiltered:
      "As execuções das tarefas aparecem aqui assim que começam.",
    title: "Histórico de execução de tarefas",
    loading: "Carregando histórico...",
    header: {
      tasks: "Tarefas",
      stats: "Estatísticas",
      pulse: "Pulso",
      refresh: "Atualizar",
    },
    summary: {
      total: "Execuções encontradas",
      successful: "Bem-sucedidas",
      failed: "Falharam",
      successRate: "Taxa de sucesso",
      avgDuration: "Duração média",
    },
    search: {
      placeholder: "Buscar tarefas...",
    },
    filter: {
      clearTaskScope: "Limpar escopo da tarefa",
      clear: "Limpar filtros",
      allTasks: "Todas as tarefas",
      allPriorities: "Todas as prioridades",
      taskHistory: "Histórico desta tarefa",
      all: "Todas",
      running: "Em execução",
      completed: "Concluídas",
      failed: "Falharam",
      timeout: "Tempo esgotado",
      cancelled: "Canceladas",
    },
    col: {
      taskName: "Nome da tarefa",
      status: "Status",
      duration: "Duração",
      started: "Iniciada",
      completed: "Concluída",
      environment: "Ambiente",
      error: "Erro",
    },
    empty: "Nenhum histórico de execução encontrado",
    result: "Resultado",
    error: {
      collapse: "Recolher erro",
      label: "Erro",
    },
    pagination: {
      info: "Página {{page}} de {{totalPages}} ({{total}} no total)",
      prev: "Anterior",
      next: "Próxima",
    },
  },
};
