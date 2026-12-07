import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Usuários",
  get: {
    title: "Buscar cliente",
    titleShort: "Usuários",
    description:
      "Busque por nome, e-mail ou início do ID da conta. Abra a conta para ver cobrança, assinaturas e créditos.",
    fields: {
      hasSpentCredits: "Usou créditos",
      requiredState: {
        label: "Estado obrigatório",
        description: "Exigir também este estado de conta",
      },
      accountLocale: {
        label: "Idioma da conta",
        description: "Código exato de localidade da conta, como pt-BR",
      },
      attributedRefCode: {
        label: "Código de indicação atribuído",
        description:
          "Código de indicação creditado, ou o código da primeira visita quando não há crédito",
      },
      search: {
        label: "Buscar contas",
        description: "E-mail, nome ou início do ID do usuário",
        placeholder: "Buscar nome, e-mail ou ID da conta",
      },
      roles: {
        label: "Perfis",
        description: "Usuários com qualquer um destes perfis",
        placeholder: "Qualquer perfil",
      },
      accountState: {
        label: "Estado da conta",
        description: "Ativa, inativa, banida, verificada ou não verificada",
        placeholder: "Qualquer estado",
      },
      payer: {
        label: "Pagante ou grátis",
        description: "Pagante = pelo menos um pagamento aprovado no histórico",
        placeholder: "Pagante ou grátis",
      },
      subscription: {
        label: "Assinatura",
        description: "Assinatura ativa agora, já assinou ou nunca assinou",
        placeholder: "Qualquer assinatura",
      },
      lastActive: {
        label: "Última atividade",
        description: "Atividade = consumo de créditos, entrada ou pagamento",
        placeholder: "Qualquer período",
      },
      signupFrom: {
        label: "Cadastro a partir de",
        description: "Primeiro dia de cadastro a incluir",
      },
      signupTo: {
        label: "Cadastro até",
        description: "Último dia de cadastro a incluir",
      },
      creditsMin: {
        label: "Créditos mínimos",
        description: "Saldo mínimo na carteira",
      },
      creditsMax: {
        label: "Créditos máximos",
        description: "Saldo máximo na carteira",
      },
      source: {
        label: "Origem",
        description:
          "Canal de primeiro toque, origem/mídia/campanha UTM, domínio de referência ou código de indicação",
        placeholder: "google, ref:, newsletter...",
      },
      referralActivity: {
        label: "Como indicador",
        description:
          "Usuários que compartilham link de indicação e o que ele gerou",
        placeholder: "Qualquer",
      },
      audience: {
        label: "Público",
        description:
          "Apenas humanos remove admins e endereços de teste (example.com, .invalid, fixtures .test)",
        placeholder: "Todos",
      },
      channel: {
        label: "Canal",
        description:
          "Canal de primeiro toque, correspondência exata (google, youtube, direct). Use none para contas sem origem registrada",
        placeholder: "youtube",
      },
      channelType: {
        label: "Tipo de canal",
        description: "Como o primeiro toque chegou até nós",
        placeholder: "Qualquer tipo",
      },
      refCode: {
        label: "Código de indicação",
        description:
          "Código de indicação da primeira visita ou da indicação creditada, correspondência exata",
        placeholder: "FRIEND2024",
      },
      plan: {
        label: "Plano",
        description: "Assinatura ativa ou em teste neste plano",
        placeholder: "Qualquer plano",
      },
      activeFrom: {
        label: "Gastou créditos de",
        description: "Teve consumo de créditos a partir deste dia",
      },
      activeTo: {
        label: "Gastou créditos até",
        description: "Teve consumo de créditos até este dia",
      },
      spentMin: {
        label: "Gastou pelo menos",
        description:
          "Total de créditos gastos na conta. Combine com Nunca pagou para encontrar contas grátis de alto consumo",
      },
      paidFrom: {
        label: "Pagou de",
        description: "Teve um pagamento aprovado a partir deste dia",
      },
      paidTo: {
        label: "Pagou até",
        description: "Teve um pagamento aprovado até este dia",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Coluna usada na ordenação",
      },
      sortOrder: {
        label: "Ordem",
        description: "Crescente ou decrescente",
      },
      page: {
        label: "Página",
        description: "Número da página, começa em 1",
      },
      limit: {
        label: "Por página",
        description: "Usuários por página (máx. 200)",
      },
    },
    response: {
      users: "Usuários",
      summary: "Resumo",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na conta para ver os usuários",
      },
      validation: {
        title: "Filtros inválidos",
        description: "Confira os valores dos filtros e tente novamente",
      },
      forbidden: {
        title: "Somente administradores",
        description:
          "Você precisa do perfil de administrador para ver usuários",
      },
      server: {
        title: "Não foi possível carregar os usuários",
        description: "O servidor falhou ao carregar a lista de usuários",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Algo deu errado ao carregar os usuários",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação conflita com os dados atuais",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível alcançar o servidor",
      },
      notFound: {
        title: "Nenhum usuário",
        description: "Nenhum usuário corresponde a esses filtros",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: {
      title: "Usuários carregados",
      description: "Lista de usuários carregada",
    },
  },
  enums: {
    audience: {
      all: "Todos",
      humans: "Apenas humanos",
    },
    channelType: {
      campaign: "Campanha",
      referral: "Indicação",
      organic: "Orgânico",
      aiAssistant: "Assistente de IA",
      direct: "Direto",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    role: {
      admin: "Admin",
      customer: "Cliente",
      partnerAdmin: "Admin parceiro",
      partnerEmployee: "Colaborador parceiro",
      public: "Público",
    },
    subscription: {
      any: "Qualquer",
      hasActive: "Ativa agora",
      hadAny: "Já assinou",
      never: "Nunca assinou",
    },
    referrer: {
      any: "Qualquer",
      hasCode: "Tem link de indicação",
      hasClicks: "Link teve cliques",
      hasSignups: "Link gerou cadastros",
      hasSubscribers: "Link gerou assinantes pagantes",
    },
    sortField: {
      createdAt: "Data de cadastro",
      lastActive: "Última atividade",
      credits: "Saldo de créditos",
      totalPaid: "Total pago",
      creditsSpent: "Créditos gastos",
      email: "E-mail",
      name: "Nome",
    },
    accountState: {
      active: "Ativa",
      inactive: "Inativa",
      banned: "Banida",
      verified: "E-mail verificado",
      unverified: "E-mail não verificado",
    },
    payer: {
      any: "Pagante ou grátis",
      paid: "Pagante",
      free: "Nunca pagou",
    },
    lastActive: {
      any: "Qualquer período",
      day: "Últimas 24 horas",
      week: "Últimos 7 dias",
      month: "Últimos 30 dias",
      dormant: "Inativo há 30+ dias",
      never: "Nunca ativo",
    },
  },
  widget: {
    directoryHint:
      "Busque por nome ou e-mail para abrir a conta de um cliente.",
    rankingHint:
      "Ordenado pelos pagamentos aprovados registrados ao longo de toda a conta. Valores aproximados em USD.",
    planStatus: "Plano",
    accountActive: "Ativa",
    accountInactive: "Inativa",
    none: "Nenhum",
    creditAmount: "{{count}} créditos",
    spent30d: "{{count}} em 30d",
    notTracked: "não rastreado",
    oneOff: "Só créditos",
    refCode: "ref:{{code}}",
    chips: {
      paid: "Pagou",
      signedUp: "Cadastrou",
      spentCredits: "Gastou créditos",
      remove: "Remover filtro {{label}}",
    },
    creditsAny: "Qualquer",
    titleWithCount: "Usuários ({{count}})",
    loading: "Carregando usuários...",
    never: "Nunca",
    referredBy: "via {{email}}",
    actions: {
      open: "Abrir",
      select: "Selecionar",
      openUser: "Abrir conta de {{email}}",
      selectUser: "Selecionar {{email}}",
      stats: "Relatório de cadastros",
      refresh: "Atualizar",
      newUser: "Novo usuário",
      clearFilters: "Limpar filtros",
      moreFilters: "Filtros",
    },
    kpi: {
      activeSpentHint: "{{credits}} créditos gastos em 30 dias",
      matchingHint:
        "Cadastros por semana nas últimas 12 semanas completas. Semana passada: {{last}}, esta semana até agora: {{count}}",
      verified: "E-mail verificado",
      verifiedHint: "Verificados: {{count}}",
      active: "Ativos 30d",
      matching: "Usuários encontrados",
      paying: "Pagantes",
      payingShare: "{{percent}}% dos encontrados",
      revenue: "Receita acumulada",
      revenueHint: "Pagamentos aprovados, USD",
      credits: "Créditos em saldo",
      creditsHint: "Soma dos saldos das carteiras",
    },
    quick: {
      freeBurn: "Uso grátis {{min}}+ ({{count}})",
      banned: "Banidos ({{count}})",
      humans: "Apenas humanos",
      paying: "Pagantes ({{count}})",
      free: "Nunca pagou",
      activeWeek: "Ativos 7d",
      dormant: "Inativos 30d+",
      never: "Nunca ativos",
    },
    columns: {
      flags: "Marcadores",
      user: "Usuário",
      joined: "Cadastro",
      lastActive: "Última atividade",
      credits: "Saldo",
      spent: "Gasto (total)",
      paid: "Pago",
      subscription: "Plano",
      source: "Origem",
      id: "ID",
    },
    compact: {
      joined: "entrou em {{date}}",
      active: "ativo {{when}}",
      neverActive: "nunca ativo",
      paid: "pagou {{amount}}",
      free: "nunca pagou",
      spent: "{{count}} créditos gastos",
    },
    flags: {
      freeBurn: "Alto uso grátis",
      admin: "admin",
      banned: "Banido",
      verified: "Verificado",
      unverified: "Não verificado",
    },
    empty: {
      none: "Nenhum usuário ainda",
      filtered: "Nenhum usuário corresponde a esses filtros",
      filteredHint:
        "Confira o nome ou e-mail, ou limpe os filtros para buscar mais contas.",
    },
    pagination: {
      previous: "Página anterior",
      next: "Próxima página",
      showing: "{{start}}-{{end}} de {{total}}",
    },
    text: {
      subheader:
        "{{verified}} verificados | {{active}} ativos 30d | {{banned}} banidos | cadastros/sem (12s): {{weekly}}",
      header:
        "{{total}} usuários | {{paying}} pagantes | {{paid}} receita total",
      pageHint: "Página {{page}}/{{pages}}. Próxima: --page={{next}}",
      detailHint: "Detalhes: vibe users-view --userId=<ID>",
    },
    planFree: "Grátis",
  },
};
