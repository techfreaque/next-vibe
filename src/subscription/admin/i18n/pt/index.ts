import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Assinaturas",
  tags: {
    admin: "Administração",
    stats: "Estatísticas",
    list: "Lista",
    purchases: "Compras",
    referrals: "Indicações",
  },
  // Stats endpoint translations
  stats: {
    get: {
      title: "Estatísticas de assinaturas",
      description: "Métricas de receita, assinaturas, créditos e indicações",
      form: {
        title: "Painel de estatísticas",
        description: "Indicadores gerais do negócio",
      },
      timePeriodOptions: {
        title: "Período de análise",
        description: "Defina o intervalo de datas",
      },
      timePeriod: {
        label: "Período",
        description: "Intervalo de agrupamento dos dados",
      },
      dateRangePreset: {
        label: "Intervalo de datas",
        description: "Intervalo de datas predefinido",
      },
      response: {
        revenueStats: {
          title: "Receita",
          description: "Indicadores de receita",
          mrr: { label: "MRR" },
          arr: { label: "ARR" },
          totalRevenue: { label: "Receita total" },
          avgOrderValue: { label: "Valor médio por pedido" },
        },
        subscriptionStats: {
          title: "Assinaturas",
          description: "Quantidade de assinaturas",
          activeCount: { label: "Ativas" },
          trialingCount: { label: "Em período de teste" },
          canceledCount: { label: "Canceladas" },
          churnRate: { label: "Taxa de cancelamento" },
        },
        intervalStats: {
          title: "Ciclos de cobrança",
          description: "Distribuição entre planos mensais e anuais",
          monthlyCount: { label: "Mensal" },
          yearlyCount: { label: "Anual" },
          yearlyRevenuePct: { label: "% da receita de planos anuais" },
        },
        creditStats: {
          title: "Créditos",
          description: "Indicadores de pacotes de créditos",
          totalPurchased: { label: "Comprados" },
          totalSpent: { label: "Usados" },
          packsSold: { label: "Pacotes vendidos" },
          avgPackSize: { label: "Média de créditos por pacote" },
        },
        referralStats: {
          title: "Indicações",
          description: "Indicadores do programa de indicações",
          totalReferrals: { label: "Total de indicações" },
          conversionRate: { label: "Conversão" },
          totalEarned: { label: "Total ganho" },
          pendingPayouts: { label: "Repasses pendentes" },
        },
        growthMetrics: {
          title: "Crescimento",
          description: "Evolução da receita e das assinaturas",
          revenueChart: {
            label: "Receita ao longo do tempo",
            description: "Evolução da receita",
          },
          subscriptionChart: {
            label: "Crescimento das assinaturas",
            description: "Evolução das assinaturas ativas",
          },
        },
        businessInsights: {
          title: "Indicadores",
          description: "Métricas calculadas",
          generatedAt: { label: "Gerado em" },
        },
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para ver as estatísticas",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso restrito a administradores",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível gerar as estatísticas",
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
      refresh: "Atualizar",
      filters: "Filtros",
    },
  },
  // List endpoint translations
  list: {
    get: {
      title: "Lista de assinaturas",
      description: "Consulte todas as assinaturas",
      form: {
        title: "Gerenciamento de assinaturas",
        description: "Filtre e consulte as assinaturas",
      },
      searchFilters: {
        title: "Busca e filtros",
        description: "Filtre as assinaturas",
      },
      search: {
        label: "Buscar",
        description: "Busque pelo e-mail ou nome do usuário",
        placeholder: "Buscar assinaturas...",
      },
      status: {
        label: "Status",
        description: "Filtre pelo status da assinatura",
        placeholder: "Selecione o status...",
      },
      interval: {
        label: "Ciclo de cobrança",
        description: "Filtre pelo ciclo de cobrança",
        placeholder: "Qualquer ciclo",
      },
      provider: {
        label: "Provedor",
        description: "Filtre pelo provedor de pagamentos",
        placeholder: "Qualquer provedor",
      },
      dateFrom: {
        label: "De",
        description: "Data inicial do filtro",
      },
      dateTo: {
        label: "Até",
        description: "Data final do filtro",
      },
      sortingOptions: {
        title: "Ordenação",
        description: "Defina a ordem dos resultados",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Campo usado para ordenar",
        placeholder: "Selecione um campo...",
      },
      sortOrder: {
        label: "Ordem",
        description: "Sentido da ordenação",
        placeholder: "Selecione a ordem...",
      },
      response: {
        title: "Assinaturas",
        description: "Assinaturas que correspondem aos filtros",
        subscriptions: {
          id: "ID",
          userEmail: "E-mail",
          userName: "Nome",
          planId: "Plano",
          billingInterval: "Ciclo",
          status: "Status",
          createdAt: "Início",
          currentPeriodEnd: "Fim do período",
          cancelAtPeriodEnd: "Cancelar no fim do período",
          canceledAt: "Cancelada em",
          cancellationReason: "Motivo do cancelamento",
          provider: "Provedor",
          providerSubscriptionId: "ID no provedor",
        },
        totalCount: "Total de assinaturas",
        pageCount: "Total de páginas",
      },
      page: { label: "Página" },
      limit: { label: "Por página" },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso restrito a administradores",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível consultar as assinaturas",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Erro inesperado",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma assinatura encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas",
        },
      },
      success: { title: "Sucesso", description: "Assinaturas consultadas" },
    },
    widget: {
      noSubscriptions: "Nenhuma assinatura encontrada.",
      noMatchingSubscriptions: "Nenhuma assinatura corresponde aos filtros.",
      searchPlaceholder: "Busque por e-mail ou nome...",
      refresh: "Atualizar",
      viewStats: "Estatísticas",
    },
  },
  // Purchases endpoint translations
  purchases: {
    get: {
      title: "Compras de créditos",
      description: "Histórico de compras de pacotes de créditos",
      form: {
        title: "Histórico de compras",
        description: "Consulte as compras de pacotes de créditos",
      },
      searchFilters: {
        title: "Busca e filtros",
        description: "Filtre as compras",
      },
      search: {
        label: "Buscar",
        description: "Busque pelo e-mail do usuário",
        placeholder: "Buscar compras...",
      },
      packType: {
        label: "Tipo de pacote",
        description: "Filtre por tipo de pacote de créditos",
        placeholder: "Qualquer tipo",
      },
      source: {
        label: "Origem",
        description: "Filtre pela origem da compra",
        placeholder: "Qualquer origem",
      },
      dateFrom: {
        label: "De",
        description: "Data inicial do filtro",
      },
      dateTo: {
        label: "Até",
        description: "Data final do filtro",
      },
      sortingOptions: {
        title: "Ordenação",
        description: "Defina a ordem dos resultados",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Campo usado para ordenar",
        placeholder: "Selecione um campo...",
      },
      sortOrder: {
        label: "Ordem",
        description: "Sentido da ordenação",
        placeholder: "Selecione a ordem...",
      },
      response: {
        title: "Compras",
        description: "Histórico de compras de pacotes de créditos",
        purchases: {
          id: "ID",
          userEmail: "E-mail",
          userName: "Nome",
          packType: "Tipo",
          source: "Origem",
          originalAmount: "Valor",
          remaining: "Saldo restante",
          expiresAt: "Vencimento",
          createdAt: "Comprados",
        },
        totalCount: "Total de compras",
        pageCount: "Total de páginas",
      },
      page: { label: "Página" },
      limit: { label: "Por página" },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso restrito a administradores",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível consultar as compras",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Erro inesperado",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhuma compra encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas",
        },
      },
      success: { title: "Sucesso", description: "Compras consultadas" },
    },
    widget: {
      noPurchases: "Nenhuma compra de pacote de créditos encontrada.",
      noMatchingPurchases: "Nenhuma compra corresponde aos filtros.",
      searchPlaceholder: "Busque por e-mail...",
      refresh: "Atualizar",
      expired: "Expirado",
      neverExpires: "Não expira",
    },
  },
  // Referrals endpoint translations
  referrals: {
    get: {
      title: "Painel de indicações",
      description: "Códigos de indicação, ganhos e repasses",
      form: {
        title: "Gerenciamento de indicações",
        description: "Gerencie o programa de indicações",
      },
      searchFilters: {
        title: "Busca e filtros",
        description: "Filtre os dados de indicações",
      },
      search: {
        label: "Buscar",
        description: "Busque pelo e-mail do usuário",
        placeholder: "Buscar indicações...",
      },
      payoutStatus: {
        label: "Status do repasse",
        description: "Filtre pelo status da solicitação de repasse",
        placeholder: "Qualquer status",
      },
      dateFrom: {
        label: "De",
        description: "Data inicial do filtro",
      },
      dateTo: {
        label: "Até",
        description: "Data final do filtro",
      },
      sortingOptions: {
        title: "Ordenação",
        description: "Defina a ordem dos resultados",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Campo usado para ordenar",
        placeholder: "Selecione um campo...",
      },
      sortOrder: {
        label: "Ordem",
        description: "Sentido da ordenação",
        placeholder: "Selecione a ordem...",
      },
      response: {
        title: "Indicações",
        description: "Dados do programa de indicações",
        summary: {
          title: "Resumo",
          description: "Estatísticas gerais de indicações",
          totalCodes: { label: "Total de códigos" },
          totalSignups: { label: "Total de cadastros" },
          totalEarned: { label: "Total ganho" },
          totalPaidOut: { label: "Total repassado" },
          pendingPayouts: { label: "Repasses pendentes" },
        },
        codes: {
          code: "Código",
          ownerEmail: "Titular",
          ownerName: "Nome",
          currentUses: "Cliques",
          totalSignups: "Cadastros",
          totalEarned: "Ganhos",
          isActive: "Ativo",
          createdAt: "Criação",
        },
        payoutRequests: {
          id: "ID",
          userEmail: "Usuário",
          amountCents: "Valor",
          currency: "Moeda",
          status: "Status",
          walletAddress: "Carteira",
          adminNotes: "Observações",
          rejectionReason: "Motivo da rejeição",
          createdAt: "Solicitação",
          processedAt: "Processamento",
        },
        totalCount: "Total",
        pageCount: "Total de páginas",
      },
      page: { label: "Página" },
      limit: { label: "Por página" },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso restrito a administradores",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível consultar as indicações",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Erro inesperado",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhum dado de indicações encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas",
        },
      },
      success: { title: "Sucesso", description: "Indicações consultadas" },
    },
    post: {
      title: "Processamento de repasse",
      description: "Aprove, rejeite ou conclua uma solicitação de repasse",
      form: {
        title: "Processamento de repasse",
        description: "Processe uma solicitação de repasse",
      },
      requestId: {
        label: "ID da solicitação",
        description: "Solicitação de repasse a processar",
        placeholder: "Digite o ID da solicitação...",
      },
      action: {
        label: "Ação",
        description: "Ação a executar",
        placeholder: "Selecione uma ação...",
      },
      adminNotes: {
        label: "Observações da administração",
        description: "Observações opcionais",
        placeholder: "Adicione observações...",
      },
      rejectionReason: {
        label: "Motivo da rejeição",
        description: "Obrigatório em caso de rejeição",
        placeholder: "Digite o motivo...",
      },
      response: {
        title: "Resultado",
        description: "Resultado da ação",
        success: "Sucesso",
        message: "Mensagem",
      },
      errors: {
        unauthorized: {
          title: "Não autorizado",
          description: "Entre para continuar",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso restrito a administradores",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível processar o repasse",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Erro inesperado",
        },
        conflict: {
          title: "Conflito",
          description: "O repasse já foi processado",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar",
        },
        notFound: {
          title: "Não encontrado",
          description: "Solicitação de repasse não encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Alterações não salvas",
        },
      },
      success: { title: "Sucesso", description: "Repasse processado" },
    },
    widget: {
      noReferrals: "Nenhum código de indicação encontrado.",
      noPayouts: "Nenhuma solicitação de repasse.",
      approve: "Aprovar",
      reject: "Rejeitar",
      complete: "Concluir",
      sectionCodes: "Códigos de indicação",
      sectionPayouts: "Solicitações de repasse",
      refresh: "Atualizar",
      codeActive: "Ativo",
      codeInactive: "Inativo",
      clicks: "cliques",
      signups: "cadastros",
      earned: "em ganhos",
      confirm: {
        title: "Confirmar ação no repasse",
        description:
          "Quer mesmo prosseguir com esta ação no repasse? Depois de confirmar, você não poderá desfazê-la.",
        cancel: "Cancelar",
        proceed: "Prosseguir",
      },
    },
  },
  // Enum translations
  enums: {
    subscriptionStatusFilter: {
      incomplete: "Incompleta",
      incompleteExpired: "Incompleta e expirada",
      all: "Todos",
      active: "Ativa",
      trialing: "Em período de teste",
      pastDue: "Em atraso",
      canceled: "Cancelada",
      unpaid: "Não paga",
      paused: "Pausada",
    },
    billingIntervalFilter: {
      any: "Qualquer",
      monthly: "Mensal",
      yearly: "Anual",
    },
    providerFilter: {
      any: "Qualquer",
      stripe: "Stripe",
      whop: "Whop",
      nowpayments: "NowPayments",
    },
    subscriptionSortField: {
      periodEnd: "Fim do período",
      createdAt: "Data de criação",
      status: "Status",
      interval: "Ciclo",
      userEmail: "E-mail do usuário",
    },
    sortOrder: {
      asc: "Crescente",
      desc: "Decrescente",
    },
    creditPackTypeFilter: {
      any: "Qualquer",
      subscription: "Assinatura",
      permanent: "Permanente",
      bonus: "Bônus",
      earned: "Ganhos",
    },
    creditPackSourceFilter: {
      any: "Qualquer",
      stripePurchase: "Compra via Stripe",
      stripeSubscription: "Créditos da assinatura",
      adminGrant: "Créditos concedidos pela administração",
      referralEarning: "Ganhos por indicação",
    },
    purchaseSortField: {
      createdAt: "Data de criação",
      amount: "Valor",
      type: "Tipo",
      userEmail: "E-mail do usuário",
    },
    payoutStatusFilter: {
      all: "Todos",
      pending: "Pendente",
      approved: "Aprovada",
      rejected: "Rejeitada",
      processing: "Em processamento",
      completed: "Concluída",
      failed: "Com falha",
    },
    referralSortField: {
      createdAt: "Data de criação",
      earnings: "Total de ganhos",
      signups: "Cadastros",
    },
    payoutAction: {
      approve: "Aprovar",
      reject: "Rejeitar",
      complete: "Concluir",
    },
  },
};
