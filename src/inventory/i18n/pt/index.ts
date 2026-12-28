import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Estoque",
  shared: {
    search: "Pesquisar",
    clearFilters: "Limpar filtros",
    errors: {
      failedToRecordMovement:
        "Não foi possível registrar a movimentação de estoque",
      failedToApplyMovement:
        "Não foi possível aplicar a movimentação de estoque",
    },
  },
  tags: {
    cancel: "Cancelar",
    inventory: "Estoque",
    warehouse: "Depósito",
    stock: "Estoque",
    transfer: "Transferência",
    create: "Criar",
    list: "Listar",
    get: "Consultar",
    update: "Atualizar",
    adjust: "Ajustar",
    receive: "Receber",
    issue: "Baixar",
    dispatch: "Despachar",
  },
  endpointCategories: {
    inventory: "Estoque",
    warehouses: "Depósitos",
    stock: "Níveis de estoque",
    transfers: "Transferências",
  },
  enums: {
    stockStatus: {
      inStock: "Em estoque",
      low: "Acabando",
      out: "Esgotado",
    },
    movementType: {
      receipt: "Entrada",
      issue: "Saída",
      transferIn: "Entrada por transferência",
      transferOut: "Saída por transferência",
      adjustment: "Ajuste",
      sale: "Venda",
      return: "Devolução",
    },
    transferStatus: {
      draft: "Rascunho",
      inTransit: "Em trânsito",
      received: "Recebida",
      cancelled: "Cancelada",
    },
    valuationSkipReason: {
      missingAccounts:
        "O seu plano de contas não tem conta de mercadorias em estoque ou falta a contrapartida.",
      noValue: "A movimentação não tem valor, não há nada a lançar.",
      noOpenPeriod: "Nenhum período contábil cobre esta data.",
    },
    negativeStockPolicy: {
      block: "Bloquear estoque negativo",
      warn: "Permitir com aviso",
      allow: "Permitir estoque negativo",
    },
  },

  // Warehouse create
  warehouseCreate: {
    post: {
      title: "Criar depósito",
      titleShort: "Novo depósito",
      description: "Cadastre um novo depósito para uma empresa.",
      widget: {
        openWarehouse: "Abrir depósito",
        createAnother: "Criar outro",
        backToList: "Voltar para depósitos",
        active: "Ativo",
        inactive: "Inativo",
        default: "Padrão",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa à qual este depósito pertence",
      },
      name: {
        label: "Nome do depósito",
        description: "Nome completo do depósito",
        placeholder: "Depósito principal",
      },
      code: {
        label: "Código",
        description: "Identificador curto (ex.: WH-01)",
        placeholder: "WH-01",
      },
      address: {
        label: "Endereço",
        description: "Endereço físico do depósito",
        placeholder: "Rua dos Depósitos, 123",
      },
      isActive: {
        label: "Ativo",
        description: "Indica se este depósito está em operação",
      },
      isDefault: {
        label: "Depósito padrão",
        description: "Definir como depósito padrão desta empresa",
      },
      negativeStockPolicy: {
        label: "Política de estoque negativo",
        description:
          "Como vendas no caixa e saídas de estoque se comportam quando não há saldo suficiente",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para criar depósitos",
        },
        forbidden: {
          title: "Acesso de administrador necessário",
          description: "Somente administradores podem criar depósitos",
        },
        conflict: {
          title: "Código já cadastrado",
          description: "Já existe um depósito com este código",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível criar o depósito. Tente novamente.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrada",
          description: "Empresa não encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Depósito criado",
        description: "Depósito cadastrado com sucesso",
      },
      response: {
        id: "ID do depósito",
        name: "Nome do depósito",
        code: "Código",
        companyId: "ID da empresa",
        isActive: "Ativo",
        isDefault: "Padrão",
        negativeStockPolicy: "Política de estoque negativo",
      },
    },
  },

  // Warehouse list
  warehouseList: {
    get: {
      title: "Depósitos",
      titleShort: "Depósitos",
      description: "Liste todos os depósitos de uma empresa.",
      widget: {
        subtitle:
          "Onde seu estoque fica guardado. Abra um depósito para ver os saldos e o valor.",
        status: "Status",
        active: "Ativo",
        inactive: "Inativo",
        default: "Padrão",
        total: "depósitos",
        createWarehouse: "Novo depósito",
        empty: "Nenhum depósito cadastrado.",
        emptyHint:
          "Crie seu primeiro depósito para começar a controlar o estoque.",
        emptyIcon: "🏭",
        back: "Voltar",
        loading: "Carregando depósitos…",
        load: "Carregar",
        viewStock: "Ver estoque",
        selectCompany: "Informe o ID da empresa para carregar os depósitos.",
      },
      search: {
        placeholder: "Pesquisar por nome, código ou endereço",
        empty: "Nenhum armazém corresponde à pesquisa.",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cujos depósitos serão listados",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para listar depósitos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta empresa",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível listar os depósitos",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrada",
          description: "Empresa não encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Depósitos carregados",
        description: "Lista de depósitos carregada",
      },
      response: {
        id: "ID do depósito",
        name: "Nome",
        code: "Código",
        address: "Endereço",
        isActive: "Ativo",
        isDefault: "Padrão",
        createdAt: "Criado em",
      },
    },
  },

  // Warehouse get
  warehouseGet: {
    get: {
      title: "Consultar depósito",
      titleShort: "Depósito",
      description: "Consulte os detalhes de um depósito específico.",
      widget: {
        companyName: "Empresa",
        stockedProducts: "Produtos em estoque",
        companyInventory: "Visão geral do estoque da empresa",
        missingValuation: "Sem custo informado",
        details: "Detalhes do depósito",
        related: "Estoque",
        backToList: "Voltar para depósitos",
        back: "Voltar",
        edit: "Editar depósito",
        viewStock: "Ver estoque",
        select: "Selecionar depósito",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito a consultar",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de depósito inválido",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para ver depósitos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a este depósito",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar o depósito",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Depósito não encontrado",
          description: "O depósito não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Depósito carregado",
        description: "Detalhes do depósito carregados",
      },
      response: {
        id: "ID do depósito",
        companyId: "ID da empresa",
        name: "Nome",
        code: "Código",
        address: "Endereço",
        isActive: "Ativo",
        isDefault: "Padrão",
        negativeStockPolicy: "Política de estoque negativo",
        createdAt: "Criado em",
        updatedAt: "Atualizado em",
      },
    },
  },

  // Warehouse update
  warehouseUpdate: {
    patch: {
      title: "Atualizar depósito",
      titleShort: "Editar depósito",
      description: "Atualize os dados do depósito.",
      widget: {
        backToWarehouse: "Voltar para o depósito",
        active: "Ativo",
        inactive: "Inativo",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito a atualizar",
      },
      name: {
        label: "Nome do depósito",
        description: "Nome completo do depósito",
        placeholder: "Depósito principal",
      },
      code: {
        label: "Código",
        description: "Identificador curto",
        placeholder: "WH-01",
      },
      address: {
        label: "Endereço",
        description: "Endereço físico",
        placeholder: "Rua dos Depósitos, 123",
      },
      isActive: {
        label: "Ativo",
        description: "Indica se este depósito está em operação",
      },
      isDefault: {
        label: "Depósito padrão",
        description: "Definir como depósito padrão",
      },
      negativeStockPolicy: {
        label: "Política de estoque negativo",
        description:
          "Como vendas no caixa e saídas de estoque se comportam quando não há saldo suficiente",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para atualizar depósitos",
        },
        forbidden: {
          title: "Acesso de administrador necessário",
          description: "Somente administradores podem atualizar depósitos",
        },
        conflict: {
          title: "Conflito de código",
          description: "Este código de depósito já está em uso",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível atualizar o depósito",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Depósito não encontrado",
          description: "O depósito não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Depósito atualizado",
        description: "Depósito atualizado com sucesso",
      },
      response: {
        id: "ID do depósito",
        name: "Nome",
        code: "Código",
        isActive: "Ativo",
        isDefault: "Padrão",
        negativeStockPolicy: "Política de estoque negativo",
      },
    },
  },

  // Stock list
  stockList: {
    get: {
      search: {
        label: "Buscar",
        description: "Produto, código, armazém ou custo unitário",
        placeholder: "Produto, código, armazém ou custo unitário",
      },
      status: {
        label: "Situação do estoque",
        description: "Mostrar só o estoque nesta situação",
      },
      title: "Níveis de estoque",
      titleShort: "Níveis de estoque",
      description:
        "Consulte os níveis de estoque de um depósito com disponibilidade e alertas de estoque baixo.",
      widget: {
        unnamedProduct: "Nome do produto indisponível",
        search: "Produto, código, armazém ou custo unitário",
        stockStatus: "Situação do estoque",
        actions: "Ações",
        noMatches: "Nenhum registro de estoque encontrado",
        loadMore: "Mostrar mais",

        back: "Voltar",
        defaultLowStockRule: "Baixo abaixo de {{threshold}} disponíveis",
        reorderPointRule: "Baixo com {{threshold}} disponíveis ou menos",
        stockValuePrecision:
          "O valor do estoque usa saldo físico × custo unitário sem arredondar. Os custos exibidos são arredondados para duas casas decimais.",
        lowStock: "Estoque baixo",
        available: "Disponível",
        onHand: "Saldo físico",
        reserved: "Reservado",
        onOrder: "Em pedido",
        reorderPoint: "Ponto de reposição",
        empty: "Nenhum registro de estoque ainda.",
        emptyHint:
          "Registre uma entrada em um depósito para ver os níveis aqui.",
        emptyIcon: "📦",
        loading: "Carregando níveis de estoque…",
        filterProduct: "Filtrar por produto",
        load: "Carregar",
        selectWarehouse:
          "Informe o ID do depósito para ver os níveis de estoque.",
        total: "itens",
        adjust: "Ajustar",
        transfer: "Transferir",
        outOfStock: "sem estoque",
        belowReorderPoint: "abaixo do ponto de reposição",
        bulletSeparator: "·",
        stockValue: "Valor do estoque",
        statusOk: "Em estoque",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito para consultar o estoque",
      },
      productId: {
        label: "Produto",
        description: "Filtrar por um produto específico (opcional)",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para ver o estoque",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a este depósito",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar os níveis de estoque",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Depósito não encontrado",
          description: "O depósito não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Estoque carregado",
        description: "Níveis de estoque carregados",
      },
      response: {
        sku: "SKU",
        currency: "Moeda",
        id: "ID do estoque",
        warehouseId: "ID do depósito",
        warehouseName: "Depósito",
        productId: "ID do produto",
        productName: "Produto",
        quantityOnHand: "Saldo físico",
        quantityReserved: "Reservado",
        quantityOnOrder: "Em pedido",
        quantityAvailable: "Disponível",
        reorderPoint: "Ponto de reposição",
        reorderQuantity: "Qtd. de reposição",
        unitCost: "Custo unitário",
        isLowStock: "Estoque baixo",
        updatedAt: "Atualizado em",
      },
    },
  },

  // Stock adjust
  valuation: {
    shortfallCatchUp:
      "Ajuste de custo das unidades baixadas antes da entrada do estoque",
    booked: "Lançado no razão",
    notBooked: "Estoque atualizado, nenhum lançamento contábil",
    openChart: "Abrir plano de contas",
    fields: {
      counterAccountId: {
        label: "Conta de contrapartida",
        description:
          "Conta lançada contra o estoque. Deixe vazio para usar a conta de custo das mercadorias vendidas.",
      },
      posted: "Lançado",
      journalEntryId: "Lançamento",
      reason: "Não lançado porque",
    },
    errors: {
      noPeriod:
        "Nenhum período contábil cobre esta data. Crie o período primeiro e depois registre a movimentação de estoque.",
      periodClosed:
        "O período contábil desta data está fechado. Reabra-o ou escolha outra data.",
      invalidAccount:
        "A conta de contrapartida não pertence a esta empresa ou não aceita lançamentos.",
      postingFailed:
        "Não foi possível lançar o valor do estoque. Nada foi salvo.",
      missingRate:
        "Falta a taxa de câmbio para esta moeda e data. Cadastre a taxa e tente de novo.",
    },
  },
  stockWrite: {
    onHandNow: "Saldo atual:",
    viewStock: "Ver níveis de estoque",
    again: "Registrar outro",
  },
  stockAdjust: {
    post: {
      title: "Ajustar estoque",
      titleShort: "Ajustar estoque",
      description: "Corrija quantas unidades há de verdade.",
      widget: {
        backToStock: "Voltar para o estoque",
        reserved: "Reservado",
        preview: "Prévia",
        quantityChange: "Variação de quantidade",
        positiveHint: "Valores positivos adicionam ao estoque",
        negativeHint: "Valores negativos removem do estoque",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito onde ajustar o estoque",
      },
      productId: { label: "Produto", description: "Produto a ajustar" },
      quantity: {
        label: "A mais ou a menos",
        description: "5 acrescenta cinco, -5 retira cinco.",
        placeholder: "10",
      },
      reason: {
        label: "Motivo",
        description: "Por que este ajuste está sendo feito",
        placeholder: "Correção de inventário físico",
      },
      unitCost: {
        label: "Custo unitário",
        description: "Custo por unidade (opcional)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para ajustar o estoque",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a este depósito",
        },
        conflict: {
          title: "Estoque insuficiente",
          description: "Não há estoque disponível suficiente para este ajuste",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível ajustar o estoque",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrado",
          description: "Depósito ou produto não encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Estoque ajustado",
        description: "Ajuste de estoque registrado",
      },
      response: {
        movementId: "ID da movimentação",
        productId: "ID do produto",
        warehouseId: "ID do depósito",
        quantityOnHand: "Novo saldo físico",
        quantityAvailable: "Disponível",
      },
    },
  },

  // Stock receive
  stockReceive: {
    post: {
      title: "Receber estoque",
      titleShort: "Receber estoque",
      description:
        "Chegou mercadoria. Informe a quantidade e o custo de cada uma.",
      widget: {
        backToStock: "Voltar para o estoque",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito que recebe o estoque",
      },
      productId: { label: "Produto", description: "Produto recebido" },
      quantity: {
        label: "Quantidade",
        description: "Número de unidades recebidas",
        placeholder: "100",
      },
      unitCost: {
        label: "Custo unitário",
        description: "Custo por unidade recebida",
        placeholder: "0.00",
      },
      reference: {
        label: "Referência",
        description: "Número do pedido de compra ou nota de entrega",
        placeholder: "PO-2024-001",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para receber estoque",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a este depósito",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível receber o estoque",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrado",
          description: "Depósito ou produto não encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Estoque recebido",
        description: "Entrada de estoque registrada",
      },
      response: {
        movementId: "ID da movimentação",
        productId: "ID do produto",
        warehouseId: "ID do depósito",
        quantityOnHand: "Novo saldo físico",
        unitCost: "Novo custo unitário",
      },
    },
  },

  // Stock issue
  stockIssue: {
    post: {
      title: "Dar saída no estoque",
      titleShort: "Dar saída",
      description:
        "Registre a saída de estoque de um depósito. Valida se há saldo disponível suficiente.",
      widget: {
        backToStock: "Voltar para o estoque",
      },
      warehouseId: {
        label: "Depósito",
        description: "Depósito de origem da saída",
      },
      productId: { label: "Produto", description: "Produto da saída" },
      quantity: {
        label: "Quantidade",
        description: "Número de unidades para saída",
        placeholder: "10",
      },
      reference: {
        label: "Referência",
        description: "Ordem de serviço, número da tarefa ou outra referência",
        placeholder: "WO-2024-001",
      },
      unitCost: {
        label: "Custo unitário",
        description: "Custo por unidade (padrão: custo médio ponderado atual)",
        placeholder: "0.00",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para dar saída no estoque",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a este depósito",
        },
        conflict: {
          title: "Estoque insuficiente",
          description: "Não há estoque disponível suficiente para a saída",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível dar saída no estoque",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrado",
          description: "Depósito ou produto não encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Saída registrada",
        description: "Saída de estoque registrada com sucesso",
      },
      response: {
        movementId: "ID da movimentação",
        productId: "ID do produto",
        warehouseId: "ID do depósito",
        quantityOnHand: "Novo saldo físico",
        quantityAvailable: "Disponível",
      },
    },
  },

  // Transfer create
  transferCreate: {
    post: {
      title: "Criar transferência",
      titleShort: "Nova transferência",
      description:
        "Crie uma solicitação de transferência entre depósitos. Começa como rascunho.",
      widget: {
        itemsTitle: "Itens para transferir",
        pickSource:
          "Escolha o depósito de origem para ver o que há disponível.",
        noStock: "Este depósito não tem estoque para transferir.",
        available: "{{quantity}} disponíveis",
        itemsRequired: "Informe a quantidade de pelo menos um produto.",
        backToList: "Voltar para transferências",
        viewTransfer: "Ver transferência",
        browseWarehouses: "Ver depósitos",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa à qual esta transferência pertence",
      },
      fromWarehouseId: {
        label: "Depósito de origem",
        description: "Depósito que envia o estoque",
      },
      toWarehouseId: {
        label: "Depósito de destino",
        description: "Depósito que recebe o estoque",
      },
      reference: {
        label: "Referência",
        description: "Número de referência da transferência",
        placeholder: "TR-2024-001",
      },
      notes: {
        label: "Observações",
        description: "Observações adicionais sobre esta transferência",
        placeholder: "Reposição sazonal",
      },
      items: {
        label: "Itens",
        description: "Produtos e quantidades para transferir",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para criar transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta empresa",
        },
        conflict: {
          invalidWarehouses:
            "Os dois depósitos precisam estar ativos e pertencer a esta empresa.",
          invalidItems:
            "Liste cada produto uma única vez com quantidade acima de zero (até 4 casas decimais).",
          title: "Mesmo depósito",
          description:
            "Os depósitos de origem e destino precisam ser diferentes",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível criar a transferência",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrado",
          description: "Depósito não encontrado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferência criada",
        description: "Rascunho de transferência criado",
      },
      response: {
        id: "ID da transferência",
        status: "Status",
        reference: "Referência",
        fromWarehouseId: "Depósito de origem",
        toWarehouseId: "Depósito de destino",
      },
    },
  },

  // Transfer list
  transferList: {
    get: {
      title: "Transferências",
      titleShort: "Transferências",
      description: "Liste as transferências entre depósitos de uma empresa.",
      widget: {
        back: "Voltar",
        newTransfer: "Nova transferência",
        empty: "Nenhuma transferência ainda.",
        emptyHint: "Crie uma transferência para mover estoque entre depósitos.",
        emptyIcon: "🔄",
        loading: "Carregando transferências…",
        load: "Carregar",
        selectCompany:
          "Informe o ID da empresa para carregar as transferências.",
        total: "transferências",
        view: "Ver",
        draft: "Rascunho",
        inTransit: "Em trânsito",
        viewTransfer: "Ver transferência",
        tabAll: "Todas",
        tabDraft: "Pendentes",
        tabInTransit: "Em trânsito",
        tabReceived: "Concluídas",
        tabCancelled: "Canceladas",
        arrowSeparator: "→",
      },
      search: {
        placeholder: "Pesquisar por referência, nome ou código do armazém",
        empty: "Nenhuma transferência corresponde aos filtros.",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cujas transferências serão listadas",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para listar transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta empresa",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível listar as transferências",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrada",
          description: "Empresa não encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferências carregadas",
        description: "Lista de transferências carregada",
      },
      response: {
        id: "ID da transferência",
        fromWarehouseId: "ID do depósito de origem",
        fromWarehouseName: "Origem",
        toWarehouseId: "ID do depósito de destino",
        toWarehouseName: "Destino",
        status: "Status",
        reference: "Referência",
        createdAt: "Criada em",
        completedAt: "Concluída em",
      },
    },
  },

  // Transfer get
  transferGet: {
    get: {
      title: "Consultar transferência",
      titleShort: "Transferência",
      description: "Consulte uma transferência com todos os seus itens.",
      widget: {
        cancel: "Cancelar transferência",
        retry: "Tentar novamente",
        noItems: "Esta transferência não tem itens.",
        noItemsHint:
          "Adicione os produtos a mover ao criar a transferência. Uma transferência sem itens não pode ser despachada.",
        receivedOf: "{{received}} de {{requested}} recebidos",
        newTransfer: "Nova transferência",
        back: "Voltar",
        dispatch: "Despachar transferência",
        receive: "Marcar como recebida",
        status: "Status",
        select: "Selecionar transferência",
      },
      transferId: {
        label: "Transferência",
        description: "Transferência a consultar",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de transferência inválido",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para ver transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta transferência",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar a transferência",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Transferência não encontrada",
          description: "A transferência não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferência carregada",
        description: "Detalhes da transferência carregados",
      },
      response: {
        id: "ID da transferência",
        companyId: "ID da empresa",
        fromWarehouseId: "Depósito de origem",
        fromWarehouseName: "Depósito de origem",
        toWarehouseId: "Depósito de destino",
        toWarehouseName: "Depósito de destino",
        status: "Status",
        reference: "Referência",
        notes: "Observações",
        createdAt: "Criada em",
        completedAt: "Concluída em",
        items: "Itens",
        itemId: "ID do item",
        productId: "ID do produto",
        productName: "Produto",
        quantityRequested: "Solicitado",
        quantityReceived: "Recebido",
      },
    },
  },

  // Transfer dispatch
  transferCancel: {
    post: {
      title: "Cancelar transferência",
      titleShort: "Cancelar transferência",
      description:
        "Interrompa esta transferência. Se já tiver sido despachada, o estoque volta para o depósito de origem.",
      widget: {
        backToTransfer: "Voltar para a transferência",
      },
      transferId: {
        label: "Transferência",
        description: "Transferência a cancelar",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Transferência inválida",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para cancelar transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta transferência",
        },
        conflict: {
          title: "Não é possível cancelar",
          description:
            "Somente transferências em rascunho ou em trânsito podem ser canceladas",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível cancelar a transferência",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Transferência não encontrada",
          description: "A transferência não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferência cancelada",
        description: "Nenhum item desta transferência segue em trânsito.",
      },
      response: {
        id: "Transferência",
        status: "Status",
      },
    },
  },
  transferDispatch: {
    post: {
      title: "Despachar transferência",
      titleShort: "Despachar",
      description:
        "Marque a transferência como em trânsito. O estoque sai do depósito de origem.",
      widget: {
        backToTransfer: "Voltar para a transferência",
      },
      transferId: {
        label: "Transferência",
        description: "Transferência a despachar",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de transferência inválido",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para despachar transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta transferência",
        },
        conflict: {
          insufficientStock:
            "Não há estoque suficiente no depósito de origem para todos os itens.",
          title: "Não está em rascunho",
          description:
            "Somente transferências em rascunho podem ser despachadas",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível despachar a transferência",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Transferência não encontrada",
          description: "A transferência não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferência despachada",
        description: "A transferência está em trânsito",
      },
      response: {
        id: "ID da transferência",
        status: "Status",
      },
    },
  },

  // Transfer receive
  transferReceive: {
    post: {
      title: "Receber transferência",
      titleShort: "Receber transferência",
      description:
        "Marque a transferência como recebida. Cria as movimentações e atualiza o estoque nas duas pontas.",
      widget: {
        backToTransfer: "Voltar para a transferência",
      },
      transferId: {
        label: "Transferência",
        description: "Transferência a receber",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "ID de transferência inválido",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para receber transferências",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta transferência",
        },
        conflict: {
          title: "Não está em trânsito",
          description: "Somente transferências em trânsito podem ser recebidas",
        },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível receber a transferência",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Transferência não encontrada",
          description: "A transferência não existe",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Transferência recebida",
        description: "Movimentações registradas e estoque atualizado",
      },
      response: {
        id: "ID da transferência",
        status: "Status",
        completedAt: "Concluída em",
      },
    },
  },

  // Inventory Dashboard
  dashboard: {
    get: {
      title: "Visão geral do estoque",
      titleShort: "Visão geral",
      description:
        "Panorama em tempo real da saúde do estoque, transferências pendentes e total de depósitos.",
      widget: {
        noWarehousesHint:
          "Crie um depósito para começar a receber e movimentar estoque.",
        navStockLevelsHint: "Quantidades, valor e pontos de reposição",
        navTransfersHint: "Em trânsito: {{count}}",
        navWarehousesHint: "Locais: {{count}}",
        noWarehouses: "Nenhum depósito ainda",
        kpiInStock: "Em estoque",
        kpiOutOfStock: "Sem estoque",
        kpiLowStock: "Estoque baixo",
        kpiWarehouses: "Depósitos",
        attention: "Itens que exigem atenção",
        noAttention: "Nenhum item está abaixo do limite mínimo de estoque.",
        newPurchaseOrder: "Novo pedido de compra",
        kpiTransfersInTransit: "Transferências em trânsito",
        alertOutOfStock: "{{count}} produto sem estoque",
        alertOutOfStockPlural: "{{count}} produtos sem estoque",
        navStockLevels: "Níveis de estoque",
        navTransfers: "Transferências",
        navWarehouses: "Depósitos",
        loading: "Carregando…",
        pendingTransfers: "{{count}} transferência em trânsito",
        pendingTransfersPlural: "{{count}} transferências em trânsito",
        openReorder: "O que repor",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa para exibir os indicadores de estoque (opcional)",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os campos obrigatórios",
        },
        unauthorized: {
          title: "Sessão não iniciada",
          description: "Entre para ver a visão geral do estoque",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Sem acesso a esta empresa",
        },
        conflict: { title: "Conflito", description: "Conflito de dados" },
        server: {
          title: "Erro no servidor",
          description: "Não foi possível carregar a visão geral do estoque",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Verifique sua conexão e tente novamente",
        },
        notFound: {
          title: "Não encontrada",
          description: "Empresa não encontrada",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Painel carregado",
        description: "Visão geral do estoque carregada",
      },
      response: {
        inStockCount: "Em estoque",
        outOfStockCount: "Sem estoque",
        lowStockCount: "Estoque baixo",
        pendingTransferCount: "Transferências pendentes",
        warehouseCount: "Depósitos",
      },
    },
  },
};
