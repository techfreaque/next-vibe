import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",
  tags: {
    create: "Criar",
    admin: "Administrador",
    user: "Usuário",
    view: "Ver",
    stats: "Estatísticas",
  },
  create: {
    category: "Usuários",
    tags: {
      create: "Criar",
      admin: "Administrador",
    },
    post: {
      title: "Criar usuário",
      description: "Crie uma conta de usuário",
      form: {
        title: "Novo usuário",
        description: "Preencha os dados do novo usuário",
      },
      email: {
        label: "Endereço de e-mail",
        description: "E-mail usado para entrar na conta e receber comunicações",
      },
      password: {
        label: "Senha",
        description: "Senha segura para a conta do usuário",
      },
      privateName: {
        label: "Nome privado",
        description:
          "Nome completo registrado, que só os administradores podem ver",
      },
      publicName: {
        label: "Nome público",
        description: "Nome que aparece para todos os usuários",
      },
      firstName: {
        label: "Primeiro nome",
        description: "Primeiro nome do usuário",
      },
      lastName: {
        label: "Sobrenome",
        description: "Sobrenome do usuário",
      },
      company: {
        label: "Empresa",
        description: "Empresa ou organização do usuário",
      },
      phone: {
        label: "Número de telefone",
        description: "Telefone de contato do usuário",
      },
      preferredContactMethod: {
        label: "Canal de contato preferido",
        description: "Como o usuário prefere receber contatos",
      },
      roles: {
        label: "Perfis de acesso do usuário",
        description: "Atribua perfis de acesso ao usuário",
      },
      imageUrl: {
        label: "URL da foto de perfil",
        description: "URL da foto de perfil do usuário",
      },
      bio: {
        label: "Biografia",
        description: "Breve descrição do usuário",
      },
      website: {
        label: "Site",
        description: "Site pessoal ou profissional do usuário",
      },
      jobTitle: {
        label: "Cargo",
        description: "Cargo ou função do usuário",
      },
      emailVerified: {
        label: "E-mail confirmado",
        description: "Indica se o usuário confirmou o e-mail",
      },
      isActive: {
        label: "Conta ativa",
        description: "Indica se a conta do usuário está ativa",
      },
      leadId: {
        label: "ID do lead",
        description: "Identificador do lead vinculado",
      },
      country: {
        label: "País",
        description: "País de residência do usuário",
      },
      language: {
        label: "Idioma",
        description: "Idioma preferido do usuário",
      },
      response: {
        title: "Usuário criado",
        description: "Dados do usuário recém-criado",
        id: {
          content: "ID do usuário",
        },
        leadId: {
          content: "ID do lead vinculado",
        },
        country: {
          label: "País",
          description: "País de residência do usuário",
        },
        language: {
          label: "Idioma",
          description: "Idioma preferido do usuário",
        },
        email: {
          content: "Endereço de e-mail",
        },
        privateName: {
          content: "Nome privado",
        },
        publicName: {
          content: "Nome público",
        },
        firstName: {
          content: "Primeiro nome",
        },
        lastName: {
          content: "Sobrenome",
        },
        company: {
          content: "Empresa",
        },
        phone: {
          content: "Número de telefone",
        },
        preferredContactMethod: {
          content: "Canal de contato preferido",
        },
        imageUrl: {
          content: "Foto de perfil",
        },
        bio: {
          content: "Biografia",
        },
        website: {
          content: "Site",
        },
        jobTitle: {
          content: "Cargo",
        },
        emailVerified: {
          content: "E-mail confirmado",
        },
        isActive: {
          content: "Conta ativa",
        },
        stripeCustomerId: {
          content: "ID do cliente no Stripe",
        },
        userRoles: {
          content: "Perfis de acesso do usuário",
          id: {
            content: "ID do perfil de acesso",
          },
          role: {
            content: "Perfil de acesso",
          },
        },
        createdAt: {
          content: "Data de criação",
        },
        updatedAt: {
          content: "Última atualização",
        },
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre na sua conta para criar usuários",
        },
        validation: {
          title: "Falha na validação",
          description: "Confira os dados do formulário e tente de novo",
        },
        server: {
          title: "Erro no servidor",
          description: "Um erro no servidor impediu a criação do usuário",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao criar o usuário",
        },
        network: {
          title: "Erro de conexão",
          description: "A conexão falhou durante a criação do usuário",
        },
        forbidden: {
          title: "Acesso proibido",
          description: "Você não tem permissão para criar usuários",
        },
        notFound: {
          title: "Recurso não encontrado",
          description:
            "Não foi possível encontrar um recurso necessário para criar o usuário",
        },
        conflict: {
          title: "Usuário já cadastrado",
          description: "Já existe um usuário com este e-mail",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você perderá as alterações que ainda não salvou",
        },
        internal: {
          title: "Erro interno",
          description: "Ocorreu um erro interno ao criar o usuário",
        },
      },
      sms: {
        errors: {
          welcome_failed: {
            title: "Falha no SMS de boas-vindas",
            description:
              "Não foi possível enviar o SMS de boas-vindas ao usuário",
          },
          verification_failed: {
            title: "Falha no SMS de verificação",
            description:
              "Não foi possível enviar o SMS de verificação ao usuário",
          },
        },
      },
      success: {
        title: "Usuário criado",
        description: "A nova conta de usuário está pronta",
        message: {
          content: "Usuário criado",
        },
        created: {
          content: "Criado",
        },
      },
    },
    widget: {
      headerCreated: "Usuário criado",
      headerCreate: "Criar usuário",
      headerSubtitle: "Crie uma conta para um administrador ou cliente",
      activeBadge: "Ativo",
      verifiedBadge: "Confirmado",
      copiedTooltip: "Copiado!",
      copyUserIdTooltip: "Copiar ID do usuário",
      copyIdButton: "Copiar ID",
      copiedButton: "Copiado!",
      viewUserButton: "Ver usuário",
      fullProfileButton: "Perfil completo",
      creditHistoryButton: "Histórico de créditos",
      createAnotherButton: "Criar outro usuário",
      createdPrefix: "Criado",
    },
    email: {
      users: {
        welcome: {
          greeting: "Boas-vindas à nossa plataforma, {{firstName}}!",
          preview: "Sua conta já está pronta",
          subject: "Boas-vindas à {{companyName}}! Sua conta está pronta",
          introduction:
            "Oi, {{firstName}}! Sua conta já está pronta. Entre para acessar todos os recursos da plataforma.",
          accountDetails: "Dados da conta",
          email: "E-mail",
          name: "Nome",
          publicName: "Nome de exibição",
          company: "Empresa",
          phone: "Telefone",
          nextSteps: "Próximos passos",
          loginButton: "Entrar",
          support:
            "Ficou com alguma dúvida? Fale com nossa equipe de suporte a qualquer momento.",
        },
        admin: {
          newUser: "Novo usuário cadastrado",
          preview: "A conta de {{firstName}} {{lastName}} foi criada",
          subject: "Nova conta de usuário de {{firstName}} {{lastName}}",
          notification: "Confira abaixo os dados da nova conta de usuário.",
          userDetails: "Dados do usuário",
          viewUser: "Ver perfil do usuário",
        },
        errors: {
          missing_data:
            "Faltam dados do usuário para preencher o modelo de e-mail",
        },
        error: {
          general: {
            internal_server_error: "Ocorreu um erro interno no servidor",
          },
        },
        labels: {
          id: "ID:",
          email: "E-mail:",
          name: "Nome:",
          privateName: "Nome completo:",
          publicName: "Nome de exibição:",
          company: "Empresa:",
          created: "Data de criação:",
          leadId: "ID do lead:",
        },
      },
    },
    sms: {
      welcome: {
        message:
          "Boas-vindas, {{firstName}}! Sua conta já está pronta. Acesse {{appUrl}}",
      },
      verification: {
        message:
          "{{firstName}}, seu código de verificação é {{code}}. Digite-o em até 10 minutos.",
      },
      errors: {
        welcome_failed: {
          title: "Falha no SMS de boas-vindas",
          description:
            "Não foi possível enviar o SMS de boas-vindas ao usuário",
        },
        verification_failed: {
          title: "Falha no SMS de verificação",
          description:
            "Não foi possível enviar o SMS de verificação ao usuário",
        },
      },
    },
  },
  list: {
    get: {
      title: "Lista de usuários",
      description: "Busque e filtre usuários",
      form: {
        title: "Gerenciar usuários",
        description: "Gerencie usuários e filtre a lista",
      },
      actions: {
        refresh: "Atualizar",
        refreshing: "Atualizando…",
      },
      // Search & Filters section
      searchFilters: {
        title: "Busca e filtros",
        description: "Use os filtros para encontrar usuários",
      },
      search: {
        label: "Buscar",
        description: "Busque usuários por nome ou e-mail",
        placeholder: "Buscar usuários…",
      },
      status: {
        label: "Status",
        description: "Filtre usuários por status",
        placeholder: "Selecione o status…",
      },
      role: {
        label: "Perfil de acesso",
        description: "Filtre usuários por perfil de acesso",
        placeholder: "Selecione o perfil de acesso…",
      },
      subscription: {
        label: "Assinatura",
        description: "Filtre pelo status da assinatura",
        placeholder: "Qualquer status de assinatura",
      },
      creditActivity: {
        label: "Atividade de créditos",
        description: "Filtre por compra ou gasto de créditos",
        placeholder: "Qualquer atividade de créditos",
      },
      threads: {
        label: "Conversas",
        description: "Filtre por usuários com ou sem conversas",
        placeholder: "Qualquer situação de conversa",
      },
      referralActivity: {
        label: "Atividade de indicações",
        description:
          "Filtre por link de indicação, cliques, cadastros ou assinantes pagantes",
        placeholder: "Qualquer atividade de indicações",
      },
      // Sorting section
      sortingOptions: {
        title: "Ordenação",
        description: "Escolha como ordenar os resultados",
      },
      sortBy: {
        label: "Ordenar por",
        description: "Campo usado para ordenar os resultados",
        placeholder: "Selecione o campo de ordenação…",
      },
      sortOrder: {
        label: "Ordem",
        description: "Sentido da ordenação",
        placeholder: "Selecione a ordem…",
      },
      // Response section
      response: {
        title: "Usuários",
        description: "Usuários que correspondem aos critérios",
        users: {
          id: "ID do usuário",
          email: "E-mail",
          privateName: "Nome privado",
          publicName: "Nome público",
          isActive: "Ativo",
          emailVerified: "Confirmado",
          createdAt: "Criado",
          updatedAt: "Última atualização",
          referralCode: "Código de indicação usado",
          referredByUserId: "Indicado por",
          totalReferrals: "Indicações feitas",
        },
        totalCount: "Total de usuários",
        pageCount: "Total de páginas",
      },
      // Pagination section
      page: {
        label: "Página",
      },
      limit: {
        label: "Por página",
      },
      // Error messages
      errors: {
        unauthorized: {
          title: "Sem autorização",
          description: "Entre na sua conta para ver os usuários",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros inválidos",
        },
        forbidden: {
          title: "Acesso proibido",
          description: "Você não tem permissão para ver os usuários",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível consultar os usuários",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        conflict: {
          title: "Conflito",
          description: "Um conflito impediu a listagem de usuários",
        },
        network: {
          title: "Erro de conexão",
          description: "Não foi possível conectar ao servidor",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhum usuário encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações que ainda não salvou",
        },
      },
      success: {
        title: "Concluído",
        description: "A lista de usuários está disponível",
      },
    },
    // Legacy keys for backward compatibility
    title: "Listar usuários",
    description: "Liste, busque e filtre usuários",
    category: "Usuários",
    tag: "Listar",
    container: {
      title: "Lista de usuários",
      description: "Busque e filtre usuários",
    },
    response: {
      summary: {
        title: "Resumo dos usuários",
        description: "Estatísticas da lista de usuários",
      },
      users: {
        title: "Usuários",
      },
      user: {
        title: "Usuário",
        id: "ID do usuário",
        email: "E-mail",
        privateName: "Nome privado",
        publicName: "Nome público",
        firstName: "Primeiro nome",
        lastName: "Sobrenome",
        company: "Empresa",
        phone: "Telefone",
        isActive: "Ativo",
        emailVerified: "E-mail confirmado",
        role: "Perfil de acesso",
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
      },
      total: {
        content: "Total de usuários",
      },
      page: {
        content: "Página atual",
      },
      limit: {
        content: "Usuários por página",
      },
      totalPages: {
        content: "Total de páginas",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para ver os usuários",
      },
      validation: {
        title: "Falha na validação",
        description: "Os parâmetros da lista de usuários são inválidos",
      },
      forbidden: {
        title: "Acesso proibido",
        description: "Você não tem permissão para ver os usuários",
      },
      server: {
        title: "Erro no servidor",
        description: "Um erro no servidor impediu a consulta de usuários",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao listar usuários",
      },
      conflict: {
        title: "Conflito",
        description: "Um conflito impediu a listagem de usuários",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor",
      },
      notFound: {
        title: "Usuários não encontrados",
        description: "Nenhum usuário corresponde aos critérios",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você perderá as alterações que ainda não salvou",
      },
      internal: {
        title: "Erro interno",
        description: "Ocorreu um erro interno ao listar usuários",
      },
    },
    post: {
      title: "Listar",
      description: "Endpoint de listagem",
      form: {
        title: "Configurar lista",
        description: "Ajuste os parâmetros da lista",
      },
      response: {
        title: "Resposta",
        description: "Dados retornados pela listagem",
      },
      errors: {
        unauthorized: {
          title: "Sem autorização",
          description: "Autenticação obrigatória",
        },
        validation: {
          title: "Erro de validação",
          description: "Parâmetros de solicitação inválidos",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno no servidor",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro desconhecido",
        },
        network: {
          title: "Erro de conexão",
          description: "Ocorreu um erro de conexão",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Acesso proibido",
        },
        notFound: {
          title: "Não encontrado",
          description: "Recurso não encontrado",
        },
        conflict: {
          title: "Conflito",
          description: "Ocorreu um conflito de dados",
        },
      },
      success: {
        title: "Concluído",
        description: "Operação concluída",
      },
    },
    widget: {
      statusActive: "Ativo",
      statusInactive: "Inativo",
      statusUnverified: "Pendente de confirmação",
      joined: "Data de cadastro",
      creditHistory: "Histórico de créditos",
      view: "Ver",
      edit: "Editar",
      delete: "Excluir",
      stats: "Estatísticas",
      graphs: "Gráficos",
      newUser: "Novo usuário",
      searchPlaceholder: "Busque por nome ou e-mail… (Ctrl+F)",
      roleFilterLabel: "Perfil de acesso",
      sortLabel: "Ordenar:",
      clearFilters: "Limpar filtros",
      noUsersMatchFilters: "Nenhum usuário corresponde aos filtros.",
      noUsersFound: "Nenhum usuário encontrado.",
      userStatistics: "Estatísticas de usuários",
      refresh: "Atualizar",
      roleAll: "Todos",
      roleAdmin: "Administrador",
      roleCustomer: "Cliente",
      rolePartnerAdmin: "Administrador do parceiro",
      rolePartnerEmployee: "Funcionário do parceiro",
      statusAll: "Todos",
      sortNewest: "Mais recentes",
      sortOldest: "Mais antigos",
      sortNameAZ: "Nome de A a Z",
      sortNameZA: "Nome de Z a A",
      sortEmailAZ: "E-mail de A a Z",
      of: "de",
      usersShown: "usuários exibidos",
      paginationPage: "Página",
      paginationOf: "de",
      paginationSeparator: "·",
      paginationUsers: "usuários",
    },
    enums: {
      userSortField: {
        createdAt: "Data de criação",
        updatedAt: "Última atualização",
        email: "E-mail",
        privateName: "Nome privado",
        publicName: "Nome público",
        firstName: "Primeiro nome",
        lastName: "Sobrenome",
        company: "Empresa",
        lastLogin: "Último login",
      },
      sortOrder: {
        asc: "Crescente",
        desc: "Decrescente",
      },
      userStatusFilter: {
        all: "Todos",
        active: "Ativo",
        inactive: "Inativo",
        pending: "Pendente",
        suspended: "Suspenso",
        emailVerified: "E-mail confirmado",
        emailUnverified: "E-mail pendente de confirmação",
      },
      userStatus: {
        active: "Ativo",
        inactive: "Inativo",
        pending: "Pendente",
        suspended: "Suspenso",
      },
      userRoleFilter: {
        all: "Todos",
        user: "Usuário",
        public: "Público",
        customer: "Cliente",
        moderator: "Moderador",
        partnerAdmin: "Administrador do parceiro",
        partnerEmployee: "Funcionário do parceiro",
        admin: "Administrador",
        superAdmin: "Superadministrador",
      },
      subscriptionPresenceFilter: {
        any: "Qualquer",
        hasActive: "Com assinatura ativa",
        hadAny: "Já teve assinatura",
        never: "Nunca assinou",
      },
      creditActivityFilter: {
        any: "Qualquer",
        boughtPack: "Comprou pacote de créditos",
        spentCredits: "Gastou créditos",
        neverSpent: "Nunca gastou créditos",
      },
      threadsFilter: {
        any: "Qualquer",
        hasThreads: "Com conversas",
        noThreads: "Sem conversas",
      },
      referralActivityFilter: {
        any: "Qualquer",
        hasCode: "Tem link de indicação",
        hasClicks: "Recebeu cliques no link de indicação",
        hasSignups: "Gerou cadastros por indicação",
        hasSubscribers: "Indicou assinantes pagantes",
      },
    },
  },
  stats: {
    title: "Estatísticas de usuários",
    description: "Métricas e estatísticas de usuários",
    category: "Usuários",
    tag: "Estatísticas",
    container: {
      title: "Painel de estatísticas de usuários",
      description: "Consulte as métricas e estatísticas de usuários",
    },
    actions: {
      refresh: "Atualizar",
      refreshing: "Atualizando…",
    },
    basicFilters: {
      title: "Filtros básicos",
      description: "Filtre usuários por status e perfil de acesso",
    },
    subscriptionFilters: {
      title: "Filtros de assinatura",
      description: "Filtre por assinatura e pagamento",
    },
    locationFilters: {
      title: "Filtros de localização",
      description: "Filtre por país e idioma",
    },
    timePeriodOptions: {
      title: "Configurações de período",
      description: "Ajuste o período e as configurações do gráfico",
    },
    sections: {
      filterOptions: {
        title: "Opções de filtro",
        description: "Configure os filtros das estatísticas de usuários",
      },
    },
    fields: {
      status: {
        label: "Filtro por status",
        description: "Filtre as estatísticas pelo status do usuário",
      },
      role: {
        label: "Filtro por perfil de acesso",
        description: "Filtre as estatísticas pelo perfil de acesso do usuário",
      },
      country: {
        label: "Filtro por país",
        description: "Filtre as estatísticas por país",
        placeholder: "Selecione o país…",
      },
      language: {
        label: "Filtro por idioma",
        description: "Filtre as estatísticas por idioma",
        placeholder: "Selecione o idioma…",
      },
      search: {
        label: "Buscar",
        description: "Busque usuários para consultar as estatísticas",
        placeholder: "Digite o termo de busca…",
      },
      chartType: {
        label: "Tipo de gráfico",
        description: "Escolha o tipo de gráfico que será exibido",
      },
      dateRangePreset: {
        label: "Intervalo predefinido",
        description: "Escolha um intervalo de datas predefinido",
      },
      includeComparison: {
        label: "Incluir comparação",
        description: "Compare os dados com o período anterior",
      },
      timePeriod: {
        label: "Período",
        description: "Escolha o período das estatísticas",
      },
      subscriptionStatus: {
        label: "Status da assinatura",
        description: "Filtre pelo status da assinatura",
      },
      paymentMethod: {
        label: "Forma de pagamento",
        description: "Filtre pela forma de pagamento",
      },
    },
    response: {
      overviewStats: {
        title: "Estatísticas gerais",
        description: "Visão geral das estatísticas de usuários",
        totalUsers: {
          label: "Total de usuários",
        },
        activeUsers: {
          label: "Usuários ativos",
        },
        inactiveUsers: {
          label: "Usuários inativos",
        },
        newUsers: {
          label: "Novos usuários",
        },
      },
      emailStats: {
        title: "Estatísticas de e-mail",
        description: "Estatísticas de confirmação de e-mail dos usuários",
        emailVerifiedUsers: {
          label: "E-mails confirmados",
        },
        emailUnverifiedUsers: {
          label: "E-mails pendentes de confirmação",
        },
        verificationRate: {
          label: "Taxa de confirmação",
        },
      },
      profileStats: {
        title: "Estatísticas dos perfis",
        description: "Estatísticas de preenchimento dos perfis de usuário",
        complete: {
          title: "Preenchimento dos perfis",
          description: "Métricas detalhadas de preenchimento dos perfis",
          usersWithPhone: {
            content: "Usuários com telefone",
          },
          usersWithBio: {
            content: "Usuários com biografia",
          },
          usersWithWebsite: {
            content: "Usuários com site",
          },
          usersWithJobTitle: {
            content: "Usuários com cargo",
          },
          usersWithImage: {
            content: "Usuários com foto de perfil",
          },
          completionRate: {
            content: "Taxa de preenchimento dos perfis",
          },
        },
      },
      subscriptionStats: {
        title: "Estatísticas de assinaturas",
        description: "Distribuição das assinaturas dos usuários",
        activeSubscriptions: {
          label: "Ativo",
        },
        canceledSubscriptions: {
          label: "Canceladas",
        },
        expiredSubscriptions: {
          label: "Vencidas",
        },
        noSubscription: {
          label: "Sem assinatura",
        },
        subscriptionChart: {
          label: "Distribuição das assinaturas",
          description: "Gráfico de assinaturas por status",
        },
      },
      paymentStats: {
        title: "Estatísticas de pagamentos",
        description: "Estatísticas de receita e transações",
        totalRevenue: {
          label: "Receita total",
        },
        transactionCount: {
          label: "Transações",
        },
        averageOrderValue: {
          label: "Valor médio por pedido",
        },
        refundRate: {
          label: "Taxa de reembolso",
        },
      },
      roleStats: {
        title: "Estatísticas de perfis de acesso",
        description: "Distribuição dos usuários por perfil de acesso",
        publicUsers: {
          label: "Público",
        },
        customerUsers: {
          label: "Clientes",
        },
        partnerAdminUsers: {
          label: "Administradores de parceiros",
        },
        partnerEmployeeUsers: {
          label: "Funcionários de parceiros",
        },
        adminUsers: {
          label: "Administradores",
        },
        roleChart: {
          label: "Distribuição por perfil de acesso",
          description: "Gráfico de usuários por perfil de acesso",
        },
      },
      timeStats: {
        title: "Estatísticas por período",
        description:
          "Cadastros e crescimento da base de usuários ao longo do tempo",
        usersCreatedToday: {
          label: "Hoje",
        },
        usersCreatedThisWeek: {
          label: "Esta semana",
        },
        usersCreatedThisMonth: {
          label: "Este mês",
        },
        usersCreatedLastMonth: {
          label: "Mês passado",
        },
        growthRate: {
          label: "Taxa de crescimento",
        },
      },
      companyStats: {
        title: "Estatísticas de empresas",
        description: "Estatísticas de usuários por empresa",
        uniqueCompanies: {
          content: "Empresas distintas",
        },
      },
      // Keep the flat structure for backward compatibility
      totalUsers: {
        content: "Total de usuários",
      },
      activeUsers: {
        content: "Usuários ativos",
      },
      inactiveUsers: {
        content: "Usuários inativos",
      },
      newUsers: {
        content: "Novos usuários",
      },
      emailVerifiedUsers: {
        content: "Usuários com e-mail confirmado",
      },
      emailUnverifiedUsers: {
        content: "Usuários com e-mail pendente de confirmação",
      },
      verificationRate: {
        content: "Taxa de confirmação de e-mail",
      },
      usersWithPhone: {
        content: "Usuários com telefone",
      },
      usersWithBio: {
        content: "Usuários com biografia",
      },
      usersWithWebsite: {
        content: "Usuários com site",
      },
      usersWithJobTitle: {
        content: "Usuários com cargo",
      },
      usersWithImage: {
        content: "Usuários com foto de perfil",
      },
      usersWithStripeId: {
        content: "Usuários com ID no Stripe",
      },
      usersWithoutStripeId: {
        content: "Usuários sem ID no Stripe",
      },
      stripeIntegrationRate: {
        content: "Taxa de integração com o Stripe",
      },
      usersWithLeadId: {
        content: "Usuários com ID de lead",
      },
      usersWithoutLeadId: {
        content: "Usuários sem ID de lead",
      },
      leadAssociationRate: {
        content: "Taxa de vínculo com leads",
      },
      publicUsers: {
        content: "Usuários públicos",
      },
      customerUsers: {
        content: "Usuários com perfil de cliente",
      },
      partnerAdminUsers: {
        content: "Administradores de parceiros",
      },
      partnerEmployeeUsers: {
        content: "Funcionários de parceiros",
      },
      adminUsers: {
        content: "Usuários com perfil de administrador",
      },
      uniqueCompanies: {
        content: "Empresas distintas",
      },
      usersCreatedToday: {
        content: "Usuários cadastrados hoje",
      },
      usersCreatedThisWeek: {
        content: "Usuários cadastrados esta semana",
      },
      usersCreatedThisMonth: {
        content: "Usuários cadastrados este mês",
      },
      usersCreatedLastMonth: {
        content: "Usuários cadastrados no mês passado",
      },
      growthRate: {
        content: "Taxa de crescimento",
      },
      leadToUserConversionRate: {
        content: "Taxa de conversão de leads em usuários",
      },
      retentionRate: {
        content: "Taxa de retenção de usuários",
      },
      generatedAt: {
        content: "Data de geração das estatísticas",
      },
      growthMetrics: {
        title: "Métricas de crescimento",
        description: "Métricas de crescimento e conversão de usuários",
        growthChart: {
          label: "Crescimento da base de usuários ao longo do tempo",
          description: "Gráfico de tendências de cadastro de usuários",
        },
      },
      performanceRates: {
        title: "Indicadores de desempenho",
        description: "Métricas de desempenho e conversão de usuários",
        growthRate: {
          label: "Taxa de crescimento",
        },
        leadToUserConversionRate: {
          label: "Conversão de leads",
        },
        retentionRate: {
          label: "Taxa de retenção",
        },
      },
      businessInsights: {
        title: "Análise de negócios",
        description: "Dados e análises de negócios",
        uniqueCompanies: {
          label: "Empresas distintas",
        },
        generatedAt: {
          label: "Data de geração",
        },
      },
    },
    errors: {
      validation: {
        title: "Falha na validação",
        description: "Os parâmetros das estatísticas são inválidos",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para ver as estatísticas",
      },
      forbidden: {
        title: "Acesso proibido",
        description: "Você não tem permissão para ver as estatísticas",
      },
      notFound: {
        title: "Estatísticas não encontradas",
        description: "Não foi possível encontrar as estatísticas solicitadas",
      },
      conflict: {
        title: "Conflito",
        description: "Um conflito impediu a geração das estatísticas",
      },
      network: {
        title: "Erro de conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você perderá as alterações que ainda não salvou",
      },
      server: {
        title: "Erro no servidor",
        description: "Um erro no servidor impediu a geração das estatísticas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado ao gerar as estatísticas",
      },
    },
    enums: {
      subscriptionStatusFilter: {
        all: "Todos",
        active: "Ativo",
        trialing: "Em período de teste",
        pastDue: "Em atraso",
        canceled: "Canceladas",
        unpaid: "Não paga",
        paused: "Pausada",
        noSubscription: "Sem assinatura",
      },
      paymentMethodFilter: {
        all: "Todos",
        card: "Cartão",
        bankTransfer: "Transferência bancária",
        paypal: "PayPal",
        applePay: "Apple Pay",
        googlePay: "Google Pay",
        sepaDebit: "Débito SEPA",
        crypto: "Criptomoeda",
        noPaymentMethod: "Sem forma de pagamento",
      },
    },
    success: {
      title: "Estatísticas geradas",
      description: "As estatísticas de usuários estão disponíveis",
    },
    widget: {
      headerTitle: "Estatísticas de usuários",
      refresh: "Atualizar",
      labelTotalUsers: "Total de usuários",
      labelActiveUsers: "Usuários ativos",
      labelNewToday: "Novos hoje",
      labelNewThisWeek: "Novos esta semana",
      labelNewThisMonth: "Novos este mês",
      labelTotalRevenue: "Receita total",
      labelAvgRevenuePerUser: "Receita média por usuário",
      labelEmailVerified: "E-mail confirmado",
      labelVerificationRate: "Taxa de confirmação",
      labelEmailUnverified: "E-mail pendente de confirmação",
      labelGrowthRate: "Taxa de crescimento",
      labelLeadUserCvr: "Conversão de leads em usuários",
      labelRetentionRate: "Taxa de retenção",
      chartByRole: "Por perfil de acesso",
      chartBySubscriptionStatus: "Por status da assinatura",
      chartGrowthOverTime: "Crescimento ao longo do tempo",
      recentSignupsSummary: "Resumo de cadastros recentes",
      rowToday: "Hoje",
      rowThisWeek: "Esta semana",
      rowThisMonth: "Este mês",
      rowLastMonth: "Mês passado",
      generatedAt: "Data de geração:",
      filters: "Filtros",
      filtersTitle: "Opções de filtro",
      applyFilters: "Aplicar filtros",
      viewUsers: "Ver usuários",
      createUser: "Criar usuário",
    },
  },
  user: {
    category: "Usuários",
    tag: "Gerenciar usuários",
    errors: {
      not_found: {
        title: "Usuário não encontrado",
        description: "Não foi possível encontrar o usuário solicitado",
      },
      internal: {
        title: "Erro interno",
        description:
          "Ocorreu um erro interno ao processar a solicitação do usuário",
      },
    },
    id: {
      category: "Usuários",
      tag: "Gerenciar usuários",

      id: {
        roles: {
          post: {
            title: "Adicionar perfil de acesso ao usuário",
            description:
              "Atribua um perfil de acesso a uma conta de usuário específica",
            container: {
              title: "Adicionar perfil de acesso",
              description:
                "Escolha um perfil de acesso para atribuir a este usuário",
            },
            id: {
              label: "ID do usuário",
              description:
                "Identificador único do usuário que receberá o perfil de acesso",
              placeholder: "Digite o ID do usuário…",
            },
            role: {
              label: "Perfil de acesso",
              description: "Perfil de acesso a atribuir ao usuário",
              placeholder: "Selecione um perfil de acesso…",
            },
            submit: {
              label: "Adicionar perfil de acesso",
            },
            response: {
              roleId: {
                content: "ID da atribuição do perfil de acesso",
              },
              userId: {
                content: "ID do usuário",
              },
              assignedRole: {
                content: "Perfil de acesso atribuído",
              },
            },
            errors: {
              unauthorized: {
                title: "Sem autorização",
                description:
                  "Entre na sua conta para gerenciar perfis de acesso",
              },
              validation: {
                title: "Falha na validação",
                description:
                  "Informe um ID de usuário e um perfil de acesso válidos",
              },
              forbidden: {
                title: "Acesso proibido",
                description:
                  "Só administradores podem gerenciar perfis de acesso",
              },
              notFound: {
                title: "Usuário não encontrado",
                description: "Não foi possível encontrar o usuário indicado",
              },
              conflict: {
                title: "Perfil de acesso já atribuído",
                description: "Este usuário já tem o perfil de acesso indicado",
              },
              network: {
                title: "Erro de conexão",
                description: "Não foi possível conectar ao servidor",
              },
              unsavedChanges: {
                title: "Alterações não salvas",
                description: "Você perderá as alterações que ainda não salvou",
              },
              server: {
                title: "Erro no servidor",
                description:
                  "Um erro no servidor impediu a atribuição do perfil de acesso",
              },
              unknown: {
                title: "Erro desconhecido",
                description:
                  "Ocorreu um erro inesperado ao atribuir o perfil de acesso",
              },
            },
            success: {
              title: "Perfil de acesso adicionado",
              description: "O usuário já tem o novo perfil de acesso",
            },
          },
          delete: {
            title: "Remover perfil de acesso do usuário",
            description:
              "Revogue um perfil de acesso de uma conta de usuário específica",
            container: {
              title: "Remover perfil de acesso",
              description:
                "Escolha o perfil de acesso que você quer revogar deste usuário",
            },
            id: {
              label: "ID do usuário",
              description:
                "Identificador único do usuário que perderá o perfil de acesso",
              placeholder: "Digite o ID do usuário…",
            },
            role: {
              label: "Perfil de acesso",
              description: "Perfil de acesso a revogar do usuário",
              placeholder: "Selecione um perfil de acesso…",
            },
            submit: {
              label: "Remover perfil de acesso",
            },
            response: {
              success: {
                content: "Perfil de acesso removido",
              },
            },
            errors: {
              unauthorized: {
                title: "Sem autorização",
                description:
                  "Entre na sua conta para gerenciar perfis de acesso",
              },
              validation: {
                title: "Falha na validação",
                description:
                  "Informe um ID de usuário e um perfil de acesso válidos",
              },
              forbidden: {
                title: "Acesso proibido",
                description:
                  "Só administradores podem gerenciar perfis de acesso",
              },
              notFound: {
                title: "Usuário não encontrado",
                description: "Não foi possível encontrar o usuário indicado",
              },
              conflict: {
                title: "Conflito",
                description:
                  "Há dependências que impedem a remoção do perfil de acesso",
              },
              network: {
                title: "Erro de conexão",
                description: "Não foi possível conectar ao servidor",
              },
              unsavedChanges: {
                title: "Alterações não salvas",
                description: "Você perderá as alterações que ainda não salvou",
              },
              server: {
                title: "Erro no servidor",
                description:
                  "Um erro no servidor impediu a remoção do perfil de acesso",
              },
              unknown: {
                title: "Erro desconhecido",
                description:
                  "Ocorreu um erro inesperado ao remover o perfil de acesso",
              },
            },
            success: {
              title: "Perfil de acesso removido",
              description: "O perfil de acesso foi revogado",
            },
          },
        },
        get: {
          title: "Consultar usuário",
          description: "Consulte os dados de um usuário específico",
          container: {
            title: "Dados do usuário",
            description: "Veja os dados completos do usuário",
          },
          id: {
            label: "ID do usuário",
            description: "Identificador único do usuário",
            placeholder: "Digite o ID do usuário…",
          },
          response: {
            userProfile: {
              title: "Perfil do usuário",
              description: "Dados completos do perfil do usuário",
              basicInfo: {
                title: "Dados básicos",
                description: "Dados essenciais do usuário",
                id: {
                  content: "ID do usuário",
                },
                email: {
                  content: "Endereço de e-mail",
                },
                privateName: {
                  content: "Nome privado",
                },
                publicName: {
                  content: "Nome público",
                },
                firstName: {
                  content: "Primeiro nome",
                },
                lastName: {
                  content: "Sobrenome",
                },
                company: {
                  content: "Empresa",
                },
              },
              contactDetails: {
                title: "Dados de contato",
                description: "Informações de contato do usuário",
                phone: {
                  content: "Número de telefone",
                },
                preferredContactMethod: {
                  content: "Canal de contato preferido",
                },
                website: {
                  content: "Site",
                },
              },
            },
            profileDetails: {
              title: "Detalhes do perfil",
              description: "Informações adicionais do perfil",
              imageUrl: {
                content: "Foto de perfil",
              },
              bio: {
                content: "Biografia",
              },
              jobTitle: {
                content: "Cargo",
              },
              leadId: {
                content: "ID do lead vinculado",
              },
            },
            accountStatus: {
              title: "Status da conta",
              description: "Informações sobre o status da conta do usuário",
              isActive: {
                content: "Conta ativa",
              },
              emailVerified: {
                content: "E-mail confirmado",
              },
              stripeCustomerId: {
                content: "ID do cliente no Stripe",
              },
              userRoles: {
                content: "Perfis de acesso do usuário",
              },
            },
            timestamps: {
              title: "Datas e horários",
              description: "Datas e horários de criação e atualização",
              createdAt: {
                content: "Data de criação",
              },
              updatedAt: {
                content: "Última atualização",
              },
            },
            referralInfo: {
              title: "Dados de indicação",
              description: "Cadeia de indicações e ganhos",
              referredByUserId: {
                content: "Indicado por (ID do usuário)",
              },
              referredByCode: {
                content: "Código de indicação usado",
              },
              totalReferrals: {
                content: "Usuários indicados",
              },
              totalEarnedCents: {
                content: "Total ganho (em centavos)",
              },
            },
            leadId: {
              content: "ID do lead vinculado",
            },
            email: {
              content: "Endereço de e-mail",
            },
            privateName: {
              content: "Nome privado",
            },
            publicName: {
              content: "Nome público",
            },
            firstName: {
              content: "Primeiro nome",
            },
            lastName: {
              content: "Sobrenome",
            },
            company: {
              content: "Empresa",
            },
            phone: {
              content: "Número de telefone",
            },
            preferredContactMethod: {
              content: "Canal de contato preferido",
            },
            imageUrl: {
              content: "Foto de perfil",
            },
            bio: {
              content: "Biografia",
            },
            website: {
              content: "Site",
            },
            jobTitle: {
              content: "Cargo",
            },
            emailVerified: {
              content: "E-mail confirmado",
            },
            isActive: {
              content: "Conta ativa",
            },
            stripeCustomerId: {
              content: "ID do cliente no Stripe",
            },
            userRoles: {
              content: "Perfis de acesso do usuário",
            },
            createdAt: {
              content: "Data de criação",
            },
            updatedAt: {
              content: "Última atualização",
            },
          },
          errors: {
            unauthorized: {
              title: "Acesso não autorizado",
              description: "Entre na sua conta para ver os dados do usuário",
            },
            validation: {
              title: "Falha na validação",
              description: "ID de usuário inválido",
            },
            forbidden: {
              title: "Acesso proibido",
              description: "Você não tem permissão para ver este usuário",
            },
            notFound: {
              title: "Usuário não encontrado",
              description: "Não foi possível encontrar o usuário solicitado",
            },
            conflict: {
              title: "Conflito",
              description: "Um conflito impediu a consulta do usuário",
            },
            network: {
              title: "Erro de conexão",
              description: "Não foi possível conectar ao servidor",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Você perderá as alterações que ainda não salvou",
            },
            server: {
              title: "Erro no servidor",
              description: "Um erro no servidor impediu a consulta do usuário",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro inesperado ao consultar o usuário",
            },
          },
          success: {
            title: "Dados do usuário carregados",
            description: "Os dados do usuário estão disponíveis",
          },
        },
        put: {
          title: "Atualizar usuário",
          description: "Atualize os dados e o perfil do usuário",
          container: {
            title: "Atualizar usuário",
            description: "Edite os dados e as configurações do usuário",
          },
          id: {
            label: "ID do usuário",
            description: "Identificador único do usuário a atualizar",
            placeholder: "Digite o ID do usuário…",
          },
          sections: {
            basicInfo: {
              title: "Dados básicos",
              description: "Atualize os dados básicos do usuário",
            },
            contactInfo: {
              title: "Informações de contato",
              description: "Atualize os dados de contato",
            },
            profileDetails: {
              title: "Detalhes do perfil",
              description: "Atualize as informações adicionais do perfil",
            },
            adminSettings: {
              title: "Configurações administrativas",
              description: "Atualize as configurações administrativas",
            },
          },
          email: {
            label: "Endereço de e-mail",
            description:
              "E-mail usado para entrar na conta e receber comunicações",
            placeholder: "Digite o endereço de e-mail…",
          },
          privateName: {
            label: "Nome privado",
            description:
              "Nome completo registrado, que só os administradores podem ver",
          },
          publicName: {
            label: "Nome público",
            description: "Nome que aparece para todos os usuários",
          },
          firstName: {
            label: "Primeiro nome",
            description: "Primeiro nome do usuário",
            placeholder: "Digite o primeiro nome…",
          },
          lastName: {
            label: "Sobrenome",
            description: "Sobrenome do usuário",
            placeholder: "Digite o sobrenome…",
          },
          company: {
            label: "Empresa",
            description: "Empresa ou organização do usuário",
            placeholder: "Digite o nome da empresa…",
          },
          phone: {
            label: "Número de telefone",
            description: "Telefone de contato do usuário",
            placeholder: "Digite o número de telefone…",
          },
          preferredContactMethod: {
            label: "Canal de contato preferido",
            description: "Como o usuário prefere receber contatos",
          },
          bio: {
            label: "Biografia",
            description: "Breve descrição do usuário",
            placeholder: "Escreva a biografia…",
          },
          website: {
            label: "Site",
            description: "Site pessoal ou profissional do usuário",
            placeholder: "Digite a URL do site…",
          },
          jobTitle: {
            label: "Cargo",
            description: "Cargo ou função do usuário",
            placeholder: "Digite o cargo…",
          },
          emailVerified: {
            label: "E-mail confirmado",
            description: "Indica se o usuário confirmou o e-mail",
          },
          isActive: {
            label: "Conta ativa",
            description: "Indica se a conta do usuário está ativa",
          },
          leadId: {
            label: "ID do lead",
            description: "Identificador do lead vinculado",
            placeholder: "Digite o ID do lead…",
          },
          isBanned: {
            label: "Banido",
            description: "Indica se o usuário está banido da plataforma",
          },
          bannedReason: {
            label: "Motivo do banimento",
            description: "Motivo pelo qual o usuário foi banido",
          },
          response: {
            leadId: {
              content: "ID do lead vinculado",
            },
            email: {
              content: "Endereço de e-mail",
            },
            privateName: {
              content: "Nome privado",
            },
            publicName: {
              content: "Nome público",
            },
            firstName: {
              content: "Primeiro nome",
            },
            lastName: {
              content: "Sobrenome",
            },
            company: {
              content: "Empresa",
            },
            phone: {
              content: "Número de telefone",
            },
            preferredContactMethod: {
              content: "Canal de contato preferido",
            },
            imageUrl: {
              content: "Foto de perfil",
            },
            bio: {
              content: "Biografia",
            },
            website: {
              content: "Site",
            },
            jobTitle: {
              content: "Cargo",
            },
            emailVerified: {
              content: "E-mail confirmado",
            },
            isActive: {
              content: "Conta ativa",
            },
            stripeCustomerId: {
              content: "ID do cliente no Stripe",
            },
            userRoles: {
              content: "Perfis de acesso do usuário",
            },
            createdAt: {
              content: "Data de criação",
            },
            updatedAt: {
              content: "Última atualização",
            },
          },
          errors: {
            unauthorized: {
              title: "Acesso não autorizado",
              description: "Entre na sua conta para atualizar usuários",
            },
            validation: {
              title: "Falha na validação",
              description: "Confira os dados do formulário e tente de novo",
            },
            forbidden: {
              title: "Acesso proibido",
              description: "Você não tem permissão para atualizar este usuário",
            },
            notFound: {
              title: "Usuário não encontrado",
              description: "Não foi possível encontrar o usuário a atualizar",
            },
            conflict: {
              title: "Conflito na atualização",
              description:
                "Os dados do usuário estão em conflito com os registros existentes",
            },
            server: {
              title: "Erro no servidor",
              description:
                "Um erro no servidor impediu a atualização do usuário",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro inesperado ao atualizar o usuário",
            },
            network: {
              title: "Erro de conexão",
              description: "Não foi possível conectar ao servidor",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Você perderá as alterações que ainda não salvou",
            },
          },
          success: {
            title: "Usuário atualizado",
            description: "As alterações nos dados do usuário foram salvas",
          },
        },
        delete: {
          title: "Excluir usuário",
          description: "Exclua uma conta de usuário de forma definitiva",
          container: {
            title: "Excluir usuário",
            description: "Remova o usuário do sistema de forma definitiva",
          },
          id: {
            label: "ID do usuário",
            description: "Identificador único do usuário a excluir",
            placeholder: "Digite o ID do usuário…",
            helpText: "Atenção! Você não pode desfazer esta ação",
          },
          submitButton: {
            label: "Excluir usuário",
            loadingText: "Excluindo…",
          },
          response: {
            deletionResult: {
              title: "Resultado da exclusão",
              description: "Resultado da operação de exclusão",
              success: {
                content: "Exclusão concluída",
              },
              message: {
                content: "Mensagem de exclusão",
              },
              deletedAt: {
                content: "Data da exclusão",
              },
            },
            success: {
              content: "Exclusão concluída",
            },
            message: {
              content: "Mensagem de exclusão",
            },
          },
          errors: {
            unauthorized: {
              title: "Acesso não autorizado",
              description: "Entre na sua conta para excluir usuários",
            },
            validation: {
              title: "Falha na validação",
              description: "O ID do usuário a excluir é inválido",
            },
            forbidden: {
              title: "Acesso proibido",
              description: "Você não tem permissão para excluir usuários",
            },
            notFound: {
              title: "Usuário não encontrado",
              description: "Não foi possível encontrar o usuário a excluir",
            },
            server: {
              title: "Erro no servidor",
              description: "Um erro no servidor impediu a exclusão do usuário",
            },
            unknown: {
              title: "Erro desconhecido",
              description: "Ocorreu um erro inesperado ao excluir o usuário",
            },
            conflict: {
              title: "Conflito",
              description: "Há dependências que impedem a exclusão do usuário",
            },
            network: {
              title: "Erro de conexão",
              description: "Não foi possível conectar ao servidor",
            },
            unsavedChanges: {
              title: "Alterações não salvas",
              description: "Você perderá as alterações que ainda não salvou",
            },
          },
          success: {
            title: "Usuário excluído",
            description: "A exclusão do usuário foi concluída",
          },
        },
        widget: {
          userProfile: "Perfil do usuário",
          active: "Ativo",
          inactive: "Inativo",
          leadId: "ID do lead:",
          viewLead: "Ver lead",
          created: "Criado",
          lastUpdated: "Última atualização",
          fullProfile: "Perfil completo",
          referrals: "Indicações",
          subscription: "Assinatura",
          creditHistory: "Histórico de créditos",
          deleteUser: "Excluir usuário",
          userDeletedSuccessfully: "Usuário excluído",
          deletedAt: "Data da exclusão",
          confirmDeletion: "Confirmar exclusão",
          confirmDeletionMessage:
            "Você vai excluir o usuário e todos os dados associados de forma definitiva. Essa ação não pode ser desfeita.",
          titleReferralCodes: "Ver códigos de indicação e estatísticas",
          titleSubscription: "Ver assinatura",
          titleCopyUserId: "Copiar ID do usuário",
        },
      },
    },
  },
  view: {
    category: "Usuários",
    tags: {
      user: "Usuário",
      view: "Ver",
    },

    badge: "Dados do usuário",
    get: {
      title: "Ver usuário",
      description: "Veja os dados completos de um usuário",
      userId: {
        label: "ID do usuário",
      },
    },
    errors: {
      validation: {
        title: "Solicitação inválida",
        description: "Confira o ID do usuário e tente de novo",
      },
      network: {
        title: "Erro de conexão",
        description:
          "Não foi possível conectar. Confira sua conexão com a internet",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para ver os dados do usuário",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver este usuário",
      },
      notFound: {
        title: "Usuário não encontrado",
        description: "Não encontramos este usuário",
      },
      serverError: {
        title: "Algo deu errado",
        description:
          "Não conseguimos carregar os dados do usuário. Tente de novo",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro inesperado. Tente de novo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito de dados",
        description:
          "Os dados do usuário mudaram. Atualize a página e tente de novo",
      },
    },
    success: {
      title: "Usuário carregado",
      description: "Os dados do usuário estão disponíveis",
    },
    empty: "Nenhum dado de usuário encontrado",
    sections: {
      basicInfo: "Dados básicos",
      chatActivity: "Atividade nas conversas",
      credits: "Créditos",
      payments: "Pagamentos",
      newsletter: "Newsletter",
      referrals: "Indicações",
      recentActivity: "Atividade recente",
    },
    status: {
      active: "Ativo",
      banned: "Banido",
      inactive: "Inativo",
      verified: "Confirmado",
    },
    fields: {
      userId: "ID do usuário",
      locale: "Idioma e região",
      twoFactor: "Autenticação em dois fatores",
      enabled: "Ativada",
      disabled: "Desativada",
      marketing: "Marketing",
      optedIn: "Aceitou receber comunicações",
      optedOut: "Optou por não receber comunicações",
      created: "Criado",
      lastUpdated: "Última atualização",
      banReason: "Motivo do banimento",
      roles: "Perfis de acesso",
    },
    credits: {
      currentBalance: "Saldo atual",
      availableCredits: "Créditos disponíveis",
      packBreakdown: "Detalhes dos pacotes de créditos",
      subscription: "Assinatura",
      permanent: "Permanentes",
      bonus: "Bônus",
      earned: "Ganhos",
      expires: "Expira em",
    },
    payment: {
      stripeCustomerId: "ID do cliente no Stripe",
      activeSubscription: "Assinatura ativa",
      subscriptionPlan: "Plano",
      subscriptionStatus: "Status da assinatura",
      nextBilling: "Próxima cobrança",
    },
    common: {
      yes: "Sim",
      no: "Não",
    },
    newsletter: {
      status: "Status",
      subscribed: "Inscrito",
      notSubscribed: "Sem inscrição",
      subscribedAt: "Data da inscrição",
      confirmedAt: "Data da confirmação",
      lastEmailSent: "Último e-mail enviado",
    },
    referrals: {
      totalReferrals: "Total de indicações",
      activeCodes: "Códigos ativos",
      revenue: "Receita",
      earnings: "Ganhos",
    },
    activity: {
      lastLogin: "Último login",
      lastThread: "Última conversa",
      lastMessage: "Última mensagem",
      lastPayment: "Último pagamento",
    },
    tabs: {
      overview: "Visão geral",
      credits: "Créditos",
      referrals: "Indicações",
      earnings: "Ganhos",
      connections: "Conexões",
      favorites: "Favoritos",
      skills: "Habilidades",
    },
    modelUsage: {
      title: "Uso de modelos",
      model: "Modelo",
      spent: "Créditos gastos",
      messages: "Mensagens",
      noUsage: "Sem dados de uso de modelos",
    },
    connections: {
      title: "Conexões",
      leadsTitle: "Leads vinculados",
      usersTitle: "Usuários vinculados",
      noLeads: "Nenhum lead vinculado",
      noUsers: "Nenhum usuário vinculado",
      leadEmail: "E-mail",
      leadBusiness: "Empresa",
      leadStatus: "Status",
      ipAddress: "Endereço IP",
      device: "Dispositivo",
      linkReason: "Motivo do vínculo",
      linkedAt: "Data do vínculo",
      userId: "ID do usuário",
      userEmail: "E-mail",
      userPublicName: "Nome de usuário",
      viewLead: "Ver lead",
      viewUser: "Ver usuário",
    },
    ban: {
      banUser: "Banir usuário",
      unbanUser: "Revogar banimento",
    },
    widget: {
      actions: {
        edit: "Editar",
        delete: "Excluir",
        viewCreditHistory: "Ver histórico de créditos",
        viewSubscription: "Ver assinatura",
        viewReferralCodes: "Ver códigos de indicação",
        viewReferralEarnings: "Ver ganhos com indicações",
        addCredits: "Adicionar créditos",
        viewLead: "Ver lead",
        copyUserId: "Copiar ID do usuário",
        copied: "Copiado!",
      },
      sections: {
        quickActions: "Ações rápidas",
      },
      stats: {
        totalThreads: "Total de conversas",
        totalMessages: "Total de mensagens",
        userMessages: "Mensagens do usuário",
        lastActivity: "Última atividade",
        never: "Nunca",
        freeCredits: "Créditos grátis",
        freePeriod: "Período",
        totalSpent: "Total gasto",
        totalPurchased: "Total comprado",
        totalRevenue: "Receita total",
        payments: "pagamentos",
        successful: "Concluídos",
        failed: "Com falha",
        totalRefunds: "Total de reembolsos",
        lastPayment: "Último pagamento",
      },
    },
  },
};
