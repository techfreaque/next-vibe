import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  monitorOpsMail: {
    dailyTasksMissed: "Tarefas diárias não concluídas ({{count}})",
    nextStep:
      "Abra o registro e comece pelos grupos com mais solicitações afetadas. Procure uma causa em comum antes de encerrar um grupo.",
    subject:
      "O registo de erros ultrapassou o limiar {{threshold}}: {{count}} por resolver",
    summary:
      "{{count}} entradas de erro por resolver, num total de {{total}} ocorrências.",
    groups: "Grupos de erros mais frequentes",
    report: "Relatório de administração: {{command}}",
    tasksSilent:
      "O servidor principal não inicia tarefas agendadas há {{minutes}} minutos",
    tasksSilentSince:
      "O servidor principal iniciou a última tarefa agendada em {{date}} UTC.",
    tasksStandbySince:
      "O servidor de reserva iniciou a última tarefa agendada em {{date}} UTC.",
    tasksStandbySilent:
      "O servidor de reserva não iniciou nenhuma tarefa agendada nos últimos {{minutes}} minutos.",
    recovery: "Mais recuperações do que o habitual",
    starting: "Hora UTC a partir de {{date}}",
    mean: "{{name}}: {{current}} (média das {{hours}} h anteriores: {{average}})",
    billing: "Faturação do fluxo de IA pelo prestador",
    setup: "Início do fluxo de IA",
    lag: "Atraso no ciclo de eventos do servidor",
    idle: "WebSocket inativo encerrado",
    noConnection: "Perdeu-se a ligação WebSocket do cliente",
    upstream: "Erro HTTP do prestador",
    render: "Erro de renderização no servidor",
    clientStream: "Fluxo do cliente falhou",
    clientError: "Erro do cliente não intercetado",
    validation: "Validação do formulário impediu o envio",
    submission: "Erro ao enviar o formulário",
    checkout: "Compra cancelada",
    client: "Registo do cliente",
    server: "Registo do servidor",
  },
  ...analyticsTranslations,
  category: "Sistema",

  errors: {
    clearAlone:
      "Apagar detalhes é uma ação separada: sem status nem notas e com clearDetails em true.",
    clearNeedsFingerprint:
      "Informe cada grupo pela impressão digital. Os detalhes nunca são apagados por mensagem ou ID do registro.",
    chooseUpdate: "Defina um status ou escreva uma nota de passagem de turno.",
    repositoryInternalError: "Ocorreu um erro interno",
    fetchErrorLogs: "Falha ao consultar os registros de erros: {{error}}",
    updateErrorLog:
      "Falha ao atualizar o status do registro de erro: {{error}}",
    missingTarget: "Informe o fingerprint ou o ID.",
    idNotUnique:
      "O prefixo {{id}} corresponde a {{count}} linhas. Use o fingerprint ou o ID completo.",
  },

  statusFilter: {
    all: "Todos",
    active: "Em aberto",
    resolved: "Resolvidos",
  },
  levelFilter: {
    all: "Todos os níveis",
    error: "Erros",
    warn: "Avisos",
  },
  sourceFilter: {
    all: "Todas as origens",
    client: "Navegador",
    server: "Servidor",
  },
  trendSplit: {
    newVsRecurring: "Novos e recorrentes",
    level: "Nível",
    source: "Origem",
  },
  sort: {
    windowOccurrences: "Mais ocorrências no período",
    lastSeen: "Última ocorrência",
    firstSeen: "Mais recentes",
    totalOccurrences: "Mais ocorrências desde o início",
  },

  get: {
    title: "Registros de erros",
    titleShort: "Registros de erros",
    description:
      "Classes de erro com a contagem exata de pendências, ocorrências ao longo do tempo, pontos com mais falhas e usuários afetados. Filtre por período, status, nível, origem, endpoint ou texto. Resolva com um clique.",
    tags: {
      monitoring: "Monitoramento",
    },
    fields: {
      group: {
        label: "Agrupar semelhantes",
        description:
          "Uma linha por mensagem. Variações em rotas diferentes entram na mesma contagem.",
      },
      status: {
        label: "Status",
        description: "Filtre pelo status de resolução",
      },
      search: {
        label: "Buscar erros",
        description: "Busque mensagens, fingerprints ou IDs de registros",
        placeholder: "Busque mensagens, fingerprints ou IDs de registros",
      },
      errorType: {
        label: "Tipo de erro",
        description: "Filtre pela classificação do erro",
        placeholder: "Ex.: INTERNAL_ERROR",
      },
      level: {
        label: "Nível",
        description: "Erros ou avisos",
      },
      source: {
        label: "Origem",
        description: "Gerado no navegador (log do cliente) ou no servidor",
      },
      endpoint: {
        label: "Endpoint ou rota",
        description:
          "Busque este texto no caminho ou alias do endpoint ou na rota da página",
        placeholder: "Ex.: payment/providers",
      },
      fingerprint: {
        label: "Fingerprint",
        description: "Mostre só uma classe de erro",
        placeholder: "Fingerprint",
      },
      split: {
        label: "Agrupamento no gráfico",
        description: "Define como o gráfico empilha as ocorrências",
      },
      sort: {
        label: "Ordenar",
        description: "Ordem da lista",
      },
      limit: {
        label: "Limite",
        description: "Número de resultados a retornar",
        placeholder: "50",
      },
      offset: {
        label: "Deslocamento",
        description: "Número de resultados a pular",
        placeholder: "0",
      },
    },
    response: {
      logs: {
        title: "Registros de erros",
      },
      totalCount: {
        title: "Total",
      },
      hasMore: {
        title: "Há mais resultados",
      },
      unresolvedCount: {
        title: "Total em aberto",
      },
      window: {
        title: "Período",
      },
      kpis: {
        title: "Números principais",
      },
      trend: {
        title: "Ocorrências ao longo do tempo",
      },
      byEndpoint: {
        title: "Por endpoint",
      },
      historySince: {
        title: "Histórico desde",
      },
    },
    success: {
      title: "Registros carregados",
      description: "Registros de erros carregados",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum registro encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao carregar os registros de erros",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        titleChanges: "Alterações pendentes",
        title: "Alterações pendentes",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
  },

  patch: {
    title: "Atualizar registro de erro",
    titleShort: "Atualizar registro",
    description:
      "Resolva ou reabra grupos de erros, ou salve uma nota de passagem de turno em um grupo aberto. Também pode apagar de vez os detalhes salvos de um grupo.",
    tags: {
      monitoring: "Monitoramento",
    },
    fields: {
      clearDetails: {
        label: "Apagar detalhes salvos",
        description:
          "Apaga os metadados, as últimas ocorrências e o stack trace das impressões digitais informadas. Não dá para desfazer. Contagens, datas, nível, status e notas ficam.",
      },
      clearMessage: {
        label: "Apagar também a mensagem",
        description:
          "Junto com clearDetails: troca a mensagem pela impressão digital, se a própria mensagem tiver texto privado.",
      },
      handoverNote: {
        label: "Nota de passagem de turno",
        description:
          "Salve uma nota nos erros em aberto. Deixe o campo de status em branco.",
      },
      resolutionNote: {
        label: "Nota de resolução",
        description:
          "Por que esta resolução está certa: causa, commit da correção, evidências. Aparece na linha e continua lá se o erro voltar.",
        placeholder:
          "ex.: Causa: a nova tentativa ignorava Retry-After. Corrigido em 1b0311f52e.",
      },
      similarTo: {
        label: "Mesma mensagem de",
        description:
          "Resolva ou reabra todas as classes com a mesma mensagem que a deste fingerprint",
      },
      fingerprints: {
        label: "Fingerprints",
        description:
          "Vários fingerprints de uma vez, para resolver ou reabrir em lote (máximo de 200)",
      },
      fingerprint: {
        label: "Fingerprint",
        description:
          "Fingerprint do registro de erro (coluna `fingerprint` da lista). Informe este valor ou o ID.",
        placeholder: "Digite o fingerprint",
      },
      id: {
        label: "ID do registro",
        description:
          "ID da linha na lista (UUID completo ou pelo menos os 8 primeiros caracteres). Use no lugar do fingerprint.",
        placeholder: "Ex.: c21bd4c7",
      },
      resolved: {
        label: "Resolvidos",
        description: "Use true para resolver e false para reabrir",
      },
    },
    response: {
      detailsCleared: {
        title: "Detalhes apagados em",
      },
      fingerprint: {
        title: "Fingerprint",
      },
      resolved: {
        title: "Resolvidos",
      },
      affectedRows: {
        title: "Linhas afetadas",
      },
    },
    success: {
      title: "Registro atualizado",
      description: "Status do registro de erro atualizado",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Registro de erro não encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao atualizar o registro de erro",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        titleChanges: "Alterações pendentes",
        title: "Alterações pendentes",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
  },

  post: {
    title: "Iniciar varredura de erros",
    description:
      "Busque padrões de erro nas mensagens das conversas e nos registros do backend",
    tags: {
      monitoring: "Monitoramento",
    },
    response: {
      errorsFound: "Erros encontrados",
      threadsScanned: "Conversas verificadas",
      scanWindowFrom: "Início do período de varredura",
      scanWindowTo: "Fim do período de varredura",
      patterns: "Padrões de erro",
    },
    success: {
      title: "Varredura concluída",
      description: "O monitor de erros concluiu a varredura",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na conta para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      server: {
        title: "Erro no servidor",
        description: "Falha ao executar a varredura de erros",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações pendentes",
        description: "Você tem alterações pendentes",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
  },

  errorMonitor: {
    name: "Monitor de erros",
    description: "Busca padrões de erro a cada 3 horas",
  },

  widget: {
    subtitle:
      "Erros e avisos agrupados por classe. Marque como resolvido o que já corrigiu. Se houver outra ocorrência, o sistema reabre a classe.",
    kpi: {
      unresolvedInScope: "Em aberto nesta visualização",
      unresolvedAllTimeLink:
        "Classes em aberto desde o início, incluindo erros e avisos: {{count}}",
      unresolvedMessages:
        "{{messages}} mensagens · {{occurrences}} ocorrências",
      unresolvedMatching: "{{count}} pendências correspondem aos filtros",
      unresolved: "Classes em aberto desde o início",
      unresolvedHint: "{{occurrences}} ocorrências desde o início",
      unresolvedOutside: "{{count}} sem ocorrências no período",
      occurrences: "Ocorrências",
      newClasses: "Novas classes",
      activeClasses: "Classes com ocorrências",
      affectedUsers: "Usuários afetados",
      affectedLeads: "Visitantes afetados",
    },
    chart: {
      noEndpoint: "Nenhum endpoint registrado",
      emptyFiltered:
        "Nenhuma ocorrência corresponde aos filtros neste período.",
      trendTitle: "Ocorrências",
      trendSubtitle: "Clique em uma barra para restringir o período",
      endpointTitle: "Onde dá erro",
      endpointSubtitle:
        "Endpoints e rotas por número de ocorrências. Clique em uma linha para filtrar.",
      endpoint: "Endpoint / rota",
      occurrences: "Ocorrências",
      classes: "Classes",
      unresolved: "Em aberto",
      historyNote:
        "O histórico diário começa em {{date}}. As ocorrências anteriores só entram nos totais desde o início.",
      historyNone:
        "Ainda não temos um histórico diário. Os totais por classe continuam exatos.",
    },
    series: {
      new: "Novo",
      recurring: "Recorrente",
      error: "Erros",
      warn: "Avisos",
      client: "Navegador",
      server: "Servidor",
    },
    list: {
      viewGroup: "Ver {{count}}",
      noSession: "Sem contexto da sessão",
      cliNote: "nota: {{note}}",
      cliAct:
        "Atualizar: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliStatus: "Status: {{status}}",
      groupSize: "{{count}} classes",
      resolveGroup: "Resolver todas ({{count}})",
      reopenGroup: "Reabrir todas ({{count}})",
      groupHint: "Agrupados por mensagem",
      subtitleGrouped: "{{count}} mensagens registradas no período",
      bulkResolveOf: "Resolver {{shown}} de {{total}} resultados",
      cliGroup:
        'Grupo de {{count}} classes. Listar: vibe error-logs --group=false --search="{{search}}" · Resolver todas: vibe update-error-log --similarTo={{fingerprint}} --resolved=true',
      allClear: "Nenhum erro em aberto corresponde aos filtros.",
      allClearHint: "Limpe os filtros para ver os outros resultados.",
      similar: "+{{count}} semelhantes",
      cliFilters:
        "Filtros (use as chaves de enumeração exibidas): --range=analytics.range.last7Days --status=statusFilter.all --level=levelFilter.error --source=sourceFilter.server --endpoint=<text> --search=<text>. Em lote: vibe update-error-log --fingerprints=<a>,<b> --resolved=true",
      more: "Mais {{count}}",
      doneResolved: "Resolvido: {{label}}",
      doneReopened: "Reaberto: {{label}}",
      doneResolvedMany: "{{count}} classes resolvidas",
      doneReopenedMany: "{{count}} classes reabertas",
      undo: "Desfazer",
      dismiss: "Dispensar",
      bulkResolve: "Resolver todas as {{count}} exibidas",
      bulkConfirm: "Confirmar resolução de {{count}}",
      cliHits: "{{period}} no período / {{total}} no total",
      resolveFailed: "Falha ao salvar. Tente de novo.",
      cliResolve:
        "Atualizar: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliHint:
        "Resolver: vibe update-error-log --fingerprint=<fingerprint> --resolved=true. Detalhes: --fingerprint=<fingerprint>. Próxima página: --offset={{next}}",
      title: "Classes de erro",
      subtitle: "{{count}} neste período",
      hitsPeriod: "{{count}} no período",
      hitsTotal: "{{count}} no total",
      users: "Usuários: {{count}}",
      leads: "Visitantes: {{count}}",
      firstSeen: "Primeira ocorrência: {{date}}",
      lastSeen: "Última ocorrência: {{date}}",
      open: "Detalhes",
      close: "Ocultar",
      focus: "Só este",
      affected: "Usuários afetados",
      affectedLeads: "Visitantes afetados",
      resolving: "Salvando…",
    },
    filter: {
      apply: "Aplicar filtros",
      more: "Filtros",
      moreCount: "Filtros ({{count}})",
      moreDescription: "Filtre por status, gravidade ou origem.",
      fingerprint: "Classe",
      endpoint: "Endpoint",
      search: "Buscar",
      errorType: "Tipo",
      status: "Status",
      level: "Nível",
      source: "Origem",
    },
    emptyFiltered:
      "Nenhum grupo corresponde aos filtros. Limpe um filtro e tente de novo.",
    emptyActive:
      "Nenhum grupo de erros em aberto. Selecione Todos para consultar os erros resolvidos.",
    severity: {
      error: "Erro",
      warning: "Aviso",
    },
    title: "Registros de erros",
    loading: "Carregando registros…",
    empty: "Nenhum registro de erro encontrado",
    header: {
      refresh: "Atualizar",
      runScan: "Iniciar varredura",
      back: "Voltar",
      activeCount: "{{count}} em aberto no total",
    },
    col: {
      message: "Mensagem",
      errorType: "Tipo de erro",
      occurrences: "Ocorrências",
      firstSeen: "Primeira ocorrência",
      createdAt: "Última ocorrência",
    },
    status: {
      active: "Em aberto",
      resolved: "Resolvidos",
    },
    action: {
      confirm: "Salvar status",
      clear: "Limpar filtros",
      resolve: "Resolver",
      reopen: "Reabrir",
    },
    detail: {
      clearDetails: "Apagar detalhes salvos",
      clearWarning:
        "Apaga os metadados, as últimas ocorrências e o stack trace de {{fingerprint}}. Não dá para desfazer. Contagens, datas, status e notas ficam. Outros grupos com a mesma mensagem mantêm seus detalhes.",
      clearMessage: "Trocar também a mensagem",
      clearConfirm: "Apagar de vez",
      clearFailed: "Não foi possível apagar os detalhes.",
      detailsCleared: "Detalhes apagados em {{date}} por {{by}}",
      editNote: "Editar nota de passagem de turno",
      saveNote: "Salvar nota",
      cancelNote: "Cancelar",
      noteFailed: "Não foi possível salvar a nota.",
      resolution: "Última resolução",
      resolutionMeta: "{{date}}, por {{by}}",
      resolvedWithoutNote: "Resolvido sem nota",
      context: "Contexto do erro",
      stackTrace: "Rastreamento de pilha",
      metadata: "Metadados",
      collapse: "Recolher",
      resolved: "Resolvidos",
    },
    source: {
      client: "Navegador",
      server: "Servidor",
    },
    pagination: {
      matches: "{{count}} grupos encontrados",
      info: "Página {{page}} de {{totalPages}} ({{total}} no total)",
      prev: "Anterior",
      next: "Próxima",
    },
  },
};
