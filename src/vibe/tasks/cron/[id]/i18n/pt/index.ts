import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    cron: "Cron",
    scheduling: "Agendamento",
  },
  get: {
    title: "Consultar tarefa cron",
    titleShort: "Tarefa cron",
    description: "Recupera uma tarefa cron específica pelo ID",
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
        id: "ID da tarefa",
        shortId: "ID curto",
        routeId: "ID da rota",
        displayName: "Nome de exibição",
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
        taskInput: "Entrada da tarefa",
        runOnce: "Executar uma vez",
        outputMode: "Modo de saída",
        notificationTargets: "Destinos de notificação",
        lastExecutedAt: "Última execução",
        lastExecutionStatus: "Status da última execução",
        lastExecutionError: "Erro da última execução",
        lastExecutionDuration: "Duração da última execução (ms)",
        nextExecutionAt: "Próxima execução",
        executionCount: "Total de execuções",
        successCount: "Execuções com sucesso",
        errorCount: "Execuções com erro",
        averageExecutionTime: "Tempo médio de execução (ms)",
        consecutiveFailures: "Falhas consecutivas",
        targetInstance: "Instância de destino",
        tags: "Tags",
        owner: "Responsável",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
      },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "O ID da tarefa informado é inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não tem autorização para ver esta tarefa",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "A tarefa solicitada não foi encontrada",
      },
      internal: {
        title: "Erro interno do servidor",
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
    titleShort: "Atualizar tarefa",
    description: "Atualiza uma tarefa cron existente",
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
        placeholder: "Digite o nome de exibição",
      },
      outputMode: {
        label: "Modo de saída",
        description: "Quando enviar notificações após a execução",
        placeholder: "Selecione o modo de saída",
      },
      description: {
        label: "Descrição",
        description: "Descrição da tarefa",
        placeholder: "Digite a descrição da tarefa",
      },
      schedule: {
        label: "Agendamento",
        description:
          'Quando roda: uma linha cron em UTC ou palavras em inglês: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Acrescente "in Europe/Vienna" para o fuso horário',
        placeholder: "*/5 * * * *",
      },
      enabled: {
        label: "Ativada",
        description: "Define se a tarefa está ativada",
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
          "Intervalo entre tentativas em milissegundos (ex.: 5000 = 5 segundos)",
        placeholder: "5000",
      },
      taskInput: {
        label: "Entrada da tarefa",
        description: "Dados de entrada em JSON para a tarefa",
        invalidJson: "JSON inválido. Confira aspas, vírgulas e chaves.",
        notObject:
          'A entrada da tarefa precisa ser um objeto JSON, como { "key": "value" }.',
      },
      hidden: {
        label: "Oculta",
        description:
          "Oculta esta tarefa dos prompts de sistema da IA e das listagens padrão",
      },
      runOnce: {
        label: "Executar uma vez",
        description: "Executa esta tarefa apenas uma vez e depois a desativa",
      },
      targetInstance: {
        label: "Instância de destino",
        description:
          "ID da instância onde esta tarefa deve rodar. Deixe em branco para rodar apenas na instância atual.",
        placeholder: "ex.: hermes, thea-prod",
      },
      lastExecutionStatus: {
        label: "Status da execução",
        description:
          "Substitui o status da última execução. Use para destravar uma tarefa presa em 'running'.",
        placeholder: "Selecione o status",
      },
    },
    response: {
      task: {
        title: "Tarefa atualizada",
        id: "ID da tarefa",
        shortId: "ID curto",
        routeId: "ID da rota",
        displayName: "Nome de exibição",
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
        taskInput: "Entrada da tarefa",
        runOnce: "Executar uma vez",
        outputMode: "Modo de saída",
        notificationTargets: "Destinos de notificação",
        lastExecutedAt: "Última execução",
        lastExecutionStatus: "Status da última execução",
        lastExecutionError: "Erro da última execução",
        lastExecutionDuration: "Duração da última execução (ms)",
        nextExecutionAt: "Próxima execução",
        executionCount: "Total de execuções",
        successCount: "Execuções com sucesso",
        errorCount: "Execuções com erro",
        averageExecutionTime: "Tempo médio de execução (ms)",
        consecutiveFailures: "Falhas consecutivas",
        targetInstance: "Instância de destino",
        tags: "Tags",
        owner: "Responsável",
        createdAt: "Criada em",
        updatedAt: "Atualizada em",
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
        description: "A tarefa a atualizar não foi encontrada",
      },
      internal: {
        title: "Erro interno do servidor",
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
    titleShort: "Excluir tarefa",
    description: "Exclui uma tarefa cron",
    container: {
      title: "Excluir tarefa cron",
      description: "Remove uma tarefa do sistema",
    },
    fields: {
      id: {
        label: "Chave da tarefa",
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
        description: "O ID da tarefa informado é inválido",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Você não tem autorização para excluir esta tarefa",
      },
      notFound: {
        title: "Tarefa não encontrada",
        description: "A tarefa a excluir não foi encontrada",
      },
      internal: {
        title: "Erro interno do servidor",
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
        description: "Não é possível excluir a tarefa devido a um conflito",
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
    watch: "Monitoramento ativo",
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
  outputMode: {
    storeOnly: "Apenas armazenar",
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
    identity: "Identidade",
    id: "ID da tarefa",
    routeId: "ID da rota",
    displayName: "Nome de exibição",
    version: "Versão",
    category: "Categoria",
    priority: "Prioridade",
    annualSchedule: "Todo ano em {{date}} às {{time}}",
    schedule: "Agendamento",
    timezone: "Fuso horário",
    createdAt: "Criada em",
    updatedAt: "Atualizada em",
    owner: "Responsável",
    ownerSystem: "Sistema",
    ownerUser: "Usuário",
    outputMode: "Modo de saída",
    outputModes: {
      storeOnly: "Apenas armazenar",
      notifyOnFailure: "Notificar em caso de falha",
      notifyAlways: "Notificar sempre",
    },
    stats: {
      totalExecutions: "Total de execuções",
      successful: "Com sucesso",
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
    schedulePaused: "Agendamento pausado",
    runManually: "Executar manualmente",
    run: "Executar agora",
    runSuccess: "Tarefa executada com sucesso",
    running: "Executando...",
    refreshing: "Atualizando tarefa…",
    refreshSucceeded: "Tarefa atualizada.",
    refreshFailed: "Falha ao atualizar. Tente novamente.",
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
};
