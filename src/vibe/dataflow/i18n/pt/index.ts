import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  enums: {
    resolution: {
      "1m": "1 minuto",
      "3m": "3 minutos",
      "5m": "5 minutos",
      "15m": "15 minutos",
      "30m": "30 minutos",
      "1h": "1 hora",
      "4h": "4 horas",
      "1d": "1 dia",
      "1w": "1 semana",
      "1M": "1 mês",
    },
    runStatus: {
      running: "Em execução",
      completed: "Concluído",
      failed: "Falhou",
    },
    backtestActionMode: {
      simulate: "Simular",
      execute: "Executar",
    },
    graphOwnerType: {
      system: "Sistema",
      admin: "Admin",
      user: "Usuário",
    },
    triggerType: {
      manual: "Manual",
      cron: "Agendado",
    },
  },
  fields: {
    source: { label: "Origem", description: "Série temporal de entrada" },
    resolution: { label: "Resolução", description: "Intervalo de cálculo" },
    range: { label: "Intervalo", description: "Período a calcular" },
    lookback: {
      label: "Janela anterior",
      description: "Barras extras antes do início do período para aquecimento",
    },
    result: { label: "Resultado", description: "Série temporal de saída" },
    meta: { label: "Meta", description: "Metadados de execução do nó" },
  },
  tags: {
    vibeSense: "vibe-sense",
    analytics: "análises",
    pipeline: "pipeline",
  },

  graphs: {
    list: {
      title: "Grafos de pipeline",
      description: "Lista todos os grafos visíveis para o usuário atual",
      container: {
        title: "Grafos",
        description: "Todos os grafos de pipeline",
      },
      response: {
        graphs: "Grafos",
      },
      success: {
        title: "Grafos carregados",
        description: "Grafos de pipeline obtidos com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha ao carregar os grafos",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Solicitação inválida",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhum grafo encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    create: {
      title: "Criar grafo",
      description: "Cria um novo grafo de pipeline",
      fields: {
        name: {
          label: "Nome",
          description: "Nome de exibição do grafo",
          placeholder: "Meu grafo",
        },
        slug: {
          label: "Slug",
          description: "Identificador único",
          placeholder: "meu-grafo",
        },
        description: {
          label: "Descrição",
          description: "Descrição opcional",
          placeholder: "",
        },
        config: {
          label: "Configuração",
          description: "Configuração DAG do grafo",
        },
      },
      response: {
        id: "ID do grafo",
      },
      success: {
        title: "Grafo criado",
        description: "Grafo de pipeline criado com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha ao criar o grafo",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Configuração de grafo inválida",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "O slug do grafo já existe",
        },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    get: {
      title: "Obter grafo",
      description: "Obtém um grafo específico pelo ID",
      fields: {
        id: { label: "ID do grafo", description: "UUID da versão do grafo" },
      },
      response: {
        graph: "Grafo",
      },
      success: {
        title: "Grafo carregado",
        description: "Grafo obtido com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        server: {
          title: "Erro no servidor",
          description: "Falha ao carregar o grafo",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "ID inválido",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    edit: {
      title: "Editar grafo",
      description:
        "Ramifica e edita um grafo (cria uma nova versão sem alterar a anterior)",
      fields: {
        id: {
          label: "ID do grafo",
          description: "UUID da versão base para ramificação",
        },
        config: {
          label: "Configuração",
          description: "Configuração atualizada do grafo",
        },
        name: { label: "Nome", description: "Nome atualizado" },
        description: {
          label: "Descrição",
          description: "Descrição atualizada",
        },
      },
      response: {
        id: "ID da nova versão",
      },
      success: {
        title: "Grafo ramificado",
        description: "Nova versão do grafo criada com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        server: {
          title: "Erro no servidor",
          description: "Falha ao editar o grafo",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Configuração inválida",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    promote: {
      title: "Promover para sistema",
      description:
        "Promove um grafo de administrador para grafo do sistema (somente leitura, compartilhado)",
      fields: {
        id: { label: "ID do grafo", description: "UUID do grafo a promover" },
      },
      response: {
        id: "ID do grafo",
      },
      success: {
        title: "Grafo promovido",
        description: "Grafo promovido para o sistema com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha ao promover o grafo",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "ID inválido",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    trigger: {
      title: "Disparar grafo",
      description: "Dispara manualmente a execução do grafo sob demanda",
      fields: {
        id: { label: "ID do grafo", description: "UUID do grafo a disparar" },
        rangeFrom: {
          label: "De",
          description: "Início do intervalo (data ISO)",
        },
        rangeTo: { label: "Até", description: "Fim do intervalo (data ISO)" },
      },
      response: {
        nodeCount: "Nós executados",
        errorCount: "Erros",
        errors: "Erros",
      },
      success: {
        title: "Grafo executado",
        description: "Grafo executado com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha na execução do grafo",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Parâmetros inválidos",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    backtest: {
      title: "Executar backtest",
      description:
        "Executa um backtest em um período histórico (ações simuladas)",
      fields: {
        id: { label: "ID do grafo", description: "UUID da versão do grafo" },
        rangeFrom: {
          label: "De",
          description: "Início do período de backtest",
        },
        rangeTo: { label: "Até", description: "Fim do período de backtest" },
        resolution: {
          label: "Resolução",
          description: "Intervalo para avaliação",
        },
      },
      response: {
        runId: "ID da execução",
        eligible: "Elegível",
        ineligibleNodes: "Nós inelegíveis",
      },
      success: {
        title: "Backtest concluído",
        description: "Backtest executado com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: { title: "Erro no servidor", description: "Falha no backtest" },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Parâmetros inválidos",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    data: {
      title: "Dados do grafo",
      description:
        "Busca dados de série temporal de um grafo (execução sob demanda)",
      fields: {
        id: { label: "ID do grafo", description: "UUID do grafo" },
        rangeFrom: { label: "De", description: "Início do intervalo" },
        rangeTo: { label: "Até", description: "Fim do intervalo" },
      },
      response: {
        series: "Séries",
        signals: "Sinais",
      },
      success: {
        title: "Dados carregados",
        description: "Dados do grafo obtidos com sucesso",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: { title: "Acesso negado", description: "Acesso negado" },
        server: {
          title: "Erro no servidor",
          description: "Falha ao buscar os dados",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Parâmetros inválidos",
        },
        notFound: {
          title: "Não encontrado",
          description: "Grafo não encontrado",
        },
        conflict: { title: "Conflito", description: "Conflito de recurso" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
  },

  indicators: {
    ema: {
      description: "Média Móvel Exponencial: dá mais peso aos valores recentes",
      input: { source: { label: "Origem" } },
      output: { value: { label: "EMA" } },
      params: {
        period: {
          label: "Período",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    rsi: {
      description: "Índice de Força Relativa: oscilador de momento (0 a 100)",
      input: { source: { label: "Origem" } },
      output: { value: { label: "RSI" } },
      params: {
        period: {
          label: "Período",
          description: "Períodos de referência (2 a 100)",
        },
      },
    },
    bollinger: {
      description:
        "Bandas de Bollinger: envelope de volatilidade ao redor de uma média móvel",
      input: { source: { label: "Origem" } },
      output: {
        upper: { label: "Banda superior" },
        middle: { label: "Banda central" },
        lower: { label: "Banda inferior" },
      },
      params: {
        period: {
          label: "Período",
          description: "Período da média móvel",
        },
        stdDev: {
          label: "Desvio padrão",
          description: "Multiplicador do desvio padrão",
        },
      },
    },
    macd: {
      description: "MACD: indicador de momento seguidor de tendência",
      input: { source: { label: "Origem" } },
      output: {
        macd: { label: "MACD" },
        signal: { label: "Sinal" },
        histogram: { label: "Histograma" },
      },
      params: {
        fastPeriod: {
          label: "Período rápido",
          description: "Período da EMA rápida",
        },
        slowPeriod: {
          label: "Período lento",
          description: "Período da EMA lenta",
        },
        signalPeriod: {
          label: "Período do sinal",
          description: "Período da EMA de sinal",
        },
      },
    },
    ratio: {
      description: "Calcula A / B por carimbo de data/hora",
      input: { a: { label: "Numerador" }, b: { label: "Denominador" } },
      output: { value: { label: "Razão" } },
    },
    delta: {
      description: "Variação entre períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Delta" } },
    },
    clamp: {
      description: "Limita os valores ao intervalo [min, max]",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Limitado" } },
      params: {
        min: { label: "Mín", description: "Limite inferior" },
        max: { label: "Máx", description: "Limite superior" },
      },
    },
    windowAvg: {
      description: "Média móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Média" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowSum: {
      description: "Soma móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Soma" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowMin: {
      description: "Mínimo móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Mín" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowMax: {
      description: "Máximo móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Máx" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
  },

  dataSources: {
    leadsCreated: {
      description: "Número de novos leads criados por minuto",
      output: { value: { label: "Leads criados" } },
    },
    leadsConverted: {
      description: "Número de leads convertidos em usuários por minuto",
      output: { value: { label: "Leads convertidos" } },
    },
    leadsActive: {
      description: "Total de leads ativos (snapshot diário)",
      output: { value: { label: "Leads ativos" } },
    },
    leadsBounced: {
      description: "Número de e-mails de leads com bounce por minuto",
      output: { value: { label: "Leads com bounce" } },
    },
    leadsEngagements: {
      description:
        "Total de eventos de engajamento de leads (aberturas + cliques) por minuto",
      output: { value: { label: "Engajamentos de leads" } },
    },
    leadsEmailsSent: {
      description: "Número de e-mails de campanha enviados por minuto",
      output: { value: { label: "E-mails enviados" } },
    },
    leadsUnsubscribed: {
      description: "Número de leads que cancelaram o recebimento por minuto",
      output: { value: { label: "Leads descadastrados" } },
    },
    leadsEmailOpens: {
      description: "Número de aberturas de e-mail registradas por minuto",
      output: { value: { label: "Aberturas de e-mail" } },
    },
    leadsEmailClicks: {
      description:
        "Número de cliques em links de e-mail registrados por minuto",
      output: { value: { label: "Cliques em e-mail" } },
    },
    leadsNewsletterSubscribers: {
      description:
        "Total de leads com assinatura confirmada na newsletter (snapshot diário)",
      output: { value: { label: "Assinantes da newsletter" } },
    },
    leadsWebsiteUsers: {
      description:
        "Total de leads com status de usuário do site (snapshot diário)",
      output: { value: { label: "Usuários do site" } },
    },
    leadsCampaignRunning: {
      description:
        "Total de leads em uma campanha de e-mail ativa (snapshot diário)",
      output: { value: { label: "Em campanha" } },
    },
    leadsInContact: {
      description: "Total de leads em status de contato (snapshot diário)",
      output: { value: { label: "Em contato" } },
    },
    leadsWebsiteVisits: {
      description: "Número de visitas ao site registradas por minuto",
      output: { value: { label: "Visitas ao site" } },
    },
    leadsFormSubmits: {
      description: "Número de envios de formulário registrados por minuto",
      output: { value: { label: "Envios de formulário" } },
    },
    usersRegistered: {
      description: "Número de novos cadastros de usuários por minuto",
      output: { value: { label: "Usuários cadastrados" } },
    },
    usersActiveTotal: {
      description: "Total de usuários ativos verificados (snapshot diário)",
      output: { value: { label: "Usuários ativos" } },
    },
    usersBanned: {
      description: "Número de usuários banidos por minuto (aproximado)",
      output: { value: { label: "Usuários banidos" } },
    },
    usersEmailVerified: {
      description: "Total de usuários com e-mail verificado (snapshot diário)",
      output: { value: { label: "E-mail verificado" } },
    },
    usersMarketingConsent: {
      description:
        "Total de usuários que deram consentimento de marketing (snapshot diário)",
      output: { value: { label: "Consentimento de marketing" } },
    },
    usersWithStripe: {
      description:
        "Total de usuários vinculados a um cliente Stripe (snapshot diário)",
      output: { value: { label: "Usuários Stripe" } },
    },
    usersTwoFaEnabled: {
      description: "Total de usuários com 2FA ativado (snapshot diário)",
      output: { value: { label: "2FA ativado" } },
    },
    usersLoginAttemptsTotal: {
      description: "Total de tentativas de acesso por minuto",
      output: { value: { label: "Tentativas de acesso" } },
    },
    usersLoginAttemptsFailed: {
      description: "Tentativas de acesso com falha por minuto",
      output: { value: { label: "Acessos com falha" } },
    },
    creditsSpentTotal: {
      description: "Total de créditos gastos por minuto em todas as carteiras",
      output: { value: { label: "Créditos gastos" } },
    },
    creditsSpentByUsers: {
      description: "Créditos gastos por usuários autenticados por minuto",
      output: { value: { label: "Créditos gastos (usuários)" } },
    },
    creditsSpentByLeads: {
      description: "Créditos grátis gastos por leads por minuto",
      output: { value: { label: "Créditos gastos (leads)" } },
    },
    creditsPurchased: {
      description:
        "Créditos comprados ou adicionados via assinatura por minuto",
      output: { value: { label: "Créditos comprados" } },
    },
    creditsFreeGrants: {
      description: "Concessões de créditos grátis para leads por minuto",
      output: { value: { label: "Concessões grátis" } },
    },
    creditsEarned: {
      description: "Créditos ganhos por indicação por minuto",
      output: { value: { label: "Créditos ganhos" } },
    },
    creditsExpired: {
      description: "Créditos expirados por minuto",
      output: { value: { label: "Créditos expirados" } },
    },
    creditsRefunded: {
      description: "Créditos reembolsados por minuto",
      output: { value: { label: "Créditos reembolsados" } },
    },
    creditsBalanceTotal: {
      description:
        "Saldo total de créditos mantido nas carteiras dos usuários (snapshot diário)",
      output: { value: { label: "Saldo de créditos" } },
    },
    creditsSubscriptionRevenue: {
      description: "Créditos provenientes de pacotes de assinatura por minuto",
      output: { value: { label: "Receita de assinatura" } },
    },
    creditsTransferVolume: {
      description:
        "Volume de transferências de créditos entre carteiras por minuto",
      output: { value: { label: "Volume de transferências" } },
    },
    creditsFreePoolUtilization: {
      description:
        "Percentual consumido do fundo de créditos grátis (snapshot diário)",
      output: { value: { label: "Uso do fundo grátis" } },
    },
  },

  evaluators: {
    threshold: {
      description:
        "Dispara quando o valor de uma série atende à comparação com uma constante",
      input: {
        series: { label: "Série" },
      },
      output: {
        signal: { label: "Sinal" },
      },
      params: {
        op: {
          label: "Operador",
          description: "Operador de comparação",
        },
        value: {
          label: "Valor",
          description: "Constante de comparação",
        },
      },
    },
    and: {
      description:
        "Dispara quando todos os sinais de entrada ocorrem no mesmo instante",
      input: { signals: { label: "Sinais" } },
      output: { signal: { label: "Sinal" } },
    },
    or: {
      description:
        "Dispara quando qualquer sinal de entrada ocorre em determinado instante",
      input: { signals: { label: "Sinais" } },
      output: { signal: { label: "Sinal" } },
    },
    not: {
      description: "Inverte um fluxo de sinais",
      input: { signal: { label: "Sinal" } },
      output: { signal: { label: "Invertido" } },
    },
    crossover: {
      description: "Dispara quando a série A cruza acima da série B",
      input: {
        seriesA: { label: "Série A" },
        seriesB: { label: "Série B" },
      },
      output: { signal: { label: "Sinal" } },
    },
    script: {
      description:
        "Avaliador personalizado em sandbox: recebe séries de entrada e retorna eventos de sinal",
      input: { inputs: { label: "Entradas" } },
      output: { signal: { label: "Sinal" } },
      params: {
        fn: {
          label: "Função",
          description:
            "Corpo de função JS que recebe arrays de séries de entrada e retorna eventos de sinal",
        },
      },
    },
  },

  transformers: {
    merge: {
      description: "Soma duas séries nos instantes correspondentes",
      input: {
        a: { label: "Série A" },
        b: { label: "Série B" },
      },
      output: { value: { label: "Combinado" } },
    },
    ratio: {
      description: "Calcula A / B por carimbo de data/hora",
      input: {
        a: { label: "Numerador" },
        b: { label: "Denominador" },
      },
      output: { value: { label: "Razão" } },
    },
    delta: {
      description: "Variação entre períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Delta" } },
    },
    clamp: {
      description: "Limita os valores ao intervalo [min, max]",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Limitado" } },
      params: {
        min: { label: "Mín", description: "Limite inferior" },
        max: { label: "Máx", description: "Limite superior" },
      },
    },
    windowAvg: {
      description: "Média móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Média" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowSum: {
      description: "Soma móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Soma" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowMin: {
      description: "Mínimo móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Mín" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    windowMax: {
      description: "Máximo móvel em N períodos",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Máx" } },
      params: {
        size: {
          label: "Janela",
          description: "Número de períodos (1 a 500)",
        },
      },
    },
    fieldPick: {
      description: "Extrai um campo nomeado de uma série multivalorada",
      input: { source: { label: "Multivalorado" } },
      output: { value: { label: "Campo" } },
      params: {
        field: {
          label: "Nome do campo",
          description: "Nome do campo a extrair",
        },
      },
    },
    jsonPath: {
      description:
        "Extrai um valor via caminho em notação de ponto dos metadados de DataPoint",
      input: { source: { label: "Origem" } },
      output: { value: { label: "Valor" } },
      params: {
        path: {
          label: "Caminho",
          description: "Caminho em notação de ponto, ex.: data.stats.total",
        },
      },
    },
    script: {
      description: "Transformação personalizada por script em sandbox",
      input: { inputs: { label: "Entradas" } },
      output: { value: { label: "Resultado" } },
      params: {
        fn: {
          label: "Função",
          description:
            "Arrow function JS que recebe arrays de séries de entrada e retorna DataPoint[]",
        },
      },
    },
  },

  dataSourceWidget: {
    latestValue: "Mais recente",
    browseGraphs: "Explorar grafos",
    filters: "Filtros",
    applyFilters: "Aplicar filtros",
    expandPeriod: "Mostrar {{period}}",
    period: "Período",
    interval: "Agrupar por",
    loadError: "Não foi possível carregar o gráfico.",
    addToGraph: "Adicionar ao grafo",
    newGraph: "Novo grafo",
    loading: "Carregando dados…",
    noData: "Sem dados para este período",
  },

  cleanup: {
    post: {
      title: "Limpeza do Vibe Sense",
      description:
        "Executa a limpeza de retenção de datapoints e expira snapshots",
      success: {
        title: "Limpeza concluída",
        description: "Limpeza de retenção finalizada",
      },
      response: {
        nodesProcessed: "Nós processados",
        totalDeleted: "Linhas excluídas",
        snapshotsDeleted: "Snapshots excluídos",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Autenticação necessária",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso de administrador necessário",
        },
        server: {
          title: "Erro no servidor",
          description: "Falha na limpeza",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        validation: {
          title: "Falha na validação",
          description: "Solicitação inválida",
        },
        notFound: { title: "Não encontrado", description: "Não encontrado" },
        conflict: { title: "Conflito", description: "Conflito" },
        network: {
          title: "Erro de rede",
          description: "Falha na solicitação de rede",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Salve as alterações primeiro",
        },
      },
    },
    name: "Limpeza do Vibe Sense",
    description: "Remove datapoints antigos e expira o cache de snapshots",
  },
};
