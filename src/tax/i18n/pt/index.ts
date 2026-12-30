import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Tributos",
  endpointCategories: {
    tax: "Tributos",
    taxRates: "Alíquotas",
    taxReports: "Relatórios de tributos",
  },

  rate: {
    details: "Detalhes da alíquota",
    create: {
      title: "Adicionar alíquota",
      titleShort: "Adicionar alíquota",
      description: "Adicione uma alíquota para sua empresa",
      widget: {
        save: "Criar alíquota",
        backToList: "Voltar às alíquotas",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa à qual esta alíquota pertence",
        placeholder: "Escolha uma empresa",
      },
      name: {
        label: "Nome",
        description: "Nome descritivo da alíquota",
        placeholder: "Ex.: VAT 20%",
      },
      code: {
        label: "Código",
        description: "Identificador curto da alíquota",
        placeholder: "Ex.: AT-VAT20",
      },
      type: {
        label: "Tipo de tributo",
        description: "Categoria do tributo",
        placeholder: "Selecione o tipo de tributo",
      },
      rate: {
        label: "Alíquota",
        description: "Alíquota em formato decimal (0.2 = 20%)",
        placeholder: "0.2000",
      },
      country: {
        label: "País",
        description: "País onde a alíquota se aplica (opcional)",
        placeholder: "Ex.: AT",
      },
      region: {
        label: "Região",
        description: "Região ou estado onde a alíquota se aplica (opcional)",
        placeholder: "Ex.: Viena",
      },
      isDefault: {
        label: "Alíquota padrão",
        description: "Use esta alíquota como padrão para novos itens",
      },
      response: {
        id: "ID da alíquota",
        code: "Código da alíquota",
        name: "Nome da alíquota",
      },
      success: {
        title: "Alíquota adicionada",
        description: "A alíquota foi adicionada à sua empresa",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados e tente de novo",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para gerenciar alíquotas",
        },
        notFound: {
          title: "Não encontrado",
          description: "Empresa não encontrada",
        },
        conflict: {
          title: "Código já em uso",
          description: "Já existe uma alíquota com esse código",
        },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
    },
    list: {
      title: "Alíquotas",
      titleShort: "Alíquotas",
      description: "Todas as alíquotas configuradas para sua empresa",
      widget: {
        actions: "Ações",
        retry: "Tentar de novo",
        previous: "Anterior",
        next: "Próxima",
        addRate: "Adicionar alíquota",
        labelDefault: "Padrão",
        labelActive: "Ativa",
        labelInactive: "Inativa",
        labelEdit: "Editar",
        labelDelete: "Desativar",
        anyCountry: "Qualquer país",
        labelCompound: "Composta",
        empty: "Nenhuma alíquota ainda",
        emptySetup: "Configure as alíquotas que sua empresa usa nas faturas.",
        columnRate: "Alíquota",
        columnTypeRateActions: "Tipo / Alíquota / Situação",
        backToCatalog: "← Produtos",
      },
      companyId: {
        label: "Empresa",
        description: "Empresa cujas alíquotas você quer consultar",
        placeholder: "Escolha uma empresa",
      },
      country: {
        label: "Filtro por país",
        description: "Filtre pelo código do país (opcional)",
        placeholder: "Ex.: AT",
      },
      type: {
        label: "Filtro por tipo",
        description: "Filtre pelo tipo de tributo (opcional)",
        placeholder: "Selecione o tipo de tributo",
      },
      page: {
        label: "Página",
        description: "Número da página (começa em 1)",
      },
      pageSize: {
        label: "Por página",
        description: "Resultados por página (máx. 100)",
      },
      response: {
        total: "Total",
        rates: "Alíquotas",
        rate: {
          id: "ID",
          company: "Empresa",
          name: "Nome",
          code: "Código",
          type: "Tipo",
          rate: "Alíquota",
          country: "País",
          region: "Região",
          isDefault: "Padrão",
          isActive: "Ativa",
          isCompound: "Composta",
          createdAt: "Criada em",
          updatedAt: "Atualizada em",
          validFrom: "Vigente desde",
          validTo: "Vigente até",
        },
      },
      success: {
        title: "Alíquotas carregadas",
        description: "As alíquotas foram carregadas",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados e tente de novo",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para ver as alíquotas",
        },
        notFound: {
          title: "Não encontrado",
          description: "Empresa não encontrada",
        },
        conflict: { title: "Conflito", description: "Houve um conflito" },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      validOn: {
        label: "Vigente em",
        description:
          "Mostre apenas as alíquotas que se aplicam legalmente nessa data",
      },
    },
    update: {
      title: "Editar alíquota",
      titleShort: "Editar alíquota",
      description: "Altere uma alíquota",
      widget: {
        save: "Salvar alíquota",
        backToList: "Voltar às alíquotas",
        failed: "A alíquota não foi salva",
        subtitle: "{{company}} · {{code}}",
        notFoundTitle: "Esta alíquota não está mais disponível",
        notFoundMessage:
          "A alíquota foi excluída ou pertence a uma empresa que você não pode acessar. Escolha uma alíquota da lista.",
        loadErrorTitle: "Não foi possível carregar a alíquota",
      },
      rateId: {
        label: "ID da alíquota",
        description: "ID da alíquota que você quer atualizar",
        placeholder: "Escolha uma alíquota",
      },
      name: {
        label: "Nome",
        description: "Novo nome da alíquota",
        placeholder: "Ex.: VAT 20%",
      },
      rate: {
        label: "Alíquota",
        description: "Nova alíquota em formato decimal (0.2 = 20%)",
        placeholder: "0.2000",
      },
      isDefault: {
        label: "Alíquota padrão",
        description: "Use esta alíquota como padrão para novos itens",
      },
      isActive: {
        label: "Ativa",
        description: "Indica se a alíquota está ativa",
      },
      response: {
        updated: "Atualizada em",
      },
      success: {
        title: "Alíquota salva",
        description: "A alíquota foi atualizada",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados e tente de novo",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para gerenciar alíquotas",
        },
        notFound: {
          title: "Não encontrado",
          description: "Alíquota não encontrada",
        },
        conflict: { title: "Conflito", description: "Houve um conflito" },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
    },
    delete: {
      title: "Desativar alíquota",
      titleShort: "Desativar alíquota",
      description:
        "Deixe de usar uma alíquota. Os documentos existentes a mantêm.",
      widget: {
        backToList: "Voltar às alíquotas",
        warning:
          "A alíquota ficará inativa. Depois de confirmar, você não poderá desfazer a ação.",
        confirmTitle: "Desativar esta alíquota?",
        confirmDescription:
          "Você não poderá mais aplicar alíquotas inativas a faturas. Os itens já faturados continuam como estão.",
        confirmButton: "Sim, desativar",
        cancelButton: "Cancelar",
      },
      rateId: {
        label: "ID da alíquota",
        description: "ID da alíquota que você quer desativar",
        placeholder: "Escolha uma alíquota",
      },
      response: {
        deleted: "Desativada",
      },
      success: {
        title: "Alíquota desativada",
        description: "A alíquota foi desativada",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Confira os dados e tente de novo",
        },
        unauthorized: {
          title: "Autenticação necessária",
          description: "Entre na sua conta para continuar",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para gerenciar alíquotas",
        },
        notFound: {
          title: "Não encontrado",
          description: "Alíquota não encontrada",
        },
        conflict: { title: "Conflito", description: "Houve um conflito" },
        server: {
          title: "Erro no servidor",
          description: "Ocorreu um erro interno",
        },
        network: {
          title: "Erro de rede",
          description: "Ocorreu um erro de rede",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
    },
  },

  figures: {
    title: "Números de impostos",
    description:
      "IVA a pagar, imposto sobre vendas e compras e tributos por alíquota, em números para painéis.",
    only: "Só estes números",
    vatDue: {
      label: "IVA a pagar",
      description: "Da declaração de IVA do período ou do mês passado",
    },
    byRate: "Imposto registrado por tipo e alíquota",
  },
  report: {
    documents: { title: "Comprovantes de origem" },
    title: "Tributos por alíquota",
    titleShort: "Tributos por alíquota",
    description:
      "Confira os tributos registrados em faturas de venda, notas de crédito, faturas de fornecedores e vendas no caixa.",
    widget: {
      retry: "Gerar relatório de novo",
      scope:
        "O relatório considera a data do lançamento contábil vinculado à fatura ou, se não houver lançamento, a data de criação da fatura. Para compras, vale a data da fatura do fornecedor. Para vendas no caixa, vale a data de conclusão em UTC. São incluídos os itens com alíquota maior que zero ou tributo registrado. Quando a fatura emitida e a venda no caixa compartilham um lançamento contábil, a venda é contabilizada pela fatura.",
      empty:
        "Veja as faturas emitidas, notas de crédito, faturas de fornecedores e vendas no caixa com tributos, agrupadas por alíquota.",
      range: "De {{from}} a {{to}}",
      total: "Total",
      previousMonth: "Mostrar mês anterior",
      unknownRate: "Alíquota indisponível",
      run: "Gerar relatório",
      running: "Gerando relatório…",
      scopeHint:
        "Compare os tributos sobre vendas e compras por alíquota para uma empresa em determinado período.",
      selectCompany: "Escolha a empresa para este relatório.",
      subtitle: "{{company}} · de {{from}} a {{to}}",
      errorTitle: "Não foi possível carregar o relatório de tributos",
      emptyTitle: "Nenhum documento com tributos neste período",
      back: "Voltar",
      openVatReturn: "Abrir rascunho da declaração de IVA",
      period: {
        label: "Período",
        thisMonth: "Este mês",
        lastMonth: "Mês passado",
        thisQuarter: "Este trimestre",
        thisYear: "Este ano",
        custom: "Personalizado",
      },
      kpi: {
        salesTax: "Tributos sobre vendas",
        salesBase: "Vendas tributáveis",
        purchaseTax: "Tributos sobre compras",
        purchaseBase: "Compras tributáveis",
      },
    },
    currency: {
      label: "Moeda",
      placeholder: "Moeda da empresa",
      description: "Por padrão, usa a moeda da empresa.",
    },
    currencies: { EUR: "EUR", PLN: "PLN", USD: "USD", GBP: "GBP" },
    companyId: {
      label: "Empresa",
      description:
        "Empresa para a qual você quer gerar o relatório de tributos",
      placeholder: "ID da empresa",
    },
    dateFrom: {
      label: "De",
      description: "Data inicial do período do relatório",
      placeholder: "Início deste mês",
    },
    dateTo: {
      label: "Até",
      description: "Data final do período do relatório",
      placeholder: "Hoje",
    },
    response: {
      rows: "Linhas do relatório",
      row: {
        direction: "Tipo de documento",
        rate: "Alíquota",
        taxableAmount: "Valor tributável",
        taxAmount: "Tributos",
      },
    },
    success: {
      title: "Relatório de tributos gerado",
      description: "O relatório de tributos foi carregado",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Escolha uma data final igual ou posterior à inicial.",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Entre na sua conta para continuar",
      },
      forbidden: {
        title: "Acesso ao relatório de tributos necessário",
        description:
          "Você não tem permissão para ver o relatório de tributos desta empresa.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Empresa não encontrada",
      },
      conflict: { title: "Conflito", description: "Houve um conflito" },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
    },
  },

  enums: {
    reportDirection: {
      nonDeductible: "IVA não dedutível nas compras de fornecedores",
      reverseCharge: "IVA a recolher por autoliquidação",
      posSales: "Vendas no caixa",
      sales: "Faturas de venda",
      creditNotes: "Notas de crédito sobre vendas",
      purchases: "Faturas de fornecedores",
    },
    taxType: {
      vat: "IVA (VAT)",
      gst: "GST",
      sales: "Imposto sobre vendas",
      withholding: "Imposto retido na fonte",
      none: "Sem tributo ou isento",
    },
  },

  tags: {
    tax: "tributos",
    rate: "alíquota",
    create: "criar",
    list: "listar",
    update: "atualizar",
    delete: "excluir",
    report: "relatório",
  },
};
