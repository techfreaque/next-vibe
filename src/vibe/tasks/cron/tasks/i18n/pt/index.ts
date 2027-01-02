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
    build: "Compilação",
    watch: "Monitoramento de arquivos",
    generator: "Geração",
    test: "Teste",
    maintenance: "Manutenção",
    database: "Banco de dados",
    system: "Sistema",
    monitoring: "Monitoramento",
    leadManagement: "Gestão de leads",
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
    stopped: "Interrompida",
    error: "Erro",
  },
  hiddenFilter: {
    visible: "Visível",
    hidden: "Oculta",
    all: "Todas",
  },
  enabledFilter: {
    all: "Todas",
    enabled: "Ativada",
    disabled: "Desativada",
  },
  outputMode: {
    storeOnly: "Só registrar",
    notifyOnFailure: "Avisar se falhar",
    notifyAlways: "Avisar sempre",
  },
  category: "Endpoint de API",
  tags: {
    tasks: "Tarefas",
    cron: "Cron",
    scheduling: "Agendamento",
  },
  errors: {
    fetchCronTasks: "Falha ao consultar as tarefas do cron",
    createCronTask: "Falha ao criar a tarefa do cron",
    invalidTaskInput:
      "Os dados de entrada da tarefa não seguem o esquema de solicitação do endpoint",
    invalidSchedule:
      'Isto não é um horário. Escreva uma linha cron como "0 9 * * 1-5" ou "every 2 weeks on sunday at 02:17".',
    endpointNotFound: "Nenhum endpoint encontrado com esse ID de rota",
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
    title: "Ver tarefas agendadas",
    titleShort: "Tarefas agendadas",
    description:
      "Confira quais tarefas estão agendadas e quando serão executadas",
    container: {
      title: "Tarefas agendadas",
      description:
        "Confira quais tarefas estão agendadas e quando serão executadas",
    },
    fields: {
      status: {
        label: "Status",
        description: "Filtre pelo status da tarefa",
        placeholder: "Selecione o status…",
      },
      priority: {
        label: "Prioridade",
        description: "Filtre pela prioridade da tarefa",
        placeholder: "Selecione a prioridade…",
      },
      category: {
        label: "Categoria",
        description: "Filtre pela categoria da tarefa",
        placeholder: "Selecione a categoria…",
      },
      enabled: {
        label: "Status",
        description: "Filtre por tarefas ativadas ou desativadas",
        placeholder: "Todas as tarefas",
      },
      hidden: {
        label: "Visibilidade",
        description:
          "Filtre pela visibilidade (por padrão, só as tarefas visíveis)",
        placeholder: "Tarefas visíveis",
      },
      search: {
        label: "Buscar",
        description:
          "Busque tarefas pelo nome, pela rota, pela descrição ou pela categoria",
        placeholder: "Buscar tarefas…",
      },
      sort: {
        label: "Ordenar",
        description: "Ordem da lista de tarefas",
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
        title: "Tarefas",
      },
      task: {
        title: "Tarefa",
        description: "Detalhes de uma tarefa",
        id: "ID da tarefa",
        shortId: "ID curto",
        routeId: "ID da rota",
        name: "Nome da tarefa",
        displayName: "Nome",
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
        taskInput: "Dados de entrada da tarefa",
        runOnce: "Executar uma vez",
        outputMode: "Modo de saída",
        owner: "Titular",
        notificationTargets: "Destinatários das notificações",
        lastExecutedAt: "Última execução em",
        lastExecutionStatus: "Status da última execução",
        lastExecutionError: "Erro da última execução",
        lastExecutionDuration: "Duração da última execução (ms)",
        nextExecutionAt: "Próxima execução em",
        executionCount: "Número de execuções",
        consecutiveFailures: "Falhas consecutivas",
        successCount: "Execuções bem-sucedidas",
        errorCount: "Número de erros",
        averageExecutionTime: "Tempo médio de execução (ms)",
        targetInstance: "Instância de destino",
        tags: "Etiquetas",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
      },
      totalTasks: "Total de tarefas",
    },
    errors: {
      internal: {
        title: "Um erro interno no servidor impediu a consulta às tarefas",
        description:
          "Um erro inesperado interrompeu a consulta à lista de tarefas",
      },
      unauthorized: {
        title: "Acesso à lista de tarefas não autorizado",
        description: "Você não tem permissão para ver a lista de tarefas",
      },
      validation: {
        title: "Parâmetros da solicitação inválidos",
        description: "Os parâmetros informados na solicitação são inválidos",
      },
      forbidden: {
        title: "Acesso proibido",
        description: "O acesso a este recurso é proibido",
      },
      notFound: {
        title: "Tarefas não encontradas",
        description: "Nenhuma tarefa corresponde aos critérios",
      },
      network: {
        title: "Erro de rede",
        description: "Um erro de rede interrompeu a consulta às tarefas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsaved: {
        title: "Alterações pendentes",
        description: "Há alterações pendentes que precisam de atenção",
      },
      conflict: {
        title: "Conflito",
        description: "Um conflito interrompeu a solicitação",
      },
    },
    success: {
      retrieved: {
        title: "Tarefas carregadas",
        description: "A lista de tarefas foi carregada",
      },
    },
  },
  post: {
    title: "Criar tarefa do cron",
    titleShort: "Criar tarefa",
    description: "Crie uma tarefa do cron",
    container: {
      title: "Criar tarefa",
      description: "Configure uma nova tarefa do cron",
    },
    fields: {
      id: {
        label: "Chave da tarefa",
        description: "Identificador fixo e único da tarefa (ex.: 'db-health')",
        placeholder: "Digite o ID da tarefa…",
      },
      routeId: {
        label: "Ação a executar",
        description: "Busque uma ação pelo nome ou pelo alias",
        placeholder: "Escolha uma ação",
      },
      displayName: {
        label: "Nome de exibição",
        description: "Nome que identifica a tarefa na interface",
        placeholder: "Digite o nome de exibição…",
      },
      outputMode: {
        label: "Modo de saída",
        description: "Quando enviar notificações após a execução",
        placeholder: "Selecione o modo de saída…",
      },
      description: {
        label: "Descrição",
        description: "Descrição da tarefa",
        placeholder: "Digite a descrição…",
      },
      schedule: {
        label: "Agendamento",
        description:
          'Quando roda: uma linha cron em UTC ou palavras em inglês: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Acrescente "in Europe/Vienna" para o fuso horário',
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
        description: "Ative ou desative a tarefa",
      },
      hidden: {
        label: "Oculta",
        description:
          "Oculte a tarefa dos prompts de sistema da IA e das listas padrão de tarefas",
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
        description: "Intervalo entre tentativas em milissegundos",
      },
      taskInput: {
        label: "Dados de entrada da tarefa",
        description: "Dados de entrada da tarefa em JSON",
        placeholder: '{ "dryRun": false }',
        invalidJson:
          "JSON inválido. Confira as aspas, as vírgulas e os delimitadores.",
        notObject:
          'Os dados de entrada da tarefa precisam ser um objeto JSON, como { "key": "value" }.',
      },
      runOnce: {
        label: "Executar uma vez",
        description: "Execute esta tarefa uma vez e desative-a em seguida",
      },
      targetInstance: {
        label: "Instância de destino",
        description:
          "ID da instância onde a tarefa deve rodar (ex.: 'hermes', 'thea-prod'). Deixe em branco para rodar só na instância hospedeira.",
        placeholder: "Deixe em branco para rodar só na instância hospedeira",
      },
    },
    response: {
      task: {
        title: "Tarefa criada",
        id: "ID da tarefa",
        shortId: "ID curto",
        routeId: "ID da rota",
        displayName: "Nome",
        taskDescription: "Descrição",
        version: "Versão",
        category: "Categoria",
        schedule: "Agendamento",
        timezone: "Fuso horário",
        enabled: "Ativada",
        hidden: "Oculta",
        priority: "Prioridade",
        timeout: "Tempo limite (ms)",
        retries: "Tentativas",
        retryDelay: "Intervalo entre tentativas (ms)",
        taskInput: "Dados de entrada da tarefa",
        runOnce: "Executar uma vez",
        outputMode: "Modo de saída",
        notificationTargets: "Destinatários das notificações",
        lastExecutedAt: "Última execução em",
        lastExecutionStatus: "Status da última execução",
        lastExecutionError: "Erro da última execução",
        lastExecutionDuration: "Duração da última execução (ms)",
        nextExecutionAt: "Próxima execução em",
        executionCount: "Número de execuções",
        successCount: "Execuções bem-sucedidas",
        errorCount: "Número de erros",
        averageExecutionTime: "Tempo médio de execução (ms)",
        consecutiveFailures: "Falhas consecutivas",
        targetInstance: "Instância de destino",
        tags: "Etiquetas",
        owner: "Titular",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
      },
    },
    errors: {
      validation: {
        title: "Falha na validação",
        description: "Os dados informados para a tarefa são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Você não tem permissão para criar tarefas",
      },
      internal: {
        title: "Erro interno",
        description: "Erro ao criar a tarefa",
      },
      forbidden: {
        title: "Acesso proibido",
        description: "O acesso a este recurso é proibido",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe uma tarefa com esse nome",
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
        title: "Alterações pendentes",
        description: "Há alterações pendentes",
      },
    },
    success: {
      created: {
        title: "Tarefa criada",
        description: "A tarefa foi criada",
      },
    },
  },
  widget: {
    pagination: {
      info: "Página {{page}} de {{totalPages}}",
      prev: "Anterior",
      next: "Próxima",
    },
    title: "Tarefas agendadas",
    resultCount: "Tarefas agendadas: {{count}}",
    loading: "Carregando tarefas…",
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
      completed: "Concluída",
      failed: "Falhou",
      pending: "Pendente",
      disabled: "Desativada",
      allPriorities: "Todas as prioridades",
      allCategories: "Todas as categorias",
      visible: "Visível",
      hiddenOnly: "Oculta",
      allTasks: "Todas as tarefas",
    },
    search: {
      placeholder: "Buscar tarefas…",
    },
    sort: {
      nameAsc: "Nome (A a Z)",
      nameDesc: "Nome (Z a A)",
      schedule: "Agendamento",
      lastRunNewest: "Última execução (mais recente)",
      executionsMost: "Mais execuções",
    },
    task: {
      runCount: "{{count}} execuções",
      successCount: "{{count}} com sucesso",
      failureCount: "{{count}} com falha",
      executions: "Execuções:",
      lastRun: "Última execução",
      lastSkip: "Última execução ignorada",
      skipReason: {
        credits: "Créditos insuficientes ou limite de orçamento atingido",
        nothingNew: "Nada novo para processar",
        coalesced: "Já havia um envio pendente",
      },
      never: "Nunca",
      nextRun: "Próxima execução:",
      notScheduled: "Sem agendamento",
      routeId: "ID da rota",
      hiddenBadge: "Oculta",
      owner: {
        system: "Sistema",
        user: "Usuário",
      },
      outputMode: {
        storeOnly: "Só registrar",
        notifyOnFailure: "Avisar se falhar",
        notifyAlways: "Avisar sempre",
      },
    },
    action: {
      select: "Selecionar {{task}}",
      view: "Ver detalhes",
      history: "Ver histórico",
      edit: "Editar tarefa",
      delete: "Excluir tarefa",
      runNow: "Executar agora",
    },
    bulk: {
      selected: "Seleção: {count}",
      selectAll: "Selecionar esta página",
      clearSelection: "Limpar seleção",
      enable: "Ativar",
      disable: "Desativar",
      runNow: "Executar agora",
      delete: "Excluir",
      confirmDeleteTitle: "Excluir tarefas?",
      confirmDelete:
        "Quer excluir {count} tarefa(s)? Essa ação é irreversível.",
      cancel: "Cancelar",
      success: "{{succeeded}} com sucesso, {{failed}} com falha",
    },
    empty: {
      noTasks: "Nenhuma tarefa do cron",
      noTasksDesc: "Crie sua primeira tarefa do cron",
      noMatches: "Nenhuma tarefa corresponde aos filtros",
      noMatchesDesc: "Ajuste a busca ou os filtros",
      clearFilters: "Limpar filtros",
    },
    create: {
      created: "Tarefa criada",
      route: "Rota",
      schedule: "Agendamento",
      nextRun: "Próxima execução",
      notScheduled: "Sem agendamento",
      owner: "Titular",
      ownerSystem: "Sistema",
      ownerYou: "Você",
      ownerUser: "Usuário {{id}}",
      enabled: "Ativada",
      disabled: "Desativada",
      taskInput: "Dados de entrada da tarefa",
      noInput: "Sem dados de entrada. A rota usa os valores padrão.",
      openTask: "Abrir tarefa",
    },
  },
};
