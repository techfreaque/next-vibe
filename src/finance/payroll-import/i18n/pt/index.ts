import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanças",
    payroll: "folha de pagamento",
    import: "importação",
    reconciliation: "conciliação",
  },
  disclaimer:
    "Rascunho para revisão: antes de lançar, peça ao seu contador de folha que confira os valores da folha e o mapeamento das contas.",
  enums: {
    batchStatus: {
      DRAFT: "Rascunho",
      RECONCILED: "Conciliado",
      POSTED: "Lançado",
      REVERSED: "Estornado",
    },
    importFormat: {
      CSV_STANDARD: "CSV padrão",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Linhas de resumo manuais",
    },
    postAction: {
      POST: "Lançar a folha no razão geral",
      REVERSE: "Estornar a folha lançada",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Despesa com salários brutos",
      EMPLOYER_SOCIAL_EXPENSE: "Encargos previdenciários do empregador",
      EMPLOYER_HEALTH_EXPENSE: "Encargos de saúde do empregador",
      NET_WAGES_PAYABLE: "Salários líquidos a pagar",
      INCOME_TAX_PAYABLE: "Imposto de renda retido a recolher",
      SOCIAL_FUND_PAYABLE: "Encargos previdenciários a recolher",
      HEALTH_FUND_PAYABLE: "Encargos de saúde a recolher",
      OTHER_DEDUCTIONS_PAYABLE: "Outros descontos a recolher",
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os dados da importação da folha e tente novamente.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre para gerenciar as importações da folha.",
    },
    forbidden: {
      title: "Acesso negado",
      description:
        "Você não tem permissão para as importações da folha desta empresa.",
    },
    notFound: {
      title: "Não encontrado",
      description: "O lote da folha não foi encontrado.",
    },
    conflict: {
      title: "Conflito",
      description: "O lote da folha não pode ser processado no status atual.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor. Tente novamente.",
    },
    server: {
      title: "Erro do servidor",
      description: "Ocorreu um erro inesperado ao processar o lote da folha.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Ocorreu um erro inesperado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte as alterações antes de sair.",
    },
    invalidDate: "A data deve ser uma data válida no formato AAAA-MM-DD.",
    invalidReversalDate:
      "A data do estorno deve ser uma data válida (AAAA-MM-DD) igual ou posterior à data de pagamento.",
    idempotencyConflict:
      "Esta chave de idempotência já foi usada em outro lote da folha.",
    duplicatePayload:
      "Estes mesmos dados da folha já foram importados como lote {{batchNumber}}.",
    mappingAccountInvalid:
      "Cada conta da folha deve ser uma conta ativa e lançável desta empresa.",
    mappingAccountTypeMismatch:
      "A conta {{account}} tem o tipo errado para esta linha da folha (contas de despesa para custos com pessoal, contas de passivo para valores a recolher).",
    mappingMissing:
      "Configure o mapeamento de contas da folha desta empresa antes de lançar.",
    mappingOtherDeductionsMissing:
      "O lote tem outros descontos, então é preciso mapear uma conta de passivo para outros descontos.",
    alreadyPosted: "Este lote da folha já foi lançado.",
    alreadyReversed: "Este lote da folha já foi estornado.",
    notPosted: "Só lotes da folha lançados podem ser estornados.",
    unbalancedBatch:
      "O lote da folha não fecha. Cada linha e o total do lote precisam cumprir: bruto = líquido + imposto + contribuições do empregado + outros descontos.",
    periodClosed:
      "Nenhum período contábil aberto cobre a data do lançamento ou do estorno.",
    exchangeRateMissing:
      "Não há taxa de câmbio de {{from}} para {{to}} na data de pagamento.",
    postingFailed:
      "Não foi possível criar nem lançar o lançamento balanceado da folha.",
    reversalFailed: "Não foi possível estornar o lançamento da folha.",
    bankMatchedEntry:
      "O lançamento da folha está conciliado com uma linha do extrato bancário e não pode ser estornado.",
    parse: {
      emptyPayload: "Os dados da folha estão vazios.",
      invalidHeader:
        "O cabeçalho CSV deve ser: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "Os dados JSON estão malformados ou não seguem o formato de folha JSON v1.",
      invalidRowColumnCount: "A linha {{line}} não tem exatamente 10 colunas.",
      invalidEmployeeRef:
        "A linha {{line}} tem uma referência de empregado vazia ou longa demais.",
      invalidAmount:
        "A linha {{line}} tem um valor ausente, negativo ou inválido (no máximo 2 casas decimais).",
      noLines: "Os dados da folha não têm linhas de empregados.",
      tooManyLines:
        "Um lote da folha pode ter no máximo 5000 linhas de empregados.",
      totalTooLarge: "Um total do lote passa do valor máximo suportado.",
    },
  },
  list: {
    title: "Importação de folha externa",
    titleShort: "Importar folha",
    description:
      "Importe os lançamentos do seu sistema de folha, concilie centavo por centavo e lance um único lançamento balanceado no razão geral.",
    success: {
      title: "Lotes da folha carregados",
      description: "Lotes da folha e mapeamento de contas carregados.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa cujos lotes da folha você quer ver.",
      },
      status: {
        label: "Status",
        description: "Filtrar os lotes da folha por status.",
        placeholder: "Todos os status",
      },
      page: {
        label: "Página",
        description: "Número da página da lista de lotes.",
      },
      pageSize: {
        label: "Lotes por página",
        description: "Quantidade de lotes por página.",
      },
    },
    response: {
      totalCount: "Total de lotes",
      selectedCompanyId: "ID da empresa selecionada",
      selectedCompanyName: "Empresa",
      selectedCompanyCurrency: "Moeda da empresa",
      profileStatus: "Status do perfil do país",
      profileId: "Perfil do país",
      mappingConfigured: "Mapeamento de contas configurado",
      disclaimer: "Aviso",
      legKey: "Linha do lançamento",
      accountCode: "Código da conta",
      accountName: "Nome da conta",
      suggestedAccountCode: "Conta sugerida",
      batchNumber: "Número do lote",
      payrollPeriod: "Competência",
      payDate: "Data de pagamento",
      sourceFormat: "Formato de origem",
      sourceFileName: "Arquivo de origem",
      sourceSha256: "SHA-256 da origem",
      currency: "Moeda",
      employeeCount: "Empregados",
      totalGross: "Salários brutos",
      totalEmployerSocial: "Encargos previdenciários do empregador",
      totalEmployerHealth: "Encargos de saúde do empregador",
      totalEmployeeSocial: "Contribuição previdenciária do empregado",
      totalEmployeeHealth: "Contribuição de saúde do empregado",
      totalIncomeTax: "Imposto de renda retido",
      totalOtherDeductions: "Outros descontos",
      totalNetPayable: "Salários líquidos a pagar",
      isBalanced: "Balanceado",
      discrepancy: "Diferença",
      status: "Status",
      notes: "Observações",
      createdAt: "Importado em",
      postedAt: "Lançado em",
      reversedAt: "Estornado em",
      employeeRef: "Referência do empregado",
      side: "Natureza",
      amount: "Valor",
    },
    widget: {
      configureAccounts: "Configurar contas",
      importPayroll: "Importar folha",
      allStatuses: "Todos",
      disclaimerTitle: "Revisão do contador necessária",
      profileNotConfiguredTitle: "Não configurado para este país",
      profileNotConfiguredMessage:
        "Ainda não há perfil de folha para o país desta empresa. Você pode importar, conciliar e lançar a folha nas contas que você mesmo mapear. As contas sugeridas aparecem quando o país for configurado.",
      profileDraftTitle: "Perfil do país em rascunho, revisão necessária",
      profileDraftMessage:
        "As contas sugeridas para este país são um rascunho. Peça ao seu contador de folha que confirme o mapeamento dos encargos antes de lançar.",
      mappingHeading: "Mapeamento de contas da folha",
      mappingSubtitle:
        "Contas do razão usadas em cada linha do lançamento da folha.",
      mappingEmptyTitle: "Ainda sem mapeamento de contas",
      mappingEmptyMessage:
        "Mapeie as linhas da folha para suas contas antes de lançar um lote.",
      suggestedLabel: "Sugerida: {{code}}",
      notMapped: "Não mapeada",
      batchesHeading: "Lotes da folha",
      emptyTitle: "Ainda não há lotes da folha",
      emptyMessage:
        "Importe um CSV, um JSON ou linhas de resumo do seu sistema de folha.",
      employeesCount: "{{count}} empregados",
      payDateLabel: "Pagamento em {{date}}",
      balancedYes: "Balanceado",
      balancedNo: "Desbalanceado",
      details: "Detalhes",
      hideDetails: "Ocultar detalhes",
      postAction: "Revisar e lançar",
      reverseAction: "Estornar",
      discrepancyHeading: "O lote não fecha",
      discrepancyMessage:
        "Diferença de {{amount}}. Corrija os dados de origem e importe de novo. Um lote desbalanceado não pode ser lançado.",
      previewHeading: "Prévia do lançamento",
      sideDebit: "Débito",
      sideCredit: "Crédito",
      pageInfo: "Página {{page}} de {{total}}",
      previous: "Anterior",
      next: "Próxima",
    },
  },
  mapping: {
    title: "Mapeamento de contas da folha",
    titleShort: "Contas da folha",
    description:
      "Escolha as contas do razão usadas quando um lote da folha é lançado.",
    success: {
      title: "Mapeamento salvo",
      description: "O mapeamento de contas da folha foi salvo.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa à qual este mapeamento se aplica.",
      },
      expenseAccount: {
        description: "Conta de despesa desta empresa.",
      },
      liabilityAccount: {
        description: "Conta de passivo desta empresa.",
      },
      otherDeductionsAccount: {
        description:
          "Conta de passivo opcional, necessária só quando os lotes têm outros descontos.",
      },
    },
    response: {
      saved: "Salvo",
      mappingId: "ID do mapeamento",
      updatedAt: "Atualizado em",
    },
    widget: {
      back: "Voltar",
      submit: "Salvar mapeamento",
      savedMessage:
        "Os lotes da folha desta empresa serão lançados nas contas salvas.",
      backToList: "Voltar aos lotes da folha",
      hint: "As contribuições do empregado e do empregador usam as mesmas contas de passivo previdenciário e de saúde.",
    },
  },
  import: {
    title: "Importar lançamentos da folha",
    titleShort: "Importar folha",
    description:
      "Cole ou envie os lançamentos da folha. Os valores viram centavos exatos e cada linha e o total do lote são conferidos pela equação da folha.",
    success: {
      title: "Lote da folha importado",
      description:
        "O lote da folha foi lido, recebeu uma impressão SHA-256 e foi salvo.",
    },
    fields: {
      companyId: {
        label: "Empresa",
        description: "Empresa à qual a folha pertence.",
      },
      sourceFormat: {
        label: "Formato",
        description: "Formato dos dados da folha.",
      },
      payrollPeriod: {
        label: "Competência",
        description: "Mês da folha no formato AAAA-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Data de pagamento",
        description: "Data do lançamento no formato AAAA-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Moeda",
        description:
          "Código ISO de moeda com 3 letras. Padrão: moeda da empresa.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nome do arquivo de origem",
        description: "Nome opcional do arquivo da folha exportado.",
        placeholder: "folha-2026-01.csv",
      },
      rawPayload: {
        label: "Dados da folha",
        description:
          "Texto CSV ou JSON exatamente como o sistema de folha exportou.",
        placeholder: "employeeRef,costCentreCode,gross,...",
      },
      manualLines: {
        label: "Linhas de resumo manuais (JSON)",
        description:
          "Lista de linhas de empregados, todos os valores em centavos inteiros.",
      },
      notes: {
        label: "Observações",
        description: "Observações internas opcionais deste lote.",
        placeholder: "Folha mensal normal",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description:
          "Chave opcional: uma nova tentativa devolve o mesmo lote em vez de importar duas vezes.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID do lote",
      idempotentReplay: "Chamada repetida",
    },
    widget: {
      back: "Voltar",
      submit: "Importar lote",
      reconciledTitle: "Lote conciliado",
      draftTitle: "Salvo como rascunho, diferença encontrada",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} empregados · bruto {{gross}} · líquido {{net}}",
      reviewAndPost: "Revisar e lançar",
      backToList: "Voltar aos lotes da folha",
      insertSample: "Inserir exemplo fictício",
      csvHeaderHint:
        "Cabeçalho: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Os dados fecham",
      liveUnbalanced: "Os dados não fecham",
      liveSummary:
        "{{employees}} empregados · bruto {{gross}} · líquido {{net}} · diferença {{discrepancy}}",
      liveInvalid: "Não foi possível ler os dados",
      liveInvalidMessage: "Confira os dados perto da linha {{line}}.",
    },
  },
  post: {
    title: "Lançar a folha",
    titleShort: "Lançar folha",
    description:
      "Lance um lote da folha conciliado como um único lançamento balanceado no razão geral, ou estorne um lote lançado.",
    success: {
      title: "Lançamento da folha atualizado",
      description: "O lançamento da folha foi lançado ou estornado.",
    },
    fields: {
      batchId: {
        label: "Lote da folha",
        description: "Lote da folha a lançar ou estornar.",
      },
      action: {
        label: "Ação",
        description: "Lançar o lote no razão geral ou estorná-lo.",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description:
          "Repetir a chamada com a mesma chave devolve o resultado original sem lançar duas vezes.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Data do estorno",
        description:
          "Padrão: a data de pagamento. Deve ser igual ou posterior e cair em um período aberto.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Motivo do estorno",
        description: "Observação opcional salva no estorno.",
        placeholder: "Folha calculada errado",
      },
    },
    response: {
      id: "ID do lote",
      journalEntryId: "ID do lançamento",
      reversalJournalEntryId: "ID do estorno",
    },
    widget: {
      back: "Voltar",
      submitPost: "Lançar no razão geral",
      submitReverse: "Estornar o lançamento",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Voltar aos lotes da folha",
      journalHeading: "Linhas do lançamento",
      glNotice:
        "Para lançar, você precisa de um período aberto na data de pagamento, de um mapeamento de contas salvo e de um lote que feche centavo por centavo.",
    },
  },
};
