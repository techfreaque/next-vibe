import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    conversionRate: "Parcela de indicações com compra",
    totalSpent: "Créditos gastos",
    yearlyCount: "Assinaturas anuais",
    monthlyCount: "Assinaturas mensais",
    canceledCount: "Assinaturas canceladas",
    trialingCount: "Assinaturas em teste",
  },
  get: {
    title: "Visão geral de assinaturas",
    titleShort: "Visão geral de assinaturas",
    description:
      "Veja quantas assinaturas estão ativas, em teste ou em atraso.",
    form: {
      title: "Painel de estatísticas",
      description: "Métricas consolidadas do negócio",
    },
    timePeriodOptions: {
      title: "Período",
      description: "Configurar intervalo de tempo",
    },
    timePeriod: {
      label: "Período",
      description: "Intervalo de agrupamento",
    },
    dateRangePreset: {
      label: "Intervalo de datas",
      description: "Intervalo de datas predefinido",
    },
    response: {
      revenueStats: {
        title: "Receita",
        description: "Métricas de receita",
        mrr: { label: "MRR" },
        arr: { label: "ARR" },
        totalRevenue: { label: "Receita total" },
        avgOrderValue: { label: "Ticket médio" },
      },
      subscriptionStats: {
        title: "Assinaturas",
        description: "Contagens de assinaturas",
        activeCount: { label: "Ativas" },
        trialingCount: { label: "Em teste" },
        pastDueCount: { label: "Em atraso" },
        canceledCount: { label: "Canceladas" },
        churnRate: { label: "Taxa de cancelamento" },
      },
      intervalStats: {
        title: "Ciclos de cobrança",
        description: "Divisão mensal vs. anual",
        monthlyCount: { label: "Mensais" },
        yearlyCount: { label: "Anuais" },
        yearlyRevenuePct: { label: "% Receita anual" },
      },
      creditStats: {
        title: "Créditos",
        description: "Métricas de pacotes de créditos",
        totalPurchased: { label: "Comprados" },
        spentFromFree: { label: "Da cota gratuita" },
        totalSpent: { label: "Gastos" },
        packsSold: { label: "Pacotes vendidos" },
        avgPackSize: { label: "Tamanho médio do pacote" },
      },
      referralStats: {
        title: "Indicações",
        description: "Métricas do programa de indicações",
        totalReferrals: { label: "Indicações" },
        conversionRate: { label: "Conversão" },
        totalEarned: { label: "Ganho por parceiros" },
        pendingPayouts: { label: "Repasses pendentes" },
      },
      growthMetrics: {
        title: "Crescimento",
        description: "Tendências de receita e assinaturas",
        revenueChart: {
          label: "Receita ao longo do tempo",
          description: "Tendência de receita",
        },
        subscriptionChart: {
          label: "Crescimento de assinaturas",
          description: "Tendência de assinaturas ativas",
        },
      },
      businessInsights: {
        title: "Resumo",
        description: "Métricas geradas",
        generatedAt: { label: "Gerado em" },
      },
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar para ver as estatísticas",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso de administrador necessário",
      },
      server: {
        title: "Não foi possível carregar as assinaturas",
        description: "Tente atualizar a visão geral de assinaturas.",
        detail: "Não foi possível gerar as estatísticas: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: { title: "Conflito", description: "Conflito de dados" },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar",
      },
      notFound: {
        title: "Não encontrado",
        description: "Estatísticas indisponíveis",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
    success: { title: "Sucesso", description: "Estatísticas geradas" },
  },
  widget: {
    loading: "Carregando contagens de assinaturas",
    paidPacks: "Pacotes pagos: assinatura + comprados",
    canceledShare: "Parcela cancelada, histórico total",
    spentSplit:
      "{{packs}} debitados de pacotes (como em Pacotes de créditos) · {{free}} de cotas gratuitas",
    creditsSold: "Créditos vendidos",
    creditsSoldHint:
      "Assinaturas e pacotes comprados. Concessões e ganhos de indicação ficam de fora.",
    pastDueHint: "Pagamento falhou, ainda conta como assinante",
    yearlyShare: "Planos anuais",
    yearlyShareHint:
      "Parcela de assinaturas ativas, em teste e em atraso com cobrança anual",
    showLegacy: "Mostrar resumo legado de receita",
    hideLegacy: "Ocultar resumo legado de receita",
    approxUsd: "aprox. USD",
    openLabel: "Abrir:",
    linkSubscriptions: "Lista de assinaturas",
    linkPurchases: "Pacotes de créditos",
    linkReferrals: "Indicações",
    apply: "Aplicar",
    sectionSubscriptions: "Assinaturas",
    sectionSubscriptionsHint: "Status atual de todas as assinaturas",
    activePaid: "Assinaturas ativas",
    activePaidHint: "Exclui períodos de teste e assinaturas em atraso.",
    churnHint:
      "Canceladas sobre ativas, em teste, em atraso e canceladas. Não é uma taxa mensal de churn.",
    sectionCredits: "Créditos",
    purchasedHint: "Créditos em pacotes nas contas",
    spentHint: "Créditos consumidos pelo uso",
    sectionReferrals: "Indicações",
    sectionLegacy: "Resumo legado de receita",
    sectionLegacyHint:
      "Substituído pelo relatório de receita. Convertido para aprox. USD.",
    revenueReportTitle: "Receita de pagamentos",
    revenueReportHint:
      "Veja pagamentos reais por moeda, data e tipo. Abra qualquer total para conferir os pagamentos que o compõem.",
    openRevenueReport: "Abrir relatório de receita",
    refresh: "Atualizar",
    filters: "Filtros",
  },
  stats: {
    timePeriod: {
      day: "Dia",
      week: "Semana",
      month: "Mês",
      quarter: "Trimestre",
      year: "Ano",
    },
    dateRange: {
      today: "Hoje",
      yesterday: "Ontem",
      last7Days: "Últimos 7 dias",
      last30Days: "Últimos 30 dias",
      last90Days: "Últimos 90 dias",
      thisWeek: "Esta semana",
      lastWeek: "Semana passada",
      thisMonth: "Este mês",
      lastMonth: "Mês passado",
      thisQuarter: "Este trimestre",
      lastQuarter: "Trimestre passado",
      thisYear: "Este ano",
      lastYear: "Ano passado",
      custom: "Personalizado",
    },
  },
};
