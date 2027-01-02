import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento de tarefas",
  tags: {
    tasks: "Tarefas",
  },
  type: {
    cron: "Tarefa cron",
    side: "Tarefa auxiliar",
    task_runner: "Executor de tarefas",
  },
  priority: {
    critical: "Crítica",
    high: "Alta",
    medium: "Média",
    low: "Baixa",
    background: "Segundo plano",
    filter: {
      all: "Todas as prioridades",
      highAndAbove: "Alta e acima",
      mediumAndAbove: "Média e acima",
    },
  },
  status: {
    pending: "Pendente",
    running: "Em execução",
    completed: "Concluída",
    failed: "Falhou",
    timeout: "Tempo esgotado",
    cancelled: "Cancelada",
    skipped: "Ignorada",
    blocked: "Bloqueada",
    scheduled: "Agendada",
    stopped: "Parada",
    error: "Erro",
    filter: {
      all: "Todos os status",
      active: "Ativas",
      error: "Estados de erro",
    },
  },
  taskCategory: {
    development: "Desenvolvimento",
    build: "Build",
    watch: "Observação",
    generator: "Gerador",
    test: "Testes",
    maintenance: "Manutenção",
    database: "Banco de dados",
    system: "Sistema",
    monitoring: "Monitoramento",
    leadManagement: "Gestão de leads",
  },
  enabledFilter: {
    all: "Todas",
    enabled: "Ativadas",
    disabled: "Desativadas",
  },
  hiddenFilter: {
    visible: "Visíveis",
    hidden: "Ocultas",
    all: "Todas",
  },
  sort: {
    asc: "Crescente",
    desc: "Decrescente",
  },
  pulse: {
    health: {
      healthy: "Saudável",
      warning: "Aviso",
      critical: "Crítico",
      unknown: "Desconhecido",
    },
    execution: {
      success: "Sucesso",
      failure: "Falha",
      timeout: "Tempo esgotado",
      cancelled: "Cancelada",
      pending: "Pendente",
    },
  },
  cron: {
    frequency: {
      everyMinute: "a cada minuto",
      everyHour: "a cada hora",
      everyDays: "todo dia",
      hourly: "de hora em hora",
    },
    days: {
      sunday: "domingo",
      monday: "segunda-feira",
      tuesday: "terça-feira",
      wednesday: "quarta-feira",
      thursday: "quinta-feira",
      friday: "sexta-feira",
      saturday: "sábado",
    },
    common: {
      dailyAtMidnight: "todo dia à meia-noite",
      dailyAtNoon: "todo dia ao meio-dia",
      weeklyOnSunday: "toda semana aos domingos",
      monthlyOnFirst: "todo mês no dia 1º",
      everyFiveMinutes: "a cada 5 minutos",
      everyThreeMinutes: "a cada 3 minutos",
      everyOneMinutes: "a cada minuto",
      everyTenMinutes: "a cada 10 minutos",
      everyFifteenMinutes: "a cada 15 minutos",
      everyThirtyMinutes: "a cada 30 minutos",
    },
    patterns: {
      everyIntervalMinutes: "a cada {{interval}} minutos",
      everyIntervalMinutesStarting:
        "a cada {{interval}} minutos a partir do minuto {{start}}",
      atMinutes: "nos minutos {{minutes}}",
      fromMinuteToMinute: "do minuto {{from}} ao {{to}}",
      atMinute: "no minuto {{minute}}",
      everyIntervalHours: "a cada {{interval}} horas",
      everyIntervalHoursStarting:
        "a cada {{interval}} horas a partir da hora {{start}}",
      atHours: "às horas {{hours}}",
      fromHourToHour: "da hora {{from}} à {{to}}",
      atHour: "às {{hour}}",
    },
    calendar: {
      onDays: "nos dias {{days}}",
      onDay: "no dia {{day}}",
      inMonths: "em {{months}}",
      inMonth: "em {{month}}",
      onWeekdays: "em {{days}}",
      fromWeekdayToWeekday: "de {{start}} a {{end}}",
      onWeekday: "em {{day}}",
    },
    repeat: {
      join: ", ",
      every: {
        minutes: {
          one: "a cada minuto",
          few: "a cada {{count}} minutos",
          other: "a cada {{count}} minutos",
        },
        hours: {
          one: "a cada hora",
          few: "a cada {{count}} horas",
          other: "a cada {{count}} horas",
        },
        days: {
          one: "todos os dias",
          few: "a cada {{count}} dias",
          other: "a cada {{count}} dias",
        },
        weeks: {
          one: "toda semana",
          few: "a cada {{count}} semanas",
          other: "a cada {{count}} semanas",
        },
        months: {
          one: "todo mês",
          few: "a cada {{count}} meses",
          other: "a cada {{count}} meses",
        },
        years: {
          one: "todo ano",
          few: "a cada {{count}} anos",
          other: "a cada {{count}} anos",
        },
      },
      feminineWeekdays: "1,2,3,4,5",
      nth: {
        first: "primeiro",
        second: "segundo",
        third: "terceiro",
        fourth: "quarto",
        last: "último",
      },
      nthFeminine: {
        first: "primeira",
        second: "segunda",
        third: "terceira",
        fourth: "quarta",
        last: "última",
      },
      mondayToFriday: "de segunda a sexta-feira",
      onWeekdays: "{{days}}",
      onDay: "no dia {{days}}",
      onDays: "nos dias {{days}}",
      onDate: "em {{date}}",
      inMonth: "{{days}} de {{month}}",
      onLastDay: "no último dia",
      onNth: "{{nth}} {{weekday}} do mês",
      at: "às {{times}}",
      between: "entre {{from}} e {{to}}",
      from: "a partir de {{date}}",
      until: "até {{date}}",
    },
    field: {
      units: {
        minutes: {
          every: "A cada",
          one: "minuto",
          few: "minutos",
          other: "minutos",
        },
        hours: { every: "A cada", one: "hora", few: "horas", other: "horas" },
        days: { every: "A cada", one: "dia", few: "dias", other: "dias" },
        weeks: {
          every: "A cada",
          one: "semana",
          few: "semanas",
          other: "semanas",
        },
        months: { every: "A cada", one: "mês", few: "meses", other: "meses" },
        years: { every: "A cada", one: "ano", few: "anos", other: "anos" },
      },
      onWeekday: "no",
      onWeekdayFeminine: "na",
      onMonthDay: "no dia",
      onNth: "no",
      onNthFeminine: "na",
      at: "às",
      addTime: "Adicionar um horário",
      removeTime: "Remover este horário",
      severalDays: "Vários dias",
      lastDay: "último dia",
      allDay: "O dia todo",
      onlyBetween: "Só entre",
      and: "e",
      nextRun: "Próxima execução: {{time}}",
      nextRuns: "Próximas execuções",
      ended: "Não há mais execuções.",
      more: "Mais opções",
      less: "Menos opções",
      starts: "Primeiro dia",
      ends: "Último dia",
      noEnd: "Sem fim",
      openCron: "Digitar uma linha cron",
      closeCron: "Escolher em vez disso",
      cronLine: "Linha cron",
      cronHint:
        "Minuto, hora, dia, mês, dia da semana. A linha digitada está em {{zone}}.",
      cronInvalid:
        "Isto não é uma linha cron. Ela tem cinco campos, por exemplo 0 9 * * 1-5 para segunda a sexta às 09:00 {{zone}}.",
      tooOften:
        "Muito frequente: é preciso haver pelo menos {{minutes}} minutos entre duas execuções. Nada foi alterado.",
      minimum: "No máximo uma execução a cada {{minutes}} minutos.",
      shortMonths:
        "Pula os meses sem o dia {{day}}. Escolha “último dia” para rodar todo mês.",
    },
    timezone: "em {{timezone}}",
    time: {
      midnight: "meia-noite",
      noon: "meio-dia",
      hourAm: "{{hour}} AM",
      hourPm: "{{hour}} PM",
      hourMinuteAm: "{{hour}}:{{minute}} AM",
      hourMinutePm: "{{hour}}:{{minute}} PM",
    },
    weekdays: {
      sunday: "domingo",
      monday: "segunda-feira",
      tuesday: "terça-feira",
      wednesday: "quarta-feira",
      thursday: "quinta-feira",
      friday: "sexta-feira",
      saturday: "sábado",
    },
    months: {
      january: "janeiro",
      february: "fevereiro",
      march: "março",
      april: "abril",
      may: "maio",
      june: "junho",
      july: "julho",
      august: "agosto",
      september: "setembro",
      october: "outubro",
      november: "novembro",
      december: "dezembro",
    },
  },
  errors: {
    // Cron Tasks errors
    fetchCronTasks: "Não foi possível carregar as tarefas cron: {{error}}",
    createCronTask: "Não foi possível criar a tarefa cron",
    updateCronTask: "Não foi possível atualizar a tarefa cron",
    deleteCronTask: "Não foi possível excluir a tarefa cron",
    fetchCronTaskHistory:
      "Não foi possível carregar o histórico da tarefa cron",
    fetchCronTaskStats:
      "Não foi possível carregar as estatísticas das tarefas cron",
    fetchCronStatus: "Não foi possível obter o status do sistema cron",
    cronTaskNotFound: "Tarefa cron não encontrada",

    // Unified Runner errors
    startTaskRunner:
      "Não foi possível iniciar o executor de tarefas: {{error}}",
    stopTaskRunner: "Não foi possível parar o executor de tarefas",
    getTaskRunnerStatus:
      'Não foi possível obter o status do executor de tarefas: ação desconhecida "{{action}}"',
    executeCronTask: "Não foi possível executar a tarefa cron",

    // Pulse errors
    executePulse: "Não foi possível executar o Pulse",
    fetchPulseStatus: "Não foi possível obter o status do Pulse",
    pulseExecutionFailed: "A execução do Pulse falhou",
    pulseInternalError: "Erro interno no sistema Pulse",

    // Validation errors
    invalidTaskInput:
      "A entrada da tarefa não corresponde ao esquema de requisição do endpoint",
    invalidSchedule:
      'Isto não é um horário. Escreva uma linha cron como "0 9 * * 1-5" ou "every 2 weeks on sunday at 02:17".',
    endpointNotFound: "Endpoint não encontrado para o ID de rota informado",

    // Repository errors
    repositoryNotFound: "Recurso não encontrado",
    repositoryNotFoundDetail: "Nenhuma tarefa encontrada com o ID {{taskId}}",
    repositoryInternalError: "Ocorreu um erro interno",
    repositoryInternalErrorDetail: "Ocorreu um erro interno: {{error}}",
    repositoryGetTaskForbidden:
      "Você não tem permissão para visualizar a tarefa {{taskId}}",
    repositoryUpdateTaskForbidden:
      "Você não tem permissão para atualizar esta tarefa",
    repositoryUpdateTaskForbiddenDetail:
      "Você não tem permissão para atualizar a tarefa {{taskId}}",
    repositoryDeleteTaskForbidden:
      "Você não tem permissão para excluir a tarefa {{taskId}}",
  },
  common: {
    cronRepositoryTaskUpdateFailed:
      "Não foi possível atualizar a tarefa cron {{taskId}}: {{error}}",
    cronRepositoryTaskDeleteFailed:
      "Não foi possível excluir a tarefa cron {{taskId}}: {{error}}",
    cronRepositoryExecutionCreateFailed:
      "Não foi possível criar a execução da tarefa cron {{taskId}}: {{error}}",
    cronRepositoryExecutionUpdateFailed:
      "Não foi possível atualizar a execução da tarefa cron",
    cronRepositoryExecutionsFetchFailed:
      "Não foi possível carregar as execuções da tarefa cron",
    cronRepositoryRecentExecutionsFetchFailed:
      "Não foi possível carregar as execuções recentes da tarefa cron",
    cronRepositorySchedulesFetchFailed:
      "Não foi possível carregar os agendamentos das tarefas cron",
    cronRepositoryScheduleUpdateFailed:
      "Não foi possível atualizar o agendamento da tarefa cron",
    cronRepositoryStatisticsFetchFailed:
      "Não foi possível carregar as estatísticas das tarefas cron",
  },
  outputMode: {
    storeOnly: "Somente armazenar",
    notifyOnFailure: "Notificar em caso de falha",
    notifyAlways: "Notificar sempre",
  },
  dbHealthCheck: {
    name: "Verificação de saúde do banco de dados",
    description:
      "Verifica a saúde da conexão com o banco de dados a cada minuto",
  },
  pulseRunner: {
    name: "pulse-runner",
    description:
      "Aciona o repositório do Pulse uma vez por minuto para disparar tarefas agendadas",
  },
  devWatcher: {
    name: "dev-file-watcher",
    description:
      "Observa alterações em arquivos e dispara geradores no modo de desenvolvimento",
  },
  dbHealth: {
    tag: "Banco de dados",
    post: {
      title: "Verificação de saúde do sistema",
      titleShort: "Saúde do BD",
      description: "Verifique a saúde do banco de dados, da memória e do disco",
      container: {
        title: "Saúde do sistema",
        description:
          "Conectividade com o banco de dados, uso de memória e uso de disco",
      },
      response: {
        healthy: "Saudável",
        status: "Status",
        dbResponseMs: "Resposta do BD (ms)",
        memoryUsedPct: "Memória usada (%)",
        heapUsedMb: "Heap usado (MB)",
        rssMb: "RSS (MB)",
        diskUsedPct: "Disco usado (%)",
        uptimeHours: "Tempo ativo (horas)",
        warnings: "Avisos",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        server: {
          title: "Erro no servidor",
          description: "A verificação de saúde do banco de dados falhou",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de requisição inválidos",
        },
        systemAlert: "Sistema {{status}}: {{warnings}}",
      },
      success: {
        title: "BD saudável",
        description: "A conexão com o banco de dados está saudável",
      },
    },
  },
  completeTask: {
    post: {
      title: "Concluir tarefa",
      titleShort: "Concluir tarefa",
      description:
        "Marca uma tarefa em segundo plano como concluída. Chamada pelo agente de código ao finalizar trabalho assíncrono. O framework retoma o fluxo de IA em espera com o resultado.",
      fields: {
        taskId: {
          title: "ID da tarefa",
          description:
            "ID no banco de dados da tarefa cron a marcar como concluída.",
        },
        status: {
          title: "Status",
          description:
            "Status final: 'completed' para sucesso, 'failed' para falha, 'cancelled' para cancelamento.",
        },
        summary: {
          title: "Resumo",
          description:
            "Breve descrição do que foi realizado ou do motivo da falha.",
        },
        output: {
          title: "Dados de saída",
          description:
            "Payload estruturado opcional (pares chave-valor) anexado ao resultado da execução.",
        },
        completed: {
          title: "Concluída",
          description:
            "Indica se a tarefa foi marcada como concluída com sucesso.",
        },
        updatedAt: {
          title: "Atualizada em",
          description: "Data e hora em que o status da tarefa foi atualizado.",
        },
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID da tarefa ou valor de status inválido",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        internal: {
          title: "Falha ao concluir",
          description: "Não foi possível marcar a tarefa como concluída",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        notFound: {
          title: "Tarefa não encontrada",
          description: "Nenhuma tarefa encontrada com o ID informado",
        },
        network: {
          title: "Erro de rede",
          description:
            "Não foi possível enviar a conclusão para a instância remota",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Alterações não salvas detectadas",
        },
        conflict: {
          title: "Conflito",
          description: "A tarefa não está em um estado concluível",
        },
      },
      success: {
        title: "Tarefa concluída",
        description:
          "Tarefa marcada como concluída e fluxo de IA retomado com o resultado",
      },
    },
  },
  waitForTask: {
    post: {
      title: "Aguardar tarefa",
      titleShort: "Aguardar tarefa",
      description:
        "Aguarda uma tarefa pendente em segundo plano. Retorna o resultado imediatamente se já tiver terminado ou pausa o fluxo de IA até a conclusão (mecanismo wakeUp).",
      fields: {
        taskId: {
          title: "ID da tarefa",
          description: "ID da tarefa a aguardar.",
        },
        status: {
          title: "Status",
          description: "Status atual da tarefa.",
        },
        result: {
          title: "Resultado",
          description:
            "Payload de resultado da tarefa (presente após concluir).",
        },
        waiting: {
          title: "Aguardando",
          description:
            "Verdadeiro quando o fluxo está pausado aguardando a conclusão da tarefa.",
        },
        originalToolName: {
          title: "Ferramenta",
          description: "Ferramenta original que foi executada.",
        },
        originalArgs: {
          title: "Argumentos",
          description: "Argumentos de entrada originais da ferramenta.",
        },
      },
      widget: {
        noToolName: "Nenhum nome de ferramenta disponível.",
        resolving: "Resolvendo ferramenta...",
        unknownTool: "Ferramenta desconhecida: {{toolName}}",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "taskId inválido",
        },
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        internal: {
          title: "Erro interno",
          description: "Não foi possível registrar a espera na tarefa",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        notFound: {
          title: "Tarefa não encontrada",
          description: "Nenhuma tarefa encontrada com esse ID",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Alterações não salvas detectadas",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito",
        },
      },
      success: {
        title: "Resultado da tarefa pronto",
        description: "Tarefa concluída ou espera registrada",
      },
      status: {
        waiting: "Aguardando tarefa...",
        complete: "Tarefa concluída",
      },
    },
  },
  errorMonitor: {
    name: "error-monitor",
    description:
      "Analisa conversas de chat em busca de padrões de erro a cada 3 horas",
    tag: "Monitoramento",
    post: {
      title: "Monitor de erros",
      description:
        "Monitoramento de erros com foco em privacidade: busca padrões de erro nas mensagens sem ler o conteúdo",
      container: {
        title: "Resultados da varredura de erros",
        description: "Padrões de erro agregados das mensagens de chat",
      },
      response: {
        errorsFound: "Erros encontrados",
        threadsScanned: "Conversas analisadas",
        scanWindowFrom: "Início da janela de varredura",
        scanWindowTo: "Fim da janela de varredura",
        patternType: "Tipo de erro",
        patternCount: "Contagem",
        patternThreadIds: "IDs das conversas",
        patternModel: "Modelo",
        patternTool: "Ferramenta",
        patternFirstSeen: "Primeira ocorrência",
        patternLastSeen: "Última ocorrência",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
        },
        server: {
          title: "Erro no servidor",
          description: "A varredura de erros falhou",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de requisição inválidos",
        },
      },
      success: {
        title: "Varredura concluída",
        description: "Varredura de erros concluída com sucesso",
      },
    },
    cleanup: {
      name: "Limpeza de logs de erro",
      description:
        "Remove logs de erro com mais de 6 meses e limita o total de registros a 100 mil",
      post: {
        title: "Limpeza de logs de erro",
        titleShort: "Limpeza de logs",
        description:
          "Exclua registros antigos de log de erro (por tempo e por limite de linhas) para manter o banco de dados enxuto",
        container: {
          title: "Resultados da limpeza",
          description: "Quantidade de logs de erro excluídos",
        },
        response: {
          deletedCount: "Total excluído",
          deletedByTime: "Excluídos por tempo",
          deletedByCount: "Excluídos por limite de linhas",
          retentionDays: "Dias de retenção",
          maxRows: "Máximo de linhas",
        },
        success: {
          title: "Limpeza concluída",
          description: "Logs de erro antigos removidos com sucesso",
        },
      },
    },
  },
  csvProcessor: {
    description: "Processa importações de CSV em lotes",
  },
  imapSync: {
    description: "Sincroniza contas, pastas e mensagens IMAP automaticamente",
  },
  newsletterUnsubscribeSync: {
    description:
      "Sincroniza o status de leads para cancelamentos de inscrição na newsletter",
  },
  cronSystem: {
    history: {
      category: "Gerenciamento de tarefas",

      errors: {
        cronTaskNotFound: "Tarefa cron não encontrada",
        repositoryInternalError: "Ocorreu um erro interno",
        fetchCronTaskHistory:
          "Não foi possível carregar o histórico da tarefa cron",
      },

      get: {
        tags: {
          tasks: "Tarefas",
          monitoring: "Monitoramento",
        },
        title: "Histórico de execução de tarefas",
        description:
          "Consulte registros históricos de execução das tarefas cron",
        fields: {
          taskId: {
            label: "ID da tarefa",
            description: "Filtrar por ID de tarefa específico",
            placeholder: "Informe o ID da tarefa",
          },
          taskName: {
            label: "Nome da tarefa",
            description:
              "Filtrar pelo nome da tarefa (correspondência parcial)",
            placeholder: "Informe o nome da tarefa",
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
            description: "Filtrar pelo nível de prioridade da tarefa",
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
          title: "Resposta do histórico de tarefas",
          description: "Dados históricos de execução das tarefas cron",
          executions: {
            title: "Registros de execução",
          },
          totalCount: {
            title: "Contagem total",
          },
          hasMore: {
            title: "Há mais resultados",
          },
          statusCounts: {
            title: "Contagem por status",
          },
          summary: {
            title: "Resumo da execução",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros de requisição informados são inválidos",
          },
          internal: {
            title: "Erro interno no servidor",
            description: "Não foi possível carregar o histórico de tarefas",
          },
          unauthorized: {
            title: "Não autorizado",
            description:
              "Você não tem permissão para visualizar o histórico de tarefas",
          },
          notFound: {
            title: "Não encontrado",
            description: "Tarefa ou registro de execução não encontrado",
          },
          network: {
            title: "Erro de rede",
            description:
              "Ocorreu um erro de rede ao carregar o histórico de tarefas",
          },
          forbidden: {
            title: "Acesso negado",
            description: "O acesso ao histórico de tarefas foi negado",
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
          fetchSuccess:
            "{{count}} registros de execução carregados com sucesso",
          fetchError:
            "Não foi possível carregar o histórico de execução de tarefas",
        },
        request: {
          title: "Parâmetros da requisição",
          description: "Filtrar histórico de execução de tarefas",
        },
        unknownTask: "Tarefa desconhecida",
      },
      widget: {
        title: "Histórico de execução de tarefas",
        loading: "Carregando histórico...",
        header: {
          tasks: "Tarefas",
          stats: "Estatísticas",
          pulse: "Pulse",
          refresh: "Atualizar",
        },
        summary: {
          total: "Total",
          successful: "Bem-sucedidas",
          failed: "Com falha",
          successRate: "Taxa de sucesso",
          avgDuration: "Duração média",
        },
        search: {
          placeholder: "Buscar tarefas...",
        },
        filter: {
          all: "Todas",
          running: "Em execução",
          completed: "Concluídas",
          failed: "Com falha",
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
    },
    stats: {
      category: "Gerenciamento de tarefas",

      errors: {
        fetchCronTaskStats:
          "Não foi possível carregar as estatísticas das tarefas cron",
      },

      get: {
        title: "Obter estatísticas de tarefas cron",
        description:
          "Consulte estatísticas e métricas detalhadas das tarefas cron",
        tag: "Estatísticas cron",
        form: {
          title: "Consulta de estatísticas cron",
          description:
            "Configure os parâmetros para consultar estatísticas das tarefas cron",
        },
        fields: {
          period: {
            title: "Período",
            description: "Período de agregação das estatísticas",
          },
          type: {
            title: "Tipo de estatísticas",
            description: "Tipo de estatísticas a consultar",
          },
          taskId: {
            title: "ID da tarefa",
            description:
              "ID de tarefa específico opcional para filtrar as estatísticas",
          },
          limit: {
            title: "Limite de resultados",
            description: "Número máximo de resultados retornados",
          },
          timePeriod: {
            title: "Período",
          },
          dateRangePreset: {
            title: "Intervalo predefinido",
          },
          taskName: {
            title: "Nome da tarefa",
          },
          taskStatus: {
            title: "Status da tarefa",
          },
          taskPriority: {
            title: "Prioridade da tarefa",
          },
          healthStatus: {
            title: "Status de saúde",
          },
          minDuration: {
            title: "Duração mínima",
          },
          maxDuration: {
            title: "Duração máxima",
          },
          includeDisabled: {
            title: "Incluir desativadas",
          },
          includeSystemTasks: {
            title: "Incluir tarefas do sistema",
          },
          hasRecentFailures: {
            title: "Com falhas recentes",
          },
          hasTimeout: {
            title: "Com tempo esgotado",
          },
          search: {
            title: "Buscar",
          },
        },
        period: {
          hour: "Por hora",
          day: "Diário",
          week: "Semanal",
          month: "Mensal",
        },
        type: {
          overview: "Visão geral",
          performance: "Desempenho",
          errors: "Análise de erros",
          trends: "Análise de tendências",
        },
        response: {
          totalTasks: { title: "Total de tarefas" },
          executedTasks: { title: "Tarefas executadas" },
          successfulTasks: { title: "Tarefas bem-sucedidas" },
          failedTasks: { title: "Tarefas com falha" },
          averageExecutionTime: { title: "Tempo médio de execução (ms)" },
          totalExecutions: { title: "Total de execuções" },
          executionsLast24h: { title: "Execuções nas últimas 24h" },
          successRate: { title: "Taxa de sucesso (%)" },
          successfulExecutions: { title: "Execuções bem-sucedidas" },
          failedExecutions: { title: "Execuções com falha" },
          failureRate: { title: "Taxa de falha (%)" },
          avgExecutionTime: { title: "Tempo médio de execução (ms)" },
          minExecutionTime: { title: "Tempo mínimo de execução (ms)" },
          maxExecutionTime: { title: "Tempo máximo de execução (ms)" },
          medianExecutionTime: { title: "Tempo mediano de execução (ms)" },
          pendingExecutions: { title: "Execuções pendentes" },
          runningExecutions: { title: "Execuções em andamento" },
          activeTasks: { title: "Tarefas ativas" },
          systemStatus: { title: "Status do sistema" },
          uptime: { title: "Tempo ativo" },
          healthyTasks: { title: "Tarefas saudáveis" },
          degradedTasks: { title: "Tarefas degradadas" },
          systemLoad: { title: "Carga do sistema (%)" },
          queueSize: { title: "Tamanho da fila" },
        },
        errors: {
          server: {
            title: "Erro no servidor",
            description:
              "Ocorreu um erro interno no servidor ao consultar as estatísticas",
          },
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros informados são inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária para acessar as estatísticas",
          },
          forbidden: {
            title: "Acesso negado",
            description:
              "Permissões insuficientes para acessar as estatísticas",
          },
          notFound: {
            title: "Não encontrado",
            description:
              "Não foi possível encontrar as estatísticas solicitadas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito ao processar a requisição",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede ao consultar as estatísticas",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas que precisam ser resolvidas",
          },
        },
        success: {
          title: "Estatísticas carregadas",
          description: "Estatísticas das tarefas cron carregadas com sucesso",
        },
      },
      priority: {
        critical: "Crítica",
        high: "Alta",
        medium: "Média",
        low: "Baixa",
        background: "Segundo plano",
      },
      widget: {
        title: "Estatísticas cron",
        loading: "Carregando estatísticas...",
        viewTasks: "Tarefas",
        viewHistory: "Histórico",
        viewPulse: "Pulse",
        refresh: "Atualizar",
        totalTasks: "Total de tarefas",
        executedTasks: "Tarefas executadas",
        successfulTasks: "Bem-sucedidas",
        failedTasks: "Com falha",
        successRate: "Taxa de sucesso",
        avgDuration: "Duração média",
        overallSuccessRate: "Taxa de sucesso geral",
        activeTasks: "Tarefas ativas",
        runningExecutions: "Em execução",
        pendingExecutions: "Pendentes",
        healthyTasks: "Tarefas saudáveis",
        degradedTasks: "Tarefas degradadas",
        systemLoad: "Carga do sistema",
        queueSize: "Tamanho da fila",
        executionsLast24h: "Últimas 24h",
        tasksByStatus: "Tarefas por status",
        tasksByPriority: "Tarefas por prioridade",
        topPerforming: "Tarefas com melhor desempenho",
        problemTasks: "Tarefas com problemas",
        recentActivity: "Atividade recente",
        dailyStats: "Estatísticas diárias",
        systemStatus: {
          healthy: "Saudável",
          warning: "Aviso",
          critical: "Crítico",
          unknown: "Desconhecido",
        },
        uptime: "Tempo ativo",
        col: {
          rank: "#",
          taskName: "Nome da tarefa",
          executions: "Execuções",
          avgDuration: "Duração média",
          failures: "Falhas",
          failureRate: "Taxa de falha",
          date: "Data",
          successes: "Sucessos",
          uniqueTasks: "Tarefas únicas",
        },
      },
    },
    task: {
      category: "Sistema",
      tags: {
        cron: "Cron",
        scheduling: "Agendamento",
      },
      get: {
        title: "Consultar tarefa cron",
        description: "Consulte uma tarefa cron pelo ID",
        container: {
          title: "Detalhes da tarefa cron",
          description: "Veja os detalhes de uma tarefa cron específica",
        },
        fields: {
          id: {
            label: "ID da tarefa",
            description: "Identificador único da tarefa",
          },
        },
        response: {
          task: {
            title: "Tarefa",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "O ID de tarefa informado é inválido",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Você não tem autorização para visualizar esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Não foi possível encontrar a tarefa solicitada",
          },
          internal: {
            title: "Erro interno no servidor",
            description: "Ocorreu um erro ao consultar a tarefa",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para acessar esta tarefa",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito",
          },
        },
        success: {
          retrieved: {
            title: "Tarefa carregada",
            description: "Tarefa carregada com sucesso",
          },
        },
      },
      put: {
        title: "Atualizar tarefa cron",
        description: "Atualize uma tarefa cron existente",
        container: {
          title: "Atualizar tarefa cron",
          description: "Altere as configurações da tarefa",
        },
        fields: {
          id: {
            label: "ID da tarefa",
            description: "Identificador único da tarefa",
          },
          displayName: {
            label: "Nome de exibição",
            description: "Rótulo legível para esta tarefa",
            placeholder: "Informe o nome de exibição",
          },
          outputMode: {
            label: "Modo de saída",
            description: "Quando enviar notificações após a execução",
            placeholder: "Selecione o modo de saída",
          },
          description: {
            label: "Descrição",
            description: "Descrição da tarefa",
            placeholder: "Informe a descrição da tarefa",
          },
          schedule: {
            label: "Agendamento",
            description: "Expressão cron de agendamento",
            placeholder: "*/5 * * * *",
          },
          enabled: {
            label: "Ativada",
            description: "Indica se a tarefa está ativada",
          },
          priority: {
            label: "Prioridade",
            description: "Nível de prioridade da tarefa",
            placeholder: "Selecione a prioridade",
          },
          category: {
            label: "Categoria",
            description: "Categoria da tarefa",
            placeholder: "Selecione a categoria",
          },
          timeout: {
            label: "Tempo limite (ms)",
            description:
              "Tempo máximo de execução em milissegundos (ex.: 300000 = 5 minutos)",
            placeholder: "300000",
          },
          retries: {
            label: "Tentativas",
            description: "Número de novas tentativas em caso de falha",
            placeholder: "3",
          },
          retryAttempts: {
            label: "Tentativas de repetição",
            description: "Número de novas tentativas em caso de falha",
          },
          retryDelay: {
            label: "Intervalo entre tentativas (ms)",
            description:
              "Atraso entre tentativas em milissegundos (ex.: 5000 = 5 segundos)",
            placeholder: "5000",
          },
          taskInput: {
            label: "Entrada da tarefa",
            description: "Dados de entrada em JSON para a tarefa",
          },
          hidden: {
            label: "Oculta",
            description:
              "Oculta esta tarefa dos prompts de sistema da IA e das listas padrão de tarefas",
          },
          runOnce: {
            label: "Executar uma vez",
            description:
              "Executa esta tarefa uma única vez e depois a desativa",
          },
          targetInstance: {
            label: "Instância de destino",
            description:
              "ID da instância onde esta tarefa deve rodar. Deixe vazio para executar somente na instância local.",
            placeholder: "ex.: hermes, thea-prod",
          },
          lastExecutionStatus: {
            label: "Status da execução",
            description:
              "Substitui o último status de execução. Use para destravar uma tarefa presa em 'running'.",
            placeholder: "Selecione o status",
          },
        },
        response: {
          task: {
            title: "Tarefa atualizada",
          },
          success: {
            title: "Sucesso",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Os dados informados são inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Você não tem autorização para atualizar esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Não foi possível encontrar a tarefa para atualização",
          },
          internal: {
            title: "Erro interno no servidor",
            description: "Ocorreu um erro ao atualizar a tarefa",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para atualizar esta tarefa",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description: "Ocorreu um conflito ao atualizar a tarefa",
          },
        },
        submitButton: {
          label: "Salvar tarefa",
          loadingText: "Salvando...",
        },
        success: {
          updated: {
            title: "Tarefa atualizada",
            description: "Tarefa atualizada com sucesso",
          },
        },
      },
      delete: {
        title: "Excluir tarefa cron",
        description: "Exclua uma tarefa cron",
        container: {
          title: "Excluir tarefa cron",
          description: "Remova uma tarefa do sistema",
        },
        fields: {
          id: {
            label: "ID da tarefa",
            description: "Identificador único da tarefa a excluir",
          },
        },
        response: {
          success: {
            title: "Sucesso",
          },
          message: {
            title: "Mensagem",
          },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "O ID de tarefa informado é inválido",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Você não tem autorização para excluir esta tarefa",
          },
          notFound: {
            title: "Tarefa não encontrada",
            description: "Não foi possível encontrar a tarefa para exclusão",
          },
          internal: {
            title: "Erro interno no servidor",
            description: "Ocorreu um erro ao excluir a tarefa",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Você não tem permissão para excluir esta tarefa",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro desconhecido",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Você tem alterações não salvas",
          },
          conflict: {
            title: "Conflito",
            description:
              "Não foi possível excluir a tarefa devido a um conflito",
          },
        },
        success: {
          deleted: {
            title: "Tarefa excluída",
            description: "Tarefa excluída com sucesso",
          },
        },
      },
      priority: {
        critical: "Crítica",
        high: "Alta",
        medium: "Média",
        low: "Baixa",
        background: "Cron",
      },
      status: {
        pending: "Pendente",
        running: "Em execução",
        completed: "Concluída",
        failed: "Falhou",
        timeout: "Tempo esgotado",
        cancelled: "Cancelada",
        skipped: "Ignorada",
        blocked: "Bloqueada",
        scheduled: "Agendada",
        stopped: "Parada",
        error: "Erro",
      },
      taskCategory: {
        development: "Desenvolvimento",
        build: "Build",
        watch: "Observação",
        generator: "Gerador",
        test: "Testes",
        maintenance: "Manutenção",
        database: "Banco de dados",
        system: "Sistema",
        monitoring: "Monitoramento",
      },
      outputMode: {
        storeOnly: "Somente armazenar",
        notifyOnFailure: "Notificar em caso de falha",
        notifyAlways: "Notificar sempre",
      },
      widget: {
        notFound: "Tarefa não encontrada",
        never: "Nunca",
        history: "Histórico",
        edit: "Editar",
        delete: "Excluir",
        enabled: "Ativada",
        disabled: "Desativada",
        identity: "Identificação",
        id: "ID da tarefa",
        routeId: "ID da rota",
        displayName: "Nome de exibição",
        version: "Versão",
        category: "Categoria",
        priority: "Prioridade",
        schedule: "Agendamento",
        timezone: "Fuso horário",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
        owner: "Proprietário",
        ownerSystem: "Sistema",
        ownerUser: "Usuário",
        outputMode: "Modo de saída",
        outputModes: {
          storeOnly: "Somente armazenar",
          notifyOnFailure: "Notificar em caso de falha",
          notifyAlways: "Notificar sempre",
        },
        stats: {
          totalExecutions: "Total de execuções",
          successful: "Bem-sucedidas",
          errors: "Erros",
          successRate: "Taxa de sucesso",
        },
        timingSection: "Tempos",
        timing: {
          avgDuration: "Duração média",
          lastDuration: "Última duração",
          lastRun: "Última execução",
          nextRun: "Próxima execução",
          timeout: "Tempo limite",
          retries: "Tentativas",
          retryDelay: "Intervalo entre tentativas",
        },
        lastExecutionError: "Último erro",
        run: "Executar agora",
        runSuccess: "Tarefa executada com sucesso",
        running: "Executando...",
        refresh: "Atualizar",
        taskInput: {
          title: "Entrada da tarefa",
          loading: "Carregando definição do endpoint...",
          notFound: "Definição do endpoint não encontrada para esta tarefa",
          empty: "Nenhum parâmetro de entrada configurado",
          editTitle: "Parâmetros de entrada da tarefa",
          editDescription:
            "Configure os parâmetros de entrada para o endpoint desta tarefa",
        },
      },
    },
    tasks: {
      category: "Endpoint de API",
      tags: {
        tasks: "Tarefas",
        cron: "Cron",
        scheduling: "Agendamento",
      },
      errors: {
        fetchCronTasks: "Não foi possível carregar as tarefas cron",
        createCronTask: "Não foi possível criar a tarefa cron",
        invalidTaskInput:
          "A entrada da tarefa não corresponde ao esquema de requisição do endpoint",
        endpointNotFound: "Endpoint não encontrado para o ID de rota informado",
        targetInstanceForbidden:
          "Somente administradores podem definir a instância de destino das tarefas",
      },
      list: {
        columns: {
          createdAt: "Criada em",
          updatedAt: "Atualizada em",
        },
      },
      get: {
        title: "Listar tarefas cron",
        description: "Consulte a lista de tarefas cron com filtros opcionais",
        container: {
          title: "Lista de tarefas cron",
          description: "Filtre e visualize tarefas cron",
        },
        fields: {
          status: {
            label: "Status",
            description: "Filtrar por status da tarefa",
            placeholder: "Selecione o status...",
          },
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
          enabled: {
            label: "Status",
            description: "Filtrar por estado de ativação",
            placeholder: "Todas as tarefas",
          },
          hidden: {
            label: "Visibilidade",
            description: "Filtrar por visibilidade (padrão: somente visíveis)",
            placeholder: "Tarefas visíveis",
          },
          search: {
            label: "Busca",
            description:
              "Filtrar tarefas por nome, rota, descrição ou categoria",
            placeholder: "Buscar tarefas...",
          },
          sort: {
            label: "Ordenação",
            description: "Ordem de exibição da lista de tarefas",
          },
          limit: {
            label: "Limite",
            description: "Número máximo de tarefas retornadas",
          },
          offset: {
            label: "Deslocamento",
            description: "Número de tarefas a pular",
          },
        },
        response: {
          tasks: {
            title: "Tarefas",
          },
          task: {
            title: "Tarefa",
            description: "Informações individuais da tarefa",
            id: "ID da tarefa",
            name: "Nome da tarefa",
            taskDescription: "Descrição",
            schedule: "Agendamento",
            enabled: "Ativada",
            hidden: "Oculta",
            priority: "Prioridade",
            status: "Status",
            category: "Categoria",
            lastRun: "Última execução",
            nextRun: "Próxima execução",
            version: "Versão",
            timezone: "Fuso horário",
            timeout: "Tempo limite (ms)",
            retries: "Tentativas",
            retryDelay: "Intervalo entre tentativas (ms)",
            lastExecutedAt: "Última execução em",
            lastExecutionStatus: "Status da última execução",
            lastExecutionError: "Erro da última execução",
            lastExecutionDuration: "Duração da última execução (ms)",
            nextExecutionAt: "Próxima execução em",
            executionCount: "Contagem de execuções",
            successCount: "Contagem de sucessos",
            errorCount: "Contagem de erros",
            averageExecutionTime: "Tempo médio de execução (ms)",
            createdAt: "Criada em",
            updatedAt: "Atualizada em",
          },
          totalTasks: "Total de tarefas",
        },
        errors: {
          internal: {
            title: "Erro interno no servidor ao consultar as tarefas",
            description:
              "Ocorreu um erro inesperado ao carregar a lista de tarefas",
          },
          unauthorized: {
            title: "Acesso não autorizado à lista de tarefas",
            description:
              "Você não tem permissão para visualizar a lista de tarefas",
          },
          validation: {
            title: "Parâmetros de requisição inválidos",
            description: "Os parâmetros de requisição informados são inválidos",
          },
          forbidden: {
            title: "Acesso negado",
            description: "O acesso a este recurso foi negado",
          },
          notFound: {
            title: "Tarefas não encontradas",
            description:
              "Nenhuma tarefa foi encontrada com os critérios informados",
          },
          network: {
            title: "Erro de rede",
            description: "Ocorreu um erro de rede ao consultar as tarefas",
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
            description: "Ocorreu um conflito ao processar a requisição",
          },
        },
        success: {
          retrieved: {
            title: "Tarefas carregadas com sucesso",
            description: "A lista de tarefas foi carregada com sucesso",
          },
        },
      },
      post: {
        title: "Criar tarefa cron",
        description: "Crie uma nova tarefa cron",
        container: {
          title: "Criar tarefa",
          description: "Configure uma nova tarefa cron",
        },
        fields: {
          id: {
            label: "ID da tarefa",
            description:
              "Identificador único e estável para esta tarefa (ex.: 'db-health')",
            placeholder: "Informe o ID da tarefa...",
          },
          routeId: {
            label: "ID da rota",
            description:
              "Identificador do handler: nome da tarefa, alias do endpoint ou 'cron-steps'",
            placeholder: "Informe o ID da rota...",
          },
          displayName: {
            label: "Nome de exibição",
            description: "Rótulo legível para esta tarefa",
            placeholder: "Informe o nome de exibição...",
          },
          outputMode: {
            label: "Modo de saída",
            description: "Quando enviar notificações após a execução",
            placeholder: "Selecione o modo de saída...",
          },
          description: {
            label: "Descrição",
            description: "Descrição da tarefa",
            placeholder: "Informe a descrição...",
          },
          schedule: {
            label: "Agendamento",
            description: "Expressão cron de agendamento",
            placeholder: "*/5 * * * *",
          },
          priority: {
            label: "Prioridade",
            description: "Nível de prioridade da tarefa",
          },
          category: {
            label: "Categoria",
            description: "Categoria da tarefa",
          },
          enabled: {
            label: "Ativada",
            description: "Ativa ou desativa a tarefa",
          },
          hidden: {
            label: "Oculta",
            description:
              "Oculta esta tarefa dos prompts de sistema da IA e das listas padrão de tarefas",
          },
          timeout: {
            label: "Tempo limite (ms)",
            description: "Tempo máximo de execução em milissegundos",
          },
          retries: {
            label: "Tentativas",
            description: "Número de novas tentativas",
          },
          retryDelay: {
            label: "Intervalo entre tentativas (ms)",
            description: "Atraso entre tentativas em milissegundos",
          },
          taskInput: {
            label: "Entrada da tarefa",
            description: "Dados de entrada em JSON para a tarefa",
          },
          runOnce: {
            label: "Executar uma vez",
            description:
              "Executa esta tarefa uma única vez e depois a desativa",
          },
          targetInstance: {
            label: "Instância de destino",
            description:
              "ID da instância onde esta tarefa deve rodar (ex.: 'hermes', 'thea-prod'). Deixe vazio para executar somente na instância local.",
            placeholder: "Deixe vazio para executar só na instância local",
          },
        },
        response: {
          task: {
            title: "Tarefa criada",
          },
        },
        errors: {
          validation: {
            title: "Falha na validação",
            description: "Os dados informados para a tarefa são inválidos",
          },
          unauthorized: {
            title: "Não autorizado",
            description: "Você não tem permissão para criar tarefas",
          },
          internal: {
            title: "Erro interno",
            description: "Ocorreu um erro ao criar a tarefa",
          },
          forbidden: {
            title: "Acesso negado",
            description: "O acesso a este recurso foi negado",
          },
          conflict: {
            title: "Conflito",
            description: "Já existe uma tarefa com este nome",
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
            description: "O recurso solicitado não foi encontrado",
          },
          unsaved: {
            title: "Alterações não salvas",
            description: "Há alterações não salvas",
          },
        },
        success: {
          created: {
            title: "Tarefa criada",
            description: "A tarefa foi criada com sucesso",
          },
        },
      },
      widget: {
        title: "Tarefas cron",
        loading: "Carregando tarefas...",
        header: {
          stats: "Estatísticas",
          graphs: "Gráficos",
          history: "Histórico",
          queue: "Fila",
          refresh: "Atualizar",
          create: "Nova tarefa",
        },
        filter: {
          all: "Todas",
          running: "Em execução",
          completed: "Concluídas",
          failed: "Com falha",
          pending: "Pendentes",
          disabled: "Desativadas",
          allPriorities: "Todas as prioridades",
          allCategories: "Todas as categorias",
          visible: "Visíveis",
          hiddenOnly: "Ocultas",
          allTasks: "Todas as tarefas",
        },
        search: {
          placeholder: "Buscar tarefas...",
        },
        sort: {
          nameAsc: "Nome A-Z",
          nameDesc: "Nome Z-A",
          schedule: "Agendamento",
          lastRunNewest: "Última execução (mais recente)",
          executionsMost: "Mais execuções",
        },
        task: {
          executions: "Execuções:",
          lastRun: "Última execução:",
          never: "Nunca",
          nextRun: "Próxima execução:",
          notScheduled: "Não agendada",
          routeId: "ID da rota",
          hiddenBadge: "Oculta",
          owner: {
            system: "Sistema",
            user: "Usuário",
          },
          outputMode: {
            storeOnly: "Somente armazenar",
            notifyOnFailure: "Notificar em caso de falha",
            notifyAlways: "Notificar sempre",
          },
        },
        action: {
          view: "Ver detalhes",
          history: "Ver histórico",
          edit: "Editar tarefa",
          delete: "Excluir tarefa",
          runNow: "Executar agora",
        },
        bulk: {
          selected: "{count} selecionada(s)",
          selectAll: "Selecionar todas",
          clearSelection: "Limpar seleção",
          enable: "Ativar",
          disable: "Desativar",
          runNow: "Executar agora",
          delete: "Excluir",
          confirmDeleteTitle: "Excluir tarefas?",
          confirmDelete:
            "Excluir {count} tarefa(s)? Esta ação não pode ser desfeita.",
          cancel: "Cancelar",
          success: "{succeeded} concluída(s), {failed} com falha",
        },
        empty: {
          noTasks: "Nenhuma tarefa cron",
          noTasksDesc: "Crie sua primeira tarefa cron para começar",
          noMatches: "Nenhuma tarefa corresponde aos filtros",
          noMatchesDesc: "Tente ajustar sua busca ou os critérios de filtro",
          clearFilters: "Limpar filtros",
        },
      },
    },
    errors: {
      fetch_all_failed: "Não foi possível carregar as tarefas cron",
      fetch_by_id_failed: "Não foi possível consultar a tarefa cron pelo ID",
      fetch_by_name_failed:
        "Não foi possível consultar a tarefa cron pelo nome",
      create_failed: "Não foi possível criar a tarefa cron",
      update_failed: "Não foi possível atualizar a tarefa cron",
      delete_failed: "Não foi possível excluir a tarefa cron",
      not_found: "Tarefa cron não encontrada",
      execution_create_failed:
        "Não foi possível criar a execução da tarefa cron",
      execution_update_failed:
        "Não foi possível atualizar a execução da tarefa cron",
      execution_not_found: "Execução da tarefa cron não encontrada",
      executions_fetch_failed:
        "Não foi possível carregar as execuções da tarefa cron",
      recent_executions_fetch_failed:
        "Não foi possível carregar as execuções cron recentes",
      schedules_fetch_failed:
        "Não foi possível carregar os agendamentos das tarefas cron",
      schedule_update_failed:
        "Não foi possível atualizar o agendamento da tarefa cron",
      schedule_not_found: "Agendamento da tarefa cron não encontrado",
      statistics_fetch_failed:
        "Não foi possível carregar as estatísticas das tarefas cron",
    },
  },
  pulseSystem: {
    execute: {
      category: "Execução do Pulse",
      tags: {
        execute: "Executar",
      },
      post: {
        title: "Executar Pulse",
        description:
          "Execute o monitoramento de saúde do Pulse e dispare tarefas agendadas",
        container: {
          title: "Execução do Pulse",
          description:
            "Execute o monitoramento do Pulse e rode tarefas agendadas",
        },
        fields: {
          dryRun: {
            label: "Simulação (dry run)",
            description: "Executa uma simulação sem aplicar alterações reais",
          },
          taskNames: {
            label: "Nomes das tarefas",
            description: "Nomes de tarefas específicas a executar (opcional)",
          },
          force: {
            label: "Forçar execução",
            description:
              "Força a execução mesmo que as tarefas não estejam no horário",
          },
          success: {
            title: "Sucesso",
          },
          message: {
            title: "Mensagem",
          },
        },
        response: {
          pulseId: "ID do Pulse",
          executedAt: "Executado em",
          totalTasksDiscovered: "Total de tarefas descobertas",
          tasksDue: "Tarefas no horário",
          tasksExecuted: "Tarefas executadas",
          tasksSucceeded: "Tarefas bem-sucedidas",
          tasksFailed: "Tarefas com falha",
          tasksSkipped: "Tarefas ignoradas",
          totalExecutionTimeMs: "Tempo total de execução (ms)",
          errors: "Erros",
          summary: "Resumo da execução",
          results: "Resultados",
          resultsDescription: "Resultados da execução das tarefas",
          taskName: "Nome da tarefa",
          success: "Sucesso",
          duration: "Duração",
          message: "Mensagem",
          executionFailed: "A execução falhou",
          dryRunSuccess: "Simulação concluída com sucesso",
          executionSuccess: "Execução concluída com sucesso",
        },
        examples: {
          basic: {
            title: "Execução básica do Pulse",
          },
          dryRun: {
            title: "Execução simulada",
          },
          success: {
            title: "Execução bem-sucedida",
          },
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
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
            description: "Você não tem permissão para acessar este recurso",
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
            description: "Há alterações não salvas",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída com sucesso",
        },
      },
    },
    status: {
      category: "Status do Pulse",
      tags: {
        status: "Status",
      },
      get: {
        title: "Status do Pulse",
        description: "Consulte o status do monitoramento de saúde do Pulse",
        container: {
          title: "Status de saúde do Pulse",
          description:
            "Monitore a saúde e as estatísticas de execução do Pulse",
        },
        fields: {
          status: {
            title: "Status",
            label: "Status do Pulse",
            description: "Status atual de saúde do Pulse",
          },
          lastPulseAt: {
            title: "Último Pulse em",
            label: "Último Pulse",
            description: "Data e hora da última execução do Pulse",
          },
          successRate: {
            title: "Taxa de sucesso",
            label: "Taxa de sucesso",
            description: "Percentual de execuções bem-sucedidas do Pulse",
          },
          totalExecutions: {
            title: "Total de execuções",
            label: "Total de execuções",
            description: "Número total de execuções do Pulse",
          },
        },
        examples: {
          basic: {
            title: "Consulta básica de status",
          },
          success: {
            title: "Resposta de status bem-sucedida",
          },
        },
        errors: {
          unauthorized: {
            title: "Não autorizado",
            description: "Autenticação necessária",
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
            description: "Você não tem permissão para acessar este recurso",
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
            description: "Há alterações não salvas",
          },
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de requisição inválidos",
          },
        },
        success: {
          title: "Sucesso",
          description: "Operação concluída com sucesso",
        },
      },
    },
    history: {
      category: "Gerenciamento de tarefas",

      tags: {
        pulse: "Pulse",
        monitoring: "Monitoramento",
      },

      errors: {
        fetchCronTaskHistory:
          "Não foi possível carregar o histórico de execução do Pulse",
      },

      get: {
        title: "Histórico de execução do Pulse",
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
          totalCount: { title: "Contagem total" },
          hasMore: { title: "Há mais resultados" },
          summary: { title: "Resumo da execução" },
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Os parâmetros de requisição informados são inválidos",
          },
          network: {
            title: "Erro de rede",
            description:
              "Ocorreu um erro de rede ao carregar o histórico do Pulse",
          },
          unauthorized: {
            title: "Não autorizado",
            description:
              "Você não tem permissão para visualizar o histórico do Pulse",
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
          description: "Histórico de execução do Pulse carregado com sucesso",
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
        title: "Histórico do Pulse",
        empty: "Nenhuma execução do Pulse encontrada",
        details: "Detalhes",
        discovered: "{{count}} descobertas",
        due: "{{count}} no horário",
        succeeded: "{{count}} ok",
        failed: "{{count}} com falha",
        tasksExecuted: "Executadas",
        tasksSucceeded: "Bem-sucedidas",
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
    },
    success: {
      title: "Sucesso",
      description: "Pulse executado com sucesso",
      content: "Sucesso",
    },
    container: {
      title: "Contêiner do Pulse",
      description: "Descrição do contêiner do Pulse",
    },
  },
  unifiedRunner: {
    category: "Gerenciamento de tarefas",

    description:
      "Executa tarefas em segundo plano e gerencia tarefas auxiliares",
    common: {
      taskName: "Nome da tarefa",
      taskNamesDescription: "Nomes das tarefas para filtrar",
      detailed: "Detalhado",
      detailedDescription: "Incluir informações detalhadas",
      active: "Ativas",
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
          label: "Simulação (dry run)",
          description: "Executa uma simulação sem aplicar alterações reais",
        },
      },
      response: {
        success: "Operação bem-sucedida",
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
          title: "Não autorizado",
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
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para acessar este recurso",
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
          description: "Há alterações não salvas",
        },
        execution: {
          title: "Erro na execução da tarefa",
          description: "Não foi possível executar a tarefa",
        },
        taskAlreadyRunning: {
          title: "Tarefa já em execução",
          description: "A tarefa especificada já está em execução",
        },
        sideTaskExecution: {
          title: "Erro na execução da tarefa auxiliar",
          description: "Não foi possível executar a tarefa auxiliar",
        },
      },
      success: {
        title: "Sucesso",
        description: "Operação concluída com sucesso",
      },
    },
  },
};
