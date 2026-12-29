import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    background: "Segundo plano",
  },
  taskCategory: {
    development: "Desenvolvimento",
    build: "Build",
    watch: "Monitor",
    generator: "Gerador",
    test: "Testes",
    maintenance: "Manutenção",
    database: "Banco de dados",
    system: "Sistema",
    monitoring: "Monitoramento",
    leadManagement: "Gestão de leads",
  },
  hiddenFilter: {
    visible: "Visíveis",
    hidden: "Ocultas",
    all: "Todas",
  },
  category: "Endpoint de API",
  tags: {
    tasks: "Tarefas",
    cron: "Cron",
    scheduling: "Agendamento",
    queue: "Fila",
  },
  errors: {
    fetchQueue: "Falha ao buscar a fila de tarefas",
  },
  get: {
    title: "Fila de tarefas",
    titleShort: "Fila de tarefas",
    description:
      "Veja a fila de próximas execuções de tarefas ordenada pela próxima execução",
    fields: {
      priority: {
        label: "Prioridade",
        description: "Filtrar por prioridade da tarefa",
        placeholder: "Selecione a prioridade...",
      },
      category: {
        label: "Categoria",
        description: "Filtrar por categoria da tarefa",
        placeholder: "Selecione a categoria...",
      },
      hidden: {
        label: "Visibilidade",
        description:
          "Incluir tarefas ocultas (padrão: todas as tarefas, inclusive ocultas)",
        placeholder: "Todas as tarefas",
      },
      search: {
        label: "Buscar",
        description: "Filtrar tarefas por nome, rota ou categoria",
        placeholder: "Buscar na fila...",
      },
      limit: {
        label: "Limite",
        description: "Número máximo de tarefas a retornar",
      },
      offset: {
        label: "Deslocamento",
        description: "Número de tarefas a pular",
      },
    },
    response: {
      tasks: {
        title: "Tarefas na fila",
      },
      task: {
        title: "Tarefa",
        description: "Informações individuais da tarefa",
        id: "ID da tarefa",
        routeId: "ID da rota",
        displayName: "Nome",
        taskDescription: "Descrição",
        schedule: "Agenda",
        enabled: "Ativada",
        hidden: "Oculta",
        priority: "Prioridade",
        status: "Status",
        category: "Categoria",
        version: "Versão",
        timezone: "Fuso horário",
        timeout: "Timeout (ms)",
        retries: "Tentativas",
        retryDelay: "Intervalo entre tentativas (ms)",
        lastExecutedAt: "Última execução em",
        lastExecutionStatus: "Status da última execução",
        lastExecutionError: "Erro da última execução",
        lastExecutionDuration: "Duração da última execução (ms)",
        nextExecutionAt: "Próxima execução em",
        executionCount: "Total de execuções",
        consecutiveFailures: "Falhas consecutivas",
        successCount: "Execuções bem-sucedidas",
        errorCount: "Execuções com erro",
        averageExecutionTime: "Tempo médio de execução (ms)",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
        userId: "ID do usuário",
        outputMode: "Modo de saída",
        owner: "Responsável",
        shortId: "ID curto",
        taskInput: "Entrada da tarefa",
        runOnce: "Executar uma vez",
        notificationTargets: "Destinos de notificação",
        targetInstance: "Instância de destino",
        tags: "Tags",
      },
      totalTasks: "Total de tarefas",
    },
    errors: {
      internal: {
        title: "Erro interno do servidor ao buscar a fila",
        description: "Ocorreu um erro inesperado ao buscar a fila de tarefas",
      },
      unauthorized: {
        title: "Acesso não autorizado à fila de tarefas",
        description: "Você não tem permissão para ver a fila de tarefas",
      },
      validation: {
        title: "Parâmetros de solicitação inválidos",
        description: "Os parâmetros fornecidos são inválidos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "O acesso a este recurso está bloqueado",
      },
      notFound: {
        title: "Fila não encontrada",
        description: "Nenhuma tarefa foi encontrada na fila",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao buscar a fila",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações não salvas",
        description: "Há alterações não salvas que precisam ser resolvidas",
      },
      conflict: {
        title: "Erro de conflito",
        description: "Ocorreu um conflito ao processar a solicitação",
      },
    },
    success: {
      retrieved: {
        title: "Fila carregada com sucesso",
        description: "A fila de tarefas foi carregada com sucesso",
      },
    },
  },
  widget: {
    title: "Fila de tarefas",
    loading: "Carregando fila...",
    header: {
      tasks: "Todas as tarefas",
      history: "Histórico",
      stats: "Estatísticas",
      create: "Nova tarefa",
      refresh: "Atualizar",
    },
    filter: {
      visible: "Visíveis",
      hiddenOnly: "Ocultas",
      allTasks: "Todas as tarefas",
      allPriorities: "Todas as prioridades",
      allCategories: "Todas as categorias",
    },
    search: {
      placeholder: "Buscar na fila...",
    },
    queue: {
      manual: "Só manualmente",
      created: "Criada {{age}}",
      late: "{{duration}} de atraso",
      average: "Média de {{duration}}",
      nextRun: "Próxima execução",
      lastRun: "Última execução",
      never: "Nunca",
      notScheduled: "Não agendada",
      hiddenBadge: "Oculta",
      owner: {
        system: "Sistema",
        user: "Usuário",
      },
    },
    action: {
      view: "Ver detalhes",
      history: "Ver histórico",
      edit: "Editar tarefa",
      run: "Executar agora",
    },
    bulk: {
      confirmDisable:
        "Estas tarefas sairão da fila e deixarão de ser executadas nos horários agendados. Podes reativá-las em «Todas as tarefas».",
      confirmRun:
        "Estas tarefas serão executadas agora. Consulta os resultados no histórico.",
      selected: "{count} selecionada(s)",
      selectAll: "Selecionar esta página",
      selectTask: "Selecionar {{name}}",
      clearSelection: "Limpar seleção",
      enable: "Ativar",
      disable: "Desativar",
      runNow: "Executar agora",
      delete: "Excluir",
      confirmDeleteTitle: "Excluir tarefas?",
      confirmDelete:
        "Ao eliminar estas tarefas, eliminas também o histórico de execuções. Esta ação é irreversível.",
      cancel: "Cancelar",
      success: "{{succeeded}} concluídas, {{failed}} falharam",
    },
    empty: {
      noTasks: "A fila está vazia",
      noTasksDesc:
        "As tarefas ativas aparecem aqui, incluindo as executadas manualmente.",
      noMatches: "Nenhuma tarefa corresponde aos seus filtros",
      noMatchesDesc: "Tente ajustar os critérios de busca ou filtro",
      clearFilters: "Limpar filtros",
    },
  },
};
