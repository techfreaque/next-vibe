import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ponto de venda",
  tags: {
    pos: "PDV",
    terminal: "Terminal",
    session: "Turno",
    order: "Pedido",
    payment: "Pagamento",
    create: "Criar",
    list: "Listar",
    get: "Consultar",
    open: "Abrir",
    close: "Fechar",
    complete: "Concluir",
    void: "Cancelar venda",
    addItem: "Adicionar item",
    removeItem: "Remover item",
    addPayment: "Adicionar pagamento",
  },
  endpointCategories: {
    pos: "Ponto de venda",
    terminals: "Terminais",
    sessions: "Turnos",
    orders: "Pedidos",
  },
  enums: {
    sessionStatus: {
      open: "Aberto",
      closed: "Fechado",
    },
    orderStatus: {
      open: "Aberto",
      completed: "Concluído",
      voided: "Cancelado",
    },
    paymentMethod: {
      cash: "Dinheiro",
      card: "Cartão",
      transfer: "Transferência",
      other: "Outro",
    },
  },

  // POS Dashboard
  workflow: {
    backToSessionOrders: "Voltar aos pedidos do turno",
    receiptTitle: "Recibo",
    amountDue: "Valor a pagar",
    ledgerCurrencyMismatch:
      "Este pedido usa uma moeda diferente da contabilidade da empresa. Antes de receber o pagamento, use um terminal ou pedido na moeda da contabilidade.",
    postingUnavailable:
      "Não foi possível contabilizar a venda. Confira a moeda da empresa, se o período contábil está aberto e as contas de lançamento.",
    cashCurrencyMismatch:
      "Pagamentos em dinheiro devem usar a moeda do caixa. Escolha outra forma de pagamento para este pedido.",
    tenderMinorUnits:
      "Use centavos inteiros nos valores de caixa e nos pagamentos.",
    legacyTenderReview:
      "Este pedido já tem um pagamento com fração de centavo. Confira o valor registrado antes de cobrar o restante.",
    legacyTenderRecorded:
      "Este pedido mantém os valores originais com quatro casas decimais.",
    legacyPostingReview:
      "Os valores registrados com fração de centavo não podem ser contabilizados. Confira o pagamento original antes de fechar a venda.",
    viewReceipt: "Ver recibo",
    openDrawer: "Abrir gaveta",
    warehouse: "Depósito da venda",
    noWarehouse: "Nenhum depósito vinculado",
    chooseCompanyFirst: "Selecione uma empresa primeiro.",
    warehouseInstruction: "Use um depósito ativo da empresa selecionada.",
    stockUnavailable:
      "Não há estoque disponível no depósito deste terminal. Confira as quantidades disponíveis antes de concluir a venda.",
  },
  dashboard: {
    get: {
      title: "Caixas e vendas do dia",
      titleShort: "Visão geral",
      description:
        "Abra ou feche um caixa, confira um turno e veja vendas e reembolsos por moeda.",
      widget: {
        title: "Caixas e vendas do dia",
        subtitle:
          "Abra o caixa, registre as vendas e conte o dinheiro na hora de fechar o turno.",
        salesHistory: "Vendas e recibos",
        newTill: "Novo caixa",
        kpiSalesToday: "Vendas brutas",
        kpiSalesCount: "Vendas: {{count}}",
        kpiOpenTills: "Caixas abertos",
        kpiTillsTotal: "{{active}} de {{total}} ativos",
        kpiRefunds: "Reembolsos de hoje",
        kpiRefundsCount: "Reembolsos: {{count}}",
        netUnavailable: "Indisponível",
        kpiNet: "Vendas após reembolsos",
        kpiNetHint: "Vendas concluídas menos os reembolsos registrados no dia.",
        salesDayLabel: "Data da venda",
        salesDay: "Vendas de {{date}} (UTC)",
        viewDaySales: "Ver vendas do dia",
        tillsTitle: "Caixas",
        manageTills: "Gerenciar caixas",
        emptyTitle: "Nenhum caixa cadastrado",
        emptyMessage: "Adicione um caixa para começar a vender no balcão.",
        createTill: "Adicionar caixa",
        tillSelling: "Em operação",
        tillReady: "Pronto",
        tillInactive: "Inativo",
        openRegister: "Acessar caixa",
        openTill: "Abrir caixa",
        closeTill: "Fechar caixa",
        loading: "Carregando painel...",
        loadingHint: "Buscando os dados do PDV.",
        kpiTerminals: "Terminais (ativos / total)",
        kpiOpenSessions: "Turnos abertos",
        kpiTodayOrders: "Pedidos de hoje",
        kpiTodaySales: "Receita de hoje",
        terminalsHeading: "Terminais",
        refresh: "Atualizar",
        openSession: "Abrir turno",
        viewOrders: "Ver pedidos",
        viewSession: "Conferir turno",
        allTerminals: "Todos os terminais",
        statusActive: "Ativo",
        statusInactive: "Inativo",
        statusSessionOpen: "Turno aberto",
        emptyTerminals: "Nenhum terminal configurado.",
        emptyTerminalsHint:
          "Peça ao administrador para configurar os terminais do PDV.",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para ver o painel do PDV.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso aos dados do PDV.",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar o painel.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhum dado do PDV encontrado.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Painel carregado",
        description: "Visão geral do PDV disponível.",
      },
      response: {
        terminalsTotal: "Total de terminais",
        terminalsActive: "Terminais ativos",
        openSessionsCount: "Turnos abertos",
        todayOrderCount: "Pedidos de hoje",
        todaySalesTotal: "Receita de hoje",
        refundsToday: "Reembolsos de hoje",
        currency: "Moeda",
        terminalId: "ID do terminal",
        terminalName: "Nome do terminal",
        terminalLocation: "Local",
        terminalCurrency: "Moeda",
        terminalIsActive: "Ativo",
        terminalHasOpenSession: "Turno aberto",
        terminalOpenSessionId: "ID do turno aberto",
      },
    },
  },

  // Terminal create
  terminalCreate: {
    post: {
      title: "Novo caixa",
      titleShort: "Novo caixa",
      description:
        "Adicione um caixa à empresa com nome, moeda, conta de caixa e depósito.",
      widget: {
        title: "Novo caixa",
        subtitle:
          "Cada caixa vende em uma moeda, registra o dinheiro em uma conta e usa o estoque de um depósito.",
        subtitleCompany:
          "Adicione um caixa à empresa {{company}}. O caixa vende em uma moeda e registra o dinheiro em uma conta.",
        back: "Voltar",
        backToList: "Todos os caixas",
        openTill: "Abrir caixa",
        cancel: "Cancelar",
        submit: "Criar caixa",
        none: "Nenhum",
        sectionTill: "Caixa",
        sectionMoney: "Dinheiro",
        sectionMoneyHint:
          "Defina a moeda das vendas e a conta em que o dinheiro entra.",
        sectionStock: "Estoque",
        sectionStockHint:
          "Cada venda concluída dá baixa no estoque deste depósito. Deixe em branco se você vende apenas serviços.",
        defaultCashAccount: "Conta de caixa padrão da empresa",
        noWarehouse: "Sem controle de estoque",
        chooseCompanyFirst: "Selecione uma empresa primeiro.",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa responsável por este caixa",
      },
      name: {
        label: "Nome",
        description: "Aparece no cartão do caixa e nos recibos",
        placeholder: "Balcão da frente",
      },
      location: {
        label: "Local",
        description: "Local do caixa. Opcional.",
        placeholder: "Térreo",
      },
      currency: {
        label: "Moeda",
        description: "Todas as vendas deste caixa usam esta moeda",
        placeholder: "Escolha a moeda",
      },
      cashAccountNodeId: {
        label: "Conta de caixa",
        description: "O dinheiro recebido neste caixa é lançado nesta conta.",
        invalid:
          "Escolha uma conta de caixa ou bancária da empresa que aceite lançamentos.",
      },
      warehouseId: {
        label: "Depósito",
        description: "O estoque sai deste depósito quando a venda é concluída.",
      },
      errors: {
        validation: {
          title: "Confira os dados do caixa",
          description: "Informe um nome e escolha a moeda.",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para adicionar caixas.",
        },
        forbidden: {
          title: "Apenas administradores",
          description:
            "Apenas administradores da empresa podem adicionar caixas.",
        },
        conflict: {
          title: "Nome em uso",
          description: "Já existe um caixa com esse nome.",
        },
        server: {
          title: "Não foi possível criar o caixa",
          description: "Algo deu errado. Tente de novo.",
        },
        unknown: {
          title: "Não foi possível criar o caixa",
          description: "Algo deu errado. Tente de novo.",
        },
        network: {
          title: "Sem conexão",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Não encontrado",
          description: "A empresa ou o depósito não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Conclua ou descarte suas alterações primeiro.",
        },
      },
      success: {
        title: "Caixa criado",
        description:
          "Conte o dinheiro da gaveta e abra o caixa para começar a vender.",
      },
      response: {
        id: "Caixa",
        name: "Nome",
        companyId: "Empresa",
        currency: "Moeda",
        isActive: "Ativo",
      },
    },
  },

  // Terminal list
  terminalList: {
    get: {
      title: "Caixas",
      titleShort: "Caixas",
      description:
        "Veja todos os caixas das suas empresas e quais estão em operação.",
      widget: {
        title: "Caixas",
        pickTitle: "Escolha um caixa",
        subtitle: "Veja todos os caixas do balcão e quais estão em operação.",
        summary: "Caixas: {{total}} · Em operação: {{selling}}",
        newTill: "Novo caixa",
        createTill: "Adicionar caixa",
        emptyTitle: "Nenhum caixa cadastrado",
        emptyMessage: "Adicione um caixa para começar a vender no balcão.",
        selling: "Em operação",
        ready: "Pronto",
        inactive: "Inativo",
        openRegister: "Acessar caixa",
        openTill: "Abrir caixa",
        loading: "Carregando caixas",
        back: "Voltar",
      },
      companyId: {
        label: "Empresa",
        description: "Só caixas desta empresa",
      },
      terminalId: {
        label: "Caixa",
        description: "Só este caixa",
      },
      errors: {
        validation: {
          title: "Confira o filtro",
          description: "A empresa ou o caixa informado é inválido.",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para ver os caixas.",
        },
        forbidden: {
          title: "Sem acesso",
          description: "Você não faz parte desta empresa.",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados mudaram. Atualize e tente de novo.",
        },
        server: {
          title: "Não foi possível carregar os caixas",
          description: "Algo deu errado. Tente de novo.",
        },
        unknown: {
          title: "Não foi possível carregar os caixas",
          description: "Algo deu errado. Tente de novo.",
        },
        network: {
          title: "Sem conexão",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Não encontrado",
          description: "Esta empresa não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Conclua ou descarte suas alterações primeiro.",
        },
      },
      success: {
        title: "Caixas carregados",
        description: "Seus caixas estão atualizados.",
      },
      response: {
        id: "Caixa",
        name: "Nome",
        location: "Local",
        currency: "Moeda",
        isActive: "Ativo",
        companyName: "Empresa",
        openSessionId: "Abrir turno",
        createdAt: "Criado em",
      },
    },
  },

  // Session open
  sessionOpen: {
    post: {
      title: "Abrir caixa",
      titleShort: "Abrir caixa",
      description:
        "Conte o dinheiro da gaveta e informe o valor ao abrir o turno.",
      widget: {
        title: "Abrir caixa",
        subtitle: "Conte o dinheiro da gaveta antes de abrir o turno.",
        back: "Voltar",
        cancel: "Cancelar",
        loadingTill: "Carregando caixa",
        selling: "Em operação",
        ready: "Pronto",
        inactive: "Inativo",
        alreadyOpen: "Este caixa já está aberto. Você pode continuar vendendo.",
        openRegister: "Acessar caixa",
        floatHint:
          "O fundo de caixa é o troco do início do turno. No fechamento, o valor contado é comparado com ele.",
        till: "Caixa",
        chooseTill: "Escolha um caixa",
        noTillTitle: "Nenhum caixa para abrir",
        noTillBody: "Todos os caixas já estão abertos ou desativados.",
        goToTills: "Ir para os caixas",
      },
      terminalId: {
        label: "Caixa",
        description: "Caixa que você quer abrir",
      },
      openingFloat: {
        label: "Fundo de caixa inicial",
        description: "Dinheiro na gaveta no início do turno",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Confira o fundo de caixa",
          description: "Informe o valor em dinheiro na gaveta. Pode ser zero.",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para abrir um caixa.",
        },
        forbidden: {
          title: "Sem acesso",
          description: "Você não faz parte da empresa deste caixa.",
        },
        conflict: {
          title: "Caixa já aberto",
          description: "Este caixa já tem um turno aberto.",
        },
        server: {
          title: "Não foi possível abrir o caixa",
          description: "Algo deu errado. Tente de novo.",
        },
        unknown: {
          title: "Não foi possível abrir o caixa",
          description: "Algo deu errado. Tente de novo.",
        },
        network: {
          title: "Sem conexão",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Caixa não encontrado",
          description: "Este caixa não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Conclua ou descarte suas alterações primeiro.",
        },
      },
      success: {
        title: "Caixa aberto",
        description: "O turno começou. Registre a primeira venda.",
      },
      response: {
        id: "Turno",
        terminalId: "Caixa",
        openedAt: "Aberto",
        status: "Status",
        openingFloat: "Fundo de caixa inicial",
      },
    },
  },

  // Session close
  sessionClose: {
    post: {
      cashDifferenceUnposted:
        "Não foi possível lançar a quebra de caixa. Confira o período contábil aberto, a conta caixa da gaveta e uma conta de despesa e uma de receita para quebras de caixa.",
      mixedCash:
        "Concilie os pagamentos em dinheiro em outra moeda antes de fechar o caixa.",
      title: "Fechar caixa",
      titleShort: "Fechar caixa",
      description: "Feche o turno e registre o dinheiro contado na gaveta.",
      widget: {
        openCashDifference: "Abrir o lançamento da quebra de caixa",
        backToTerminals: "Voltar",
        sessionSummary: "Resumo do turno",
        terminal: "Terminal",
        openedAt: "Aberto em",
        orderCount: "Pedidos: {{count}}",
        sessionRevenue: "Receita",
        floatHint: "Conte todas as cédulas e moedas da gaveta.",
        reconciliation: "Fim do dia",
        sessionReady: "Turno",
        active: "Ativo",
        openingFloat: "Fundo de caixa inicial",
        cashSales: "Vendas em dinheiro",
        expectedClosingFloat: "Valor esperado na gaveta",
        actualClosingFloat: "Dinheiro contado",
        variance: "Diferença",
        reconciliationTitle: "Contagem de caixa",
        title: "Fechar caixa",
        subtitle: "{{terminal}} · aberto desde {{time}}",
        cashRefunds: "Reembolsos em dinheiro",
        balanced: "Caixa sem diferença",
        over: "Sobra de {{amount}}",
        short: "Falta de {{amount}}",
        openSaleBlocks:
          "Ainda há uma venda aberta neste caixa. Conclua ou cancele a venda no PDV e feche o caixa.",
        noOpenTills: "Todos os caixas estão fechados",
        backToPos: "Voltar ao PDV",
      },
      sessionId: {
        label: "ID do turno",
        description: "Turno que você quer fechar",
      },
      closingFloat: {
        label: "Dinheiro contado",
        description: "Dinheiro contado na gaveta no fechamento",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para fechar um turno.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você só pode fechar seu próprio turno.",
        },
        conflict: {
          title: "Turno já fechado",
          description: "Este turno já está fechado.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível fechar o turno",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Turno não encontrado",
          description: "Este turno não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Turno fechado",
        description: "O turno foi fechado.",
      },
      response: {
        cashDifferenceEntry: "Lançamento da quebra de caixa",
        id: "ID do turno",
        status: "Status",
        closedAt: "Fechado em",
        closingFloat: "Saldo final de caixa",
        expectedFloat: "Saldo esperado em caixa",
        cashSalesTotal: "Vendas em dinheiro",
        cashRefundsTotal: "Reembolsos em dinheiro",
        openingFloat: "Fundo de caixa inicial",
        variance: "Diferença",
        orderCount: "Quantidade de pedidos",
      },
    },
  },

  // Session get
  sessionGet: {
    get: {
      title: "Resumo do turno",
      titleShort: "Turno",
      description:
        "Veja quando o turno abriu, quem vendeu e quanto deveria haver na gaveta.",
      widget: {
        title: "Turno",
        back: "Voltar",
        loading: "Carregando turno",
        selling: "Em operação",
        closed: "Fechado",
        subtitleOpen: "Aberto desde {{time}}",
        subtitleClosed: "Fechado em {{time}}",
        sales: "Vendas",
        closeTill: "Fechar caixa",
        openRegister: "Acessar caixa",
        drawerTitle: "Gaveta do caixa",
        variance: "Diferença",
        closeSession: "Fechar caixa",
        newOrder: "Novo pedido",
      },
      sessionId: {
        label: "Turno",
        description: "Turno que você quer consultar",
      },
      errors: {
        validation: {
          title: "Confira o turno",
          description: "O link deste turno é inválido.",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para ver os turnos.",
        },
        forbidden: {
          title: "Sem acesso",
          description: "Você não faz parte da empresa deste caixa.",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados mudaram. Atualize e tente de novo.",
        },
        server: {
          title: "Não foi possível carregar o turno",
          description: "Algo deu errado. Tente de novo.",
        },
        unknown: {
          title: "Não foi possível carregar o turno",
          description: "Algo deu errado. Tente de novo.",
        },
        network: {
          title: "Sem conexão",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Turno não encontrado",
          description: "Este turno não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Conclua ou descarte suas alterações primeiro.",
        },
      },
      success: {
        title: "Turno carregado",
        description: "Os valores do caixa estão atualizados.",
      },
      response: {
        cashDifferenceEntry: "Lançamento da quebra de caixa",
        id: "Turno",
        terminalId: "Caixa",
        terminalName: "Caixa",
        companyName: "Empresa",
        cashierUserId: "Operador de caixa",
        cashierName: "Operador de caixa",
        status: "Status",
        openedAt: "Aberto",
        closedAt: "Fechado",
        openingFloat: "Fundo de caixa inicial",
        closingFloat: "Valor contado no fechamento",
        cashSalesTotal: "Vendas em dinheiro",
        cashRefundsTotal: "Reembolsos em dinheiro",
        expectedCash: "Valor esperado na gaveta",
      },
    },
  },

  // Order create
  orderCreate: {
    post: {
      title: "Novo pedido",
      titleShort: "Novo pedido",
      description:
        "Comece um pedido num caixa aberto e depois adicione os itens.",
      widget: {
        addItem: "Adicionar item",
        viewOrder: "Ver pedido",
        creating: "Abrindo pedido...",
        back: "Voltar",
        chooseTill: "Escolha um caixa",
        noTillTitle: "Nenhum caixa está aberto",
        noTillBody:
          "Abra primeiro um caixa. Cada pedido pertence ao seu turno.",
        goToTills: "Ir para os caixas",
      },
      sessionId: {
        label: "Caixa",
        description: "Turno em que o pedido será criado",
      },
      customerId: {
        label: "Cliente",
        description: "Referência opcional do cliente",
      },
      currency: {
        label: "Moeda",
        description: "Moeda do pedido",
        placeholder: "EUR",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para criar pedidos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este turno.",
        },
        conflict: {
          title: "Turno fechado",
          description: "Abra um turno para criar pedidos.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível criar o pedido",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Turno não encontrado",
          description: "Este turno não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pedido criado",
        description: "O pedido foi criado.",
      },
      response: {
        id: "ID do pedido",
        orderNumber: "Número do pedido",
        sessionId: "ID do turno",
        status: "Status",
        currency: "Moeda",
        total: "Total",
      },
    },
  },

  // Order add item
  orderAddItem: {
    post: {
      title: "Adicionar item",
      titleShort: "Adicionar item",
      description: "Adicione um item a um pedido aberto.",
      widget: {
        backToOrder: "Voltar ao pedido",
        linePreview: "Total do item",
        taxNote: "com imposto",
        multiplier: "×",
        addAnother: "Adicionar outro item",
        searchProduct: "Buscar no catálogo de produtos",
        searchPlaceholder: "Nome ou SKU…",
        orManual: "Ou informe os dados manualmente",
        selectedProduct: "Produto selecionado",
        clearProduct: "Limpar",
        searchButton: "Buscar",
        noProductResults: "Nenhum resultado. Informe os dados do item abaixo.",
      },
      orderId: {
        label: "ID do pedido",
        description: "Pedido que vai receber o item",
      },
      productId: {
        label: "ID do produto",
        description: "Referência opcional do produto",
      },
      itemDescription: {
        label: "Descrição",
        description: "Descrição do item",
        placeholder: "Café",
      },
      quantity: {
        label: "Quantidade",
        description: "Quantidade",
        placeholder: "1",
      },
      unitPrice: {
        label: "Preço unitário",
        description: "Preço por unidade",
        placeholder: "3.50",
      },
      mergeWithLine: {
        label: "Somar ao item existente",
        description:
          "Aumente a quantidade na linha que já contém este produto.",
      },
      taxRate: {
        label: "Alíquota",
        description: "Alíquota em decimal (ex.: 0.2 para 20%)",
        placeholder: "0.20",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para adicionar itens.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: {
          title: "O pedido não está aberto",
          description: "Só é possível adicionar itens a pedidos abertos.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível adicionar o item",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Pedido não encontrado",
          description: "O pedido não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Item adicionado",
        description: "Item adicionado ao pedido.",
      },
      response: {
        id: "ID do item",
        description: "Descrição",
        quantity: "Quantidade",
        unitPrice: "Preço unitário",
        taxAmount: "Valor do imposto",
        lineTotal: "Total do item",
        orderTotal: "Total do pedido",
      },
    },
  },

  // Order remove item
  orderRemoveItem: {
    post: {
      title: "Remover item",
      titleShort: "Remover item",
      description: "Remova um item de um pedido aberto.",
      widget: {
        chooseLine: "Selecione um item do pedido",
        backToOrder: "Voltar ao pedido",
      },
      orderId: {
        label: "Pedido",
        description: "Pedido do qual o item será removido",
      },
      quantity: {
        label: "Quantidade a remover",
        description: "Deixe em branco para remover toda a linha.",
      },
      itemId: { label: "Item do pedido", description: "Item a remover" },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para remover itens.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: {
          title: "O pedido não está aberto",
          description: "Só é possível remover itens de pedidos abertos.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível remover o item",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Não encontrado",
          description: "Pedido ou item não encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Item removido",
        description: "Item removido do pedido.",
      },
      response: {
        orderId: "ID do pedido",
        orderTotal: "Total atualizado",
      },
    },
  },

  // Order complete
  orderComplete: {
    post: {
      title: "Concluir pedido",
      titleShort: "Concluir pedido",
      description:
        "Confira se o pedido está pago e conclua a venda para fazer o lançamento contábil.",
      widget: {
        backToList: "Voltar aos pedidos",
        confirmTitle: "Concluir este pedido?",
        confirmHint:
          "A conclusão é definitiva. Receba todos os pagamentos antes de continuar.",
        orderNumber: "Pedido",
        cancel: "Cancelar",
      },
      orderId: { label: "ID do pedido", description: "Pedido a concluir" },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de pedido inválido",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para concluir pedidos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: {
          title: "Saldo a pagar",
          description: "A soma dos pagamentos não cobre o total do pedido.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível concluir o pedido",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Pedido não encontrado",
          description: "O pedido não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pedido concluído",
        description: "Pedido concluído com lançamento contábil registrado.",
      },
      response: {
        id: "ID do pedido",
        status: "Status",
        total: "Total",
        journalEntryId: "ID do lançamento contábil",
      },
    },
  },

  // Order void
  orderVoid: {
    post: {
      title: "Cancelar pedido",
      titleShort: "Cancelar pedido",
      description: "Cancele um pedido aberto. O cancelamento é definitivo.",
      widget: {
        tendered:
          "O pedido já tem um pagamento registrado. Os itens e o pedido não podem mais ser alterados.",
        closed: "Este pedido está fechado.",
        backToList: "Voltar aos pedidos",
      },
      orderId: { label: "Pedido", description: "Pedido a cancelar" },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de pedido inválido",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para cancelar pedidos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: {
          title: "O pedido não está aberto",
          description: "Só é possível cancelar pedidos abertos.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível cancelar o pedido",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Pedido não encontrado",
          description: "O pedido não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pedido cancelado",
        description: "O pedido foi cancelado.",
      },
      response: {
        id: "ID do pedido",
        status: "Status",
      },
    },
  },

  // Order get
  orderGet: {
    get: {
      title: "Consultar pedido",
      titleShort: "Detalhes do pedido",
      description: "Consulte um pedido com seus itens e pagamentos.",
      widget: {
        refund: "Reembolsar",
        addItem: "Adicionar item",
        addPayment: "Adicionar pagamento",
        complete: "Concluir pedido",
        void: "Cancelar pedido",
        back: "Voltar",
        outstanding: "Em aberto",
        fullyPaid: "Pago integralmente",
        qtyTimesPrice: "×",
        loading: "Carregando pedido...",
        noItems: "Adicione o primeiro item.",
        viewJournalEntry: "Ver lançamento contábil",
        voidedStamp: "CANCELADO",
        completedReadOnly:
          "Este pedido foi concluído e não pode mais ser alterado.",
        select: "Selecionar pedido",
      },
      orderId: { label: "ID do pedido", description: "Pedido a consultar" },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de pedido inválido",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para ver os pedidos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar o pedido",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Pedido não encontrado",
          description: "O pedido não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pedido carregado",
        description: "Detalhes do pedido disponíveis.",
      },
      response: {
        id: "ID do pedido",
        orderNumber: "Número do pedido",
        sessionId: "ID do turno",
        customerId: "ID do cliente",
        status: "Status",
        currency: "Moeda",
        subtotal: "Subtotal",
        taxAmount: "Imposto",
        total: "Total",
        journalEntryId: "ID do lançamento contábil",
        createdAt: "Criado em",
        items: "Itens",
        itemId: "ID do item",
        productId: "ID do produto",
        description: "Descrição",
        quantity: "Quantidade",
        unitPrice: "Preço unitário",
        taxRate: "Alíquota",
        taxAmountItem: "Imposto",
        lineTotal: "Total do item",
        payments: "Pagamentos",
        paymentId: "ID do pagamento",
        method: "Forma de pagamento",
        amount: "Valor",
        change: "Troco",
        reference: "Referência",
      },
    },
  },

  // Order list
  orderList: {
    get: {
      title: "Vendas e recibos",
      titleShort: "Vendas e recibos",
      description:
        "Busque uma venda pelo número do recibo ou abra a venda para conferir o recibo e os reembolsos.",
      widget: {
        title: "Vendas e recibos",
        subtitleAll:
          "Todas as vendas do caixa, das mais recentes às mais antigas.",
        subtitleSession:
          "Vendas do turno deste caixa, das mais recentes às mais antigas.",
        openRegister: "Acessar caixa",
        colSale: "Venda",
        colTime: "Horário (UTC)",
        colStatus: "Status",
        colTotal: "Total",
        count: "Vendas: {{count}}",
        receiptNumber: "Número do recibo",
        receiptNumberHint: "Digite o número completo que aparece no recibo.",
        completedOnHint: "Dia em que a venda foi concluída.",
        completedAt: "Concluída em",
        allDates: "Todas as datas",
        noMatch: "Nenhuma venda encontrada",
        noMatchHint: "Confira o número do recibo ou limpe os filtros.",
        clearFilters: "Limpar filtros",
        pageTotal: "Total da página {{amount}}",
        newOrder: "Novo pedido",
        empty: "Nenhuma venda registrada",
        emptyHint:
          "As vendas registradas no caixa aparecem aqui com o respectivo recibo.",
        back: "Voltar",
        backToTerminals: "Voltar aos terminais",
        selectSession: "Selecionar turno",
        selectSessionHint: "Digite o ID de um turno para ver seus pedidos.",
        sessionTotal: "Total do turno",
        filterAll: "Todos",
        loading: "Carregando pedidos...",
        ordersTotal: "pedidos",
        tapToView: "toque para ver",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cujas vendas você quer consultar",
      },
      sessionId: {
        label: "ID do turno",
        description: "Turno cujos pedidos você quer consultar",
      },
      status: {
        label: "Status",
        description: "Filtre pelo status do pedido.",
        placeholder: "Todos os status",
      },
      page: {
        label: "Página",
        description: "Número da página (a partir de 1)",
      },
      pageSize: {
        label: "Por página",
        description: "Resultados por página (máx. 100)",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para listar pedidos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este turno.",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível listar os pedidos",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Turno não encontrado",
          description: "Este turno não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pedidos carregados",
        description: "Lista de pedidos disponível.",
      },
      response: {
        terminalName: "Caixa",
        count: "Total",
        id: "ID do pedido",
        orderNumber: "Recibo",
        sessionId: "ID do turno",
        status: "Status",
        currency: "Moeda",
        total: "Total",
        createdAt: "Iniciada",
      },
    },
  },

  // Product lookup (POS catalog search)
  productLookup: {
    get: {
      title: "Busca de produtos",
      titleShort: "Produtos",
      description:
        "Busque produtos do catálogo por nome ou SKU e veja o preço e o IVA.",
      widget: {
        title: "Produtos",
        pickTitle: "Escolha um produto",
        subtitle:
          "Busque por nome ou SKU. Ao ler um código de barras, a busca exige uma correspondência exata.",
        back: "Voltar",
        loading: "Carregando produtos",
        emptyTitle: "Nenhum produto cadastrado",
        emptyMessage:
          "Os produtos que você cadastrar no catálogo aparecem aqui com o preço.",
        noMatchTitle: 'Nenhum resultado para "{{query}}"',
        noMatchMessage: "Confira a grafia ou busque pelo SKU.",
        vat: "IVA {{rate}}",
        noVat: "Sem IVA",
        perUnit: "por {{unit}}",
      },
      companyId: {
        label: "Empresa",
        description: "Só produtos desta empresa",
      },
      query: {
        label: "Buscar produtos",
        description:
          "Nome do produto ou SKU. Deixe em branco para ver o catálogo.",
        placeholder: "Nome ou SKU",
      },
      currency: {
        label: "Moeda",
        description: "Só produtos com preço nesta moeda",
      },
      page: {
        label: "Página",
        description: "Número da página, a partir de 1",
      },
      pageSize: {
        label: "Por página",
        description: "Até 50 resultados por página",
      },
      errors: {
        validation: {
          title: "Confira a busca",
          description: "Use até 120 caracteres.",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para buscar produtos.",
        },
        forbidden: {
          title: "Sem acesso",
          description: "Você não faz parte desta empresa.",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados mudaram. Atualize e tente de novo.",
        },
        server: {
          title: "Falha na busca",
          description: "Algo deu errado. Tente de novo.",
        },
        unknown: {
          title: "Falha na busca",
          description: "Algo deu errado. Tente de novo.",
        },
        network: {
          title: "Sem conexão",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Não encontrado",
          description: "Nenhum produto encontrado.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Conclua ou descarte suas alterações primeiro.",
        },
      },
      success: {
        title: "Produtos encontrados",
        description: "Os resultados estão atualizados.",
      },
      response: {
        id: "Produto",
        name: "Nome",
        sku: "SKU",
        type: "Tipo",
        basePrice: "Preço",
        currency: "Moeda",
        defaultTaxRate: "Alíquota de IVA",
        unit: "Unidade",
      },
    },
  },

  // Order add payment
  orderAddPayment: {
    post: {
      title: "Adicionar pagamento",
      titleShort: "Adicionar pagamento",
      description: "Registre um pagamento para um pedido aberto.",
      widget: {
        fullyPaid: "Pago integralmente",
        backToOrder: "Voltar ao pedido",
        amountDue: "Valor a pagar",
        changeLabel: "Troco",
        changeHint: "Troco para o cliente",
        addAnotherPayment: "Adicionar outro pagamento",
      },
      orderId: { label: "ID do pedido", description: "Pedido a pagar" },
      method: {
        label: "Forma de pagamento",
        description: "Como o cliente paga",
        placeholder: "Selecione a forma de pagamento",
      },
      amount: {
        label: "Valor",
        description: "Valor recebido",
        placeholder: "0.00",
      },
      change: {
        label: "Troco",
        description: "Troco entregue ao cliente",
        placeholder: "0.00",
      },
      reference: {
        label: "Referência",
        description:
          "Código de autorização do cartão ou referência da transferência",
      },
      accountNodeId: {
        label: "Conta contábil",
        description:
          "Conta que recebe o pagamento (substitui a conta padrão do terminal)",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Entre para continuar",
          description: "Entre para adicionar pagamentos.",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem acesso a este pedido.",
        },
        conflict: {
          title: "O pedido não está aberto",
          description: "Só é possível adicionar pagamentos a pedidos abertos.",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível registrar o pagamento",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado.",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente de novo.",
        },
        notFound: {
          title: "Pedido não encontrado",
          description: "O pedido não existe.",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas.",
        },
      },
      success: {
        title: "Pagamento registrado",
        description: "Pagamento registrado no pedido.",
      },
      response: {
        id: "ID do pagamento",
        method: "Forma de pagamento",
        amount: "Valor",
        change: "Troco",
        totalPaid: "Total pago",
        outstanding: "Em aberto",
      },
    },
  },
};
