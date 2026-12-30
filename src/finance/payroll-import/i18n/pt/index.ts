import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "exemplo-folha-de-pagamento.csv",
    nameColumn: "Nome (opcional)",
    personColumn: "Matrícula ou nome",
    columnRequired: "Escolha a coluna com esse dado.",
    zeroColumns:
      "Faltam estes valores: {{columns}}. Preencha com zero somente se os valores realmente não se aplicarem a esta folha.",
    acceptZeroColumns: "Usar as colunas e os valores zerados",
    paidRange: "Informe um valor de zero a {{amount}}.",
    people: "Custo por pessoa",
    employerCost: "Custo para sua empresa",
    staffPayment: "A pagar à equipe",
    viewStatement: "Ver folha salarial",
    savedSummary:
      "Guardaste a folha de pagamento de {{month}} com {{employees}} linhas. Confere o custo por pessoa e os valores por pagar.",
    otherDetails: "Outros dados",
    unreadableFile: "Não foi possível ler o arquivo. Selecione-o novamente.",
    viewBank: "Abrir todos os movimentos bancários",
    setupAccounts: "Escolha onde registrar a folha na contabilidade",
    postedNext:
      "A folha foi registrada na contabilidade. Confira no banco quais pagamentos já saíram.",
    reversedNext:
      "O registro na contabilidade foi desfeito. Confira as transferências que já foram feitas.",
  },
  payments: {
    open: "A pagar",
    paid: "Pago",
    mark: "Marcar como pago",
    options: "Opções de pagamento",
    partial: "Valor já pago",
    record: "Registrar pagamento",
    linkBank: "Buscar transferência",
    recordLinked: "Registrar pagamento vinculado",
    bankLinked: "Transferência vinculada",
    undo: "Desfazer registro",
    saved: "Pagamento salvo",
    undone: "Registro de pagamento removido",
    conflict:
      "O valor supera o saldo pendente ou a transferência já está vinculada. Confira a folha e tente de novo.",
    collective: "Pagamentos agrupados de salários",
    collectiveNote:
      "Os pagamentos agrupados reduzem o saldo total. Cada linha mostra os valores atribuídos àquela pessoa.",
    otherRecipients: "Outros destinatários",
    recognised: "Pessoas reconhecidas no arquivo",
    payout: "Valor líquido a pagar",
    totalCost: "Custo total para sua empresa",
    more: "Mais",
    paymentId: "Identificador do pagamento",
    recipient: "Destinatário",
    amountCents: "Valor em centavos",
    help: "Registre os pagamentos realizados no demonstrativo mensal.",
    missingColumns:
      "Faltam estas colunas: {{columns}}. Selecione um arquivo completo.",
    reviewColumns: "Conferir os valores ausentes",
  },
  tags: {
    finance: "finanças",
    payroll: "folha de pagamento",
    import: "importação",
    reconciliation: "conciliação",
  },
  disclaimer:
    "Peça ao contador da folha para conferir valores e contas antes de contabilizar.",
  enums: {
    batchStatus: {
      DRAFT: "Não bate",
      RECONCILED: "Pronto para contabilizar",
      POSTED: "Contabilizado",
      REVERSED: "Lançamento desfeito",
    },
    importFormat: {
      CSV_STANDARD: "Arquivo (CSV)",
      JSON_V1: "Arquivo (JSON)",
      MANUAL_SUMMARY: "Digitar à mão",
    },
    postAction: {
      POST: "Contabilizar a folha",
      REVERSE: "Desfazer o lançamento",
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
    invalidDate: "Escolha uma data válida.",
    invalidReversalDate: "Escolha o dia do pagamento ou um dia posterior.",
    idempotencyConflict:
      "Esta chave de idempotência já foi usada em outro lote da folha.",
    duplicatePayload: "Esta folha já existe como {{batchNumber}}.",
    mappingAccountInvalid:
      "Cada conta da folha deve ser uma conta ativa e lançável desta empresa.",
    mappingAccountTypeMismatch:
      "A conta {{account}} tem o tipo errado para esta linha da folha (contas de despesa para custos com pessoal, contas de passivo para valores a recolher).",
    mappingMissing: "Escolha primeiro as contas da folha.",
    mappingOtherDeductionsMissing:
      "O lote tem outros descontos, então é preciso mapear uma conta de passivo para outros descontos.",
    alreadyPosted: "Esta folha já está contabilizada.",
    alreadyReversed: "Este lote da folha já foi estornado.",
    notPosted: "Só lotes da folha lançados podem ser estornados.",
    unbalancedBatch:
      "Os valores não batem: o líquido é o bruto menos imposto, contribuições e outros descontos.",
    periodClosed: "O mês desta data está fechado nos livros.",
    exchangeRateMissing:
      "Não há taxa de câmbio de {{from}} para {{to}} na data de pagamento.",
    postingFailed:
      "Não foi possível criar nem lançar o lançamento balanceado da folha.",
    reversalFailed: "Não foi possível estornar o lançamento da folha.",
    bankMatchedEntry:
      "O lançamento da folha está conciliado com uma linha do extrato bancário e não pode ser estornado.",
    parse: {
      emptyPayload: "Escolha um arquivo ou cole o conteúdo.",
      invalidHeader:
        "Associe cada campo da folha à coluna correspondente. O centro de custo pode ficar em branco.",
      invalidJson:
        "Os dados JSON estão malformados ou não seguem o formato de folha JSON v1.",
      invalidRowColumnCount:
        "A linha {{line}} tem um número de colunas diferente do cabeçalho.",
      invalidEmployeeRef: "Linha {{line}}: informe o nome ou número da pessoa.",
      invalidAmount:
        "A linha {{line}} tem um valor ausente, negativo ou inválido (no máximo 2 casas decimais).",
      noLines: "Informe pelo menos uma pessoa.",
      tooManyLines:
        "Um lote da folha pode ter no máximo 5000 linhas de empregados.",
      totalTooLarge: "Um total do lote passa do valor máximo suportado.",
    },
  },
  list: {
    title: "Folha de pagamento",
    titleShort: "Folha",
    description: "Traga a folha do mês e contabilize em um único lançamento.",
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
      totalGross: "Bruto",
      totalEmployerSocial: "Encargos previdenciários do empregador",
      totalEmployerHealth: "Encargos de saúde do empregador",
      totalEmployeeSocial: "Contribuição previdenciária do empregado",
      totalEmployeeHealth: "Contribuição de saúde do empregado",
      totalIncomeTax: "Imposto de renda retido",
      totalOtherDeductions: "Outros descontos",
      totalNetPayable: "Líquido",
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
      configureAccounts: "Contas da folha",
      importPayroll: "Trazer folha",
      disclaimerTitle: "Peça uma conferência",
      profileNotConfiguredTitle: "Sem contas sugeridas para este país",
      profileNotConfiguredMessage:
        "Escolha as contas você mesmo. O resto funciona igual.",
      profileDraftTitle: "As contas sugeridas ainda não foram conferidas",
      profileDraftMessage:
        "Peça ao contador da folha para confirmá-las antes de contabilizar.",
      mappingHeading: "Contas da folha",
      mappingSubtitle: "Usadas em cada folha contabilizada.",
      mappingEmptyTitle: "Escolha as contas da folha uma vez",
      mappingEmptyMessage: "Depois você contabiliza cada folha com um clique.",
      suggestedLabel: "Sugerida: {{code}}",
      notMapped: "Não escolhida",
      emptyTitle: "Nenhuma folha ainda",
      emptyMessage:
        "Envie o arquivo do programa de folha ou digite os holerites.",
      balancedYes: "Balanceado",
      balancedNo: "Desbalanceado",
      details: "Detalhes",
      postAction: "Conferir e contabilizar",
      reverseAction: "Desfazer lançamento",
      discrepancyHeading: "Os valores não batem",
      discrepancyMessage:
        "Diferença de {{amount}}. Corrija o arquivo e traga de novo.",
      previewHeading: "Isto será contabilizado",
      sideDebit: "Débito",
      sideCredit: "Crédito",
      chooseAccounts: "Escolher contas",
    },
  },
  mapping: {
    title: "Contas da folha",
    titleShort: "Contas da folha",
    description: "Escolha uma vez a conta de cada parte da folha.",
    success: {
      title: "Contas salvas",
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
      submit: "Salvar",
      savedMessage: "A partir de agora, cada folha vai para estas contas.",
      backToList: "Todas as folhas",
      hint: "As partes do funcionário e da empresa vão para a mesma conta.",
    },
  },
  import: {
    manual: {
      person: "Pessoa (nome ou número)",
      costCentre: "Centro de custo (opcional)",
      gross: "Bruto",
      incomeTax: "Imposto de renda",
      employeeSocial: "Previdência, funcionário",
      employeeHealth: "Saúde, funcionário",
      otherDeductions: "Outros descontos",
      netPayable: "Líquido a pagar",
      employerSocial: "Previdência, empresa",
      employerHealth: "Saúde, empresa",
      add: "Adicionar pessoa",
      remove: "Remover pessoa {{number}}",
    },
    title: "Trazer a folha de pagamento",
    titleShort: "Trazer folha",
    description:
      "Envie o arquivo do seu programa de folha ou digite os valores dos holerites. Nada é contabilizado ainda.",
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
        label: "Como você vai informar?",
        description: "Envie ou cole um arquivo, ou digite os valores.",
      },
      payrollPeriod: {
        label: "Mês da folha",
        description: "O mês trabalhado.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Data de pagamento",
        description:
          "Confere a data sugerida. Informa o dia em que pagaste ou em que pretendes pagar.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Moeda",
        description: "Só se não for a moeda da empresa.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nome do arquivo",
        description: "Para achar o arquivo depois.",
        placeholder: "folha-2026-01.csv",
      },
      rawPayload: {
        label: "Ou cole o conteúdo aqui",
        description: "Exatamente como o programa de folha gerou.",
        placeholder: "Cole o conteúdo do arquivo",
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
      submit: "Conferir e salvar",
      reconciledTitle: "Salvo. Os valores batem.",
      draftTitle: "Salvo, mas os valores não batem",
      resultSummary:
        "{{batchNumber}} · {{status}} · Funcionários: {{employees}} · bruto {{gross}} · líquido {{net}}",
      reviewAndPost: "Conferir e contabilizar",
      backToList: "Todas as folhas",
      insertSample: "Preencher um exemplo",
      csvHeaderHint:
        "Use os nomes das colunas do seu programa de folha de pagamento. Associe abaixo as colunas que não forem reconhecidas.",
      mapColumns: "Associar colunas da folha",
      noColumn: "Nenhuma coluna selecionada",
      sourceColumn: "Coluna {{index}}: {{header}}",
      useColumns: "Usar estas colunas",
      downloadSample: "Baixar CSV de exemplo",
      liveBalanced: "Os valores batem",
      liveUnbalanced: "Os valores não batem",
      liveSummary:
        "Funcionários: {{employees}} · bruto {{gross}} · líquido {{net}} · diferença {{discrepancy}}",
      liveInvalid: "Ainda incompleto ou ilegível",
      liveInvalidMessage: "Confira a linha {{line}}.",
      chooseFile: "Escolher arquivo",
      otherFile: "Escolher outro arquivo",
      dropHint:
        "Escolhe a tabela (.csv) ou o arquivo de dados (.json ou .txt) da tua assessoria.",
    },
  },
  post: {
    title: "Contabilizar a folha",
    titleShort: "Contabilizar folha",
    description: "Um único lançamento para toda a folha. Dá para desfazer.",
    success: {
      title: "Pronto",
      description: "O lançamento da folha foi lançado ou estornado.",
    },
    fields: {
      batchId: {
        label: "Lote da folha",
        description: "Lote da folha a lançar ou estornar.",
      },
      action: {
        label: "O que você quer fazer?",
        description: "Lançar o lote no razão geral ou estorná-lo.",
      },
      idempotencyKey: {
        label: "Chave de idempotência",
        description:
          "Repetir a chamada com a mesma chave devolve o resultado original sem lançar duas vezes.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Desfazer em",
        description: "Vazio significa a data do pagamento.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Por quê?",
        description: "Fica guardado com o lançamento.",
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
      submitPost: "Contabilizar agora",
      submitReverse: "Desfazer lançamento",
      postedSummary: "{{batchNumber}} · {{status}} · bruto {{gross}}",
      viewList: "Todas as folhas",
      journalHeading: "Nos livros",
      glNotice: "O mês da data de pagamento ainda precisa estar aberto.",
    },
  },
};
