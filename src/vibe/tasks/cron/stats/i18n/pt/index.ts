import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Gerenciamento de tarefas",

  errors: {
    fetchCronTaskStats:
      "Não foi possível carregar a saúde das tarefas: {{error}}",
  },

  enums: {
    taskHealth: {
      stuck: "Travada",
      failing: "Falhando",
      overdue: "Atrasada",
      flaky: "Instável",
      recovering: "Recuperando",
      lowData: "Poucos dados",
      running: "Em execução",
      neverRan: "Nunca rodou",
      healthy: "Saudável",
      disabled: "Desativada",
    },
    healthFilter: {
      withFailures: "Tarefas que falharam no período",
      all: "Todos os estados",
      attention: "Precisa de atenção",
    },
  },

  get: {
    title: "Saúde das tarefas",
    titleShort: "Saúde das tarefas",
    description:
      "Visão geral da saúde do cron: tarefas falhando, travadas, atrasadas, desativadas ou que nunca rodaram, além de volume de execuções, taxa de sucesso e duração ao longo do tempo. Clique em uma tarefa para ver o histórico.",
    tag: "Saúde do cron",
    fields: {
      taskId: {
        title: "Tarefa",
        description: "Limite o relatório a um único ID de tarefa",
      },
      health: {
        title: "Estado",
        description:
          "Mostra apenas tarefas neste estado na tabela (a lista de atenção sempre exibe todas as tarefas falhando, travadas, instáveis e atrasadas)",
      },
      includeDisabled: {
        title: "Incluir tarefas desativadas",
        description:
          "Conta execuções de tarefas desativadas nas métricas e gráficos do período. Desativado por padrão: falhas antigas de uma tarefa desligada não refletem a saúde de hoje.",
      },
      days: {
        title: "Mostrar tabelas por dia",
        description:
          "Imprime o detalhamento diário abaixo de cada gráfico (CLI). Desativado por padrão: os minigráficos já mostram a tendência.",
      },
      includeParked: {
        title: "Mostrar tarefas paradas",
        description:
          "Inclui tarefas pontuais já concluídas e tarefas desativadas que nunca rodaram. Oculto por padrão.",
      },
    },
    response: {
      generatedAt: { title: "Atualizado em" },
      window: { title: "Período" },
      summary: { title: "Estado atual das tarefas" },
      kpis: { title: "Métricas de execução no período" },
      runsTrend: { title: "Execuções ao longo do tempo" },
      successTrend: { title: "Taxa de sucesso ao longo do tempo" },
      durationTrend: { title: "Duração ao longo do tempo" },
      attention: { title: "Precisa de atenção" },
      tasks: { title: "Tarefas" },
      recentRuns: { title: "Últimas execuções" },
      inFlight: { title: "Execução em andamento" },
      watchdog: { title: "Saúde do watchdog" },
      failuresByTask: { title: "Execuções com falha por tarefa" },
      tasksWithFailures: { title: "Tarefas com falhas" },
      disabledIncluded: { title: "Tarefas desativadas incluídas" },
      taskOptions: { title: "Opções de tarefa" },
    },
    errors: {
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar a saúde das tarefas",
      },
      validation: {
        title: "Solicitação inválida",
        description: "Confira o período e os valores dos filtros",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para ver a saúde das tarefas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver a saúde das tarefas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma tarefa corresponde a este ID",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação conflita com o estado atual",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar a saúde das tarefas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Algo deu errado ao carregar a saúde das tarefas",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro",
      },
    },
    success: {
      title: "Saúde das tarefas carregada",
      description: "O relatório de saúde das tarefas está pronto",
    },
  },

  widget: {
    stabilityPeriod: "A estabilidade usa o intervalo de datas selecionado.",
    watchdogBanner:
      "O próprio watchdog de tarefas está {{state}}. Os status de travada e atrasada podem estar desatualizados até que ele volte a rodar sem erros.",
    inFlight: {
      title: "Em andamento",
      line: "Iniciada há {{age}} · travada após {{limit}} (limite {{timeout}} + tolerância)",
      stuck: "acima do limite do watchdog",
      run: "execução",
      noRun: "nenhum registro de execução gravado",
    },
    title: "Saúde das tarefas",
    viewTasks: "Tarefas",
    viewHistory: "Histórico",
    refresh: "Atualizar",
    now: "Agora",
    inPeriod: "No período",
    allHealthy: "Todas as {{count}} tarefas ativas estão saudáveis",
    tile: {
      failing: "Falhando",
      failingHint: "Ativa, última execução falhou",
      stuck: "Travada",
      stuckHint: "Rodando além do tempo limite",
      overdue: "Atrasada",
      overdueHint: "Perdeu uma execução agendada",
      flaky: "Instável",
      flakyHint: "Abaixo de 80% de sucesso no período",
      flakyRecovering: "mais {{count}} em recuperação",
      neverRan: "Nunca rodou",
      neverRanHint: "Ativa, nunca iniciou",
      disabled: "Desativada",
      disabledHint: "Desligada, não quebrada",
      disabledOrphans: "{{count}} com execução órfã",
      parked: "Paradas",
      parkedHint: "Pontuais e desativadas que nunca rodaram, ocultas",
      parkedShownHint: "Pontuais e desativadas que nunca rodaram, visíveis",
      lowData: "Poucos dados",
      lowDataHint: "Falhas, menos de 3 execuções finalizadas",
      timedOutExcluded: "Exclui {{count}} execuções por timeout",
      healthy: "Tarefas sem erros",
      healthyHint: "de {{total}} ativas",
      runs: "Execuções",
      failedRuns: "Execuções com falha",
      successRate: "Taxa de sucesso (das execuções)",
      successRateHint: "Concluídas entre as finalizadas",
      tasksWithFailures: "Tarefas com falhas",
      tasksWithFailuresHint: "de {{total}} tarefas que rodaram",
      completedOnly: "Apenas execuções concluídas",
      noCompleted: "Nenhuma execução concluída",
      recovering: "Recuperando",
      recoveringHint: "Limpa de novo, últimas 3 execuções passaram",
      stuckDisabled: "{{count}} em tarefa desativada",
      p50Duration: "Duração mediana",
      p95Duration: "Duração p95",
    },
    attention: {
      title: "Tarefas que exigem atenção",
      subtitle: "Tarefas para investigar",
      empty:
        "Nenhuma tarefa falhando, travada, atrasada, instável ou em recuperação.",
      lastError: "Último erro",
      noError: "Nenhuma mensagem de erro registrada",
      failedAgo: "{{status}} há {{age}}",
      runningFor:
        "Rodando há {{age}} · travada após {{limit}} (limite {{timeout}} + tolerância)",
      missed: "Prevista há {{due}}, última execução {{last}}",
      lastNever: "nunca",
      lastAgo: "há {{age}}",
      streak: "{{count}} falhas seguidas (histórico total)",
      failuresInPeriod: "{{count}} execuções com falha no período",
      flakyDetail:
        "{{rate}} de sucesso em {{runs}} execuções finalizadas no período",
      recoveringDetail:
        "últimas {{count}} execuções passaram · {{rate}} de sucesso em {{runs}} execuções finalizadas no período",
      neverCompleted: "nunca concluiu uma execução",
      disabledToo: "desativada",
      openFailures: "Execuções com falha",
      openRuns: "Todas as execuções",
      openRunning: "Execução em andamento",
      orphaned: "execução órfã, tarefa desativada",
    },
    chart: {
      showTrends: "Mostrar tendências",
      hideTrends: "Ocultar tendências",
      runs: "Execuções",
      runsSubtitle: "Clique em uma barra para ver as execuções daquele período",
      completed: "Concluídas",
      failed: "Com falha",
      other: "Outras",
      successRate: "Taxa de sucesso",
      successRateSubtitle:
        "Concluídas entre as finalizadas. Dias sem execuções ficam vazios.",
      duration: "Duração",
      durationSubtitle:
        "Mediana e p95 das execuções concluídas. Dias sem execuções ficam vazios.",
      durationSplitSubtitle:
        "Apenas execuções concluídas. Dias sem execuções ficam vazios.",
      byTask: "Execuções com falha por tarefa",
      byTaskSubtitle: "Top 5 tarefas, restante agrupado",
      otherTasks: "Outras tarefas",
      p50: "Mediana",
      p95: "p95",
    },
    table: {
      title: "Por tarefa",
      subtitle:
        "Mais urgentes primeiro. Clique em uma tarefa para ver o histórico.",
      dimension: "Tarefa",
      runs: "Execuções",
      failures: "Falhas",
      successRate: "Sucesso",
      p50: "Mediana",
      lastRun: "Última execução",
      p95: "p95",
      trendCol: "Tendência de sucesso",
      state: "Estado",
      nextRun: "Próxima execução",
      orphaned: "execução órfã, iniciada há {{age}}",
      oneOff: "pontual",
      last: "Última {{status}} há {{age}}",
      lastNever: "Nunca rodou",
      next: "próxima em {{age}}",
      nextNone: "sem próxima execução",
      runningTooLong: "rodando tempo demais",
      skippedHint: "pulada: créditos insuficientes",
      failedCount: "{{count}} com falha",
      lastLine: "Última execução: {{last}} · {{next}}",
      blocked: "bloqueada pela execução em andamento",
      trend: "sucesso",
      nextNow: "prevista agora",
      empty: "Nenhuma tarefa neste estado.",
    },
    filter: {
      showParked: "Mostrar tarefas paradas",
      hideParked: "Ocultar tarefas paradas",
      task: "Tarefa",
      state: "Estado",
      allTasks: "Todas as tarefas",
      includeDisabled: "Incluir desativadas",
      scopeEnabled: "Apenas tarefas ativas",
      scopeAll: "Tarefas desativadas incluídas",
    },
    cli: {
      states: "Tarefas por estado",
      state: "Estado",
      runId: "execução",
      trendHeader: "PERÍODO | FINALIZADAS | SUCESSO | MEDIANA | P95",
      attention: "PRECISA DE ATENÇÃO",
      noAttention: "Precisa de atenção: nenhuma",
      daysHint: "Tabelas por dia: --days=true",
      drillRunning:
        "Abrir execução em andamento: vibe cron-history --taskId={{id}} --status=status.running",
      byDay: "por dia",
      runningOnTime: "Rodando no prazo",
      scope:
        "Métricas do período: apenas tarefas ativas. Incluir desativadas: --includeDisabled=true",
      parkedHidden:
        "{{count}} tarefas paradas ocultas (pontuais concluídas, desativadas que nunca rodaram). Mostrar: --includeParked=true",
      recentRuns: "Últimas {{count}} execuções",
      noRuns: "Nenhuma execução registrada",
      tasks: "Tarefas",
      header:
        "ESTADO | TAREFA | EXECUÇÕES | FALHAS | SUCESSO | MEDIANA | P95 | ÚLTIMA EXECUÇÃO | PRÓXIMA EXECUÇÃO",
      drill:
        "Detalhar: vibe cron-history --taskId=<id> --status=status.failed,status.error,status.timeout",
    },
    age: {
      justNow: "agora",
      seconds: "{{n}}s",
      minutes: "{{n}}m",
      hours: "{{n}}h",
      days: "{{n}}d",
    },
  },
  figures: {
    pulseExecutions: "Total de execuções",
    pulseSuccessRate: "Taxa de sucesso",
    pulseState: "Status do Pulse",
    pulseLastRun: "Última execução",
    title: "Tarefas agendadas",
    description:
      "Como as tarefas agendadas rodaram, em comparação com o período anterior.",
    runs: "Execuções de tarefas",
    failedRuns: "Execuções de tarefas com falha",
    timedOut: "Execuções que estouraram o tempo",
    successRate: "Execuções de tarefas bem-sucedidas",
    slowRuns: "95% das execuções terminam em",
    runsOverTime: "Execuções de tarefas ao longo do tempo",
    failuresByTask: "Execuções com falha por tarefa",
    enabledOnly: "Só tarefas ativadas",
  },
};
