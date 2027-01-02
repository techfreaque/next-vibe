import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Linhas conciliadas até agora",
    total: "Todas as linhas bancárias",
    matched: "Linhas bancárias conciliadas",
    open: "Linhas bancárias sem conciliação",
  },
  workList: {
    start: "Rever pagamentos ({{count}})",
    process: "Rever ou registar",
    accepted: "Aceitas: {{count}}",
    overview:
      "{{open}} por associar · {{done}} associadas · {{total}} no total",
    check: "Conferir",
    none: "Ainda não há correspondência",
    maybe: "Pode ser: {{target}}",
    suggestion: "Conciliação sugerida",
    accept: "Aceitar",
    acceptMany: "Aceitar {{count}} sugestões",
    review: "Rever proposta",
    reviewDetails: "Ver detalhes da associação",
    confirmOne:
      "Confira a movimentação e a associação proposta. Se o lançamento já existir, a movimentação será associada a ele.",
    confirmSummary:
      "Cada transação marcada é vinculada ao lançamento mostrado. O que já está lançado não é lançado de novo. Desmarque o que estiver errado. Logo depois você pode desfazer.",
    partial:
      "{{count}} aceitas. {{remaining}} mudaram e ainda precisam de revisão.",
    target: {
      journal_line: "Registo existente: {{target}}",
      invoice: "Recebimento da fatura {{target}}",
      bill: "Pagamento da conta do fornecedor {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Confirme para vincular a transação do extrato e contabilizar os ajustes acima.",
    autoMatch:
      "Conciliar automaticamente pagamentos a fornecedores já verificados",
    autoMatched: "Conciliado automaticamente",
    followup: "Pendências do extrato bancário",
    followupHint:
      "Revise uma conta provisória de fornecedor ou desfaça uma conciliação confirmada.",
    vendor: "Fornecedor",
    expenseAccount: "Conta de despesa",
    reversalDate: "Data do estorno (YYYY-MM-DD)",
    reason: "Motivo para desfazer",
    openDraft: "Abrir conta do fornecedor",
    settings: "Regras de conciliação",
    settingsHint:
      "Defina quando um lançamento bancário e uma fatura são o mesmo pagamento.",
    settingsSaved: "Regras salvas",
    save: "Salvar configurações",
    foreignCurrency: "Moeda das faturas",
    absTolerance: "Maior diferença em valor",
    bpsTolerance: "Maior diferença em centésimos de ponto (100 = 1%)",
    days: "Dias entre fatura e pagamento",
    gainAccount: "Lançar ganhos cambiais em",
    lossAccount: "Lançar perdas cambiais em",
    feeAccount: "Lançar tarifas bancárias em",
    invalidSettings:
      "Confira o par de moedas, os limites e as contas ativas desta empresa.",
    description: "Ajuste de conciliação bancária {{reference}}",
    unavailable:
      "Não foi possível contabilizar o ajuste. Confira a data do lançamento, o período em aberto e as contas configuradas.",
    journal: "Lançamento de ajuste",
    kind: "Tipo de conciliação",
    fxDifference: "Ganho ou perda cambial",
    release: "Desfazer associação",
    releaseHint:
      "Remova o vínculo e estorne o ajuste contabilizado em um período em aberto.",
    releaseSuccess: "Conciliação bancária desfeita",
    draft: "Criar uma conta de fornecedor",
    draftHint:
      "Use o valor do lançamento como comprovante provisório. Anexe a fatura original antes de apurar o crédito fiscal.",
    draftReady: "Rascunho da conta a pagar pronto",
    confirmDraft: "Criar conta provisória de fornecedor",
    sourceMemo:
      "Comprovante do extrato bancário {{reference}}. Fatura original do fornecedor pendente.",
    otherCurrency: "Pagamentos em outra moeda",
    otherCurrencyHint:
      "Só é necessário se as faturas estiverem em moeda diferente da sua conta.",
  },
  statement: {
    textColumnHint:
      "Escolha a coluna que mostra quem pagou ou o motivo. Sem ela, não dá para associar pagamentos a faturas.",
    changeFormat: "Alterar o formato",
    readAs: "Arquivo reconhecido. Datas ou valores errados?",
    otherFile: "Escolher outro arquivo",
    dropHint:
      "Solte o extrato aqui: CSV, CAMT.053, MT940 ou PDF do banco. O formato é reconhecido sozinho.",
    projected: "Pronto para importar",
    localPreview:
      "Esta prévia mostra as datas e os valores antes da triagem de privacidade.",
    screenedOut: "Excluído na triagem de privacidade",
    screenedOutCount:
      "A triagem de privacidade deixou {{count}} linhas fora do razão bancário.",
    format: "Formato do extrato",
    mapping: "Mapeamento de colunas do extrato",
    preview: "Prévia da importação",
    previewSuccess: "Prévia da importação",
    invalid:
      "O formato selecionado não conseguiu ler o extrato (linha {{row}}).",
    decimal: "Separador decimal",
    dotDecimal: "Ponto decimal",
    commaDecimal: "Vírgula decimal",
    unmapped: "Sem coluna",
    overlap:
      "Pode haver duplicidade com outra fonte de extrato. Confira as referências bancárias originais.",
    columns: {
      counterpartyIban: "IBAN da contraparte",
      id: "Referência bancária",
      date: "Data do lançamento",
      valueDate: "Data-valor",
      amount: "Valor lançado",
      currency: "Moeda do lançamento",
      nativeAmount: "Valor original",
      nativeCurrency: "Moeda original",
      feeAmount: "Tarifa documentada",
      feeCurrency: "Moeda da tarifa",
      description: "Descrição",
      counterparty: "Contraparte",
      status: "Status",
    },
    formats: {
      normalized: "CSV padrão",
      c24: "CSV do C24",
      revolut: "CSV do Revolut pessoal",
      revolutBusiness: "CSV do Revolut Business",
      mapped: "CSV personalizado",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "Extrato PDF",
    },
    pdfFile: "Extrato bancário em PDF",
    pdfSummary: "Extrato PDF extraído",
    pdfPages: "Páginas",
    pdfAccount: "Conta do extrato",
    pdfRows: "Transações extraídas",
    pdfReadyHint:
      "PDF carregado. Revise na prévia as páginas, saldos e transações extraídos antes de importar.",
  },
  tags: {
    bank: "banco",
    reconciliation: "conciliação",
  },
  fields: {
    exactAmount: "Valor exato",
    status: "Status",
    company: "Empresa",
    account: "Conta bancária",
    csv: "Extrato bancário",
    line: "Transação do extrato",
    transactionId: "ID da transação",
    bookedDate: "Data do lançamento",
    amount: "Valor",
    currency: "Moeda",
    journalLine: "Linha do lançamento contábil",
    entryNumber: "Lançamento contábil",
    description: "Descrição",
    journalDate: "Data do lançamento contábil",
    confirm: "Confirmar esta conciliação",
    confirmDescription: "Nada é gravado enquanto o valor não for true.",
    imported: "Importadas",
    skipped: "Duplicatas ignoradas",
    matchedAt: "Conciliada em",
    page: "Página",
    pageSize: "Itens por página",
    visibleTotal: "Transações correspondentes",
    total: "Total",
  },
  ui: {
    exactMatch: "Correspondência exata",
    csvFormat: "Separador de colunas",
    commaFormat: "Vírgula",
    semicolonFormat: "Ponto e vírgula",
    sameDay: "Mesmo dia, mesmo valor",
    upload: "Selecionar arquivo de extrato",
    pasteCsv: "Colar extrato como texto",
    supportedFormat: "Formatos aceitos",
    mapping: "Mapear colunas",
    chooseColumn: "Selecione uma coluna do CSV",
    preview: "Prévia (5 primeiras transações)",
    matchRow: "Atribuir",
    unmatched: "Pendentes",
    matched: "Conciliadas",
    allLines: "Todas",
    splitMatched: "Rateadas",
    selectAccount: "Abrir conta",
    csvHelp:
      "Selecione um extrato exportado do banco ou mapeie as colunas do CSV. Informe a data do lançamento e o valor com sinal.",
    pdfHelp:
      "A importação em PDF aceita extratos multipágina com camada de texto contendo saldo inicial e final, período, moeda e linhas datadas.",
    unsupported:
      "Use CSV, XML CAMT.053, texto MT940 ou extratos PDF com camada de texto. PDFs digitalizados apenas como imagem e planilhas não são aceitos.",
    chooseBankAccount: "Escolha uma conta bancária",
    chooseBankAccountHint:
      "Abra uma conta para ver as movimentações que ainda precisam de ser associadas.",
    chooseScope: "Escolha uma empresa e uma conta bancária ativa.",
    chooseScopeHint:
      "Selecione uma empresa e uma conta acima ou conecte um banco para importar extratos.",
    chooseScopeHintImport:
      "Aqui você vê as movimentações de uma conta bancária e as concilia com faturas emitidas e recebidas. Escolha a conta acima e importe um extrato do seu banco: CSV, CAMT.053, MT940 ou PDF.",
    allMatchedTitle: "Todas as transações do extrato estão conciliadas",
    allMatchedHint:
      "Todas as transações importadas desta conta bancária já foram conciliadas. Selecione Todas para revisá-las.",
    showAllLines: "Mostrar todas as transações",
    pickLineTitle: "Escolha uma transação do extrato para conciliar",
    pickLineHint:
      "Abra Transações bancárias e selecione uma transação pendente do extrato.",
    search: "Buscar",
    searchPlaceholder: "Nome, texto, referência ou valor",
    noMatchedLines: "Nenhum lançamento conciliado neste extrato",
    noSearchResults: "Nenhuma movimentação corresponde à busca",
    downloadPage: "Baixar esta página em CSV",
    clearSearch: "Limpar busca",
    noAccounts: "Ainda não há conta bancária na sua contabilidade",
    noAccountsHint:
      "Configure a contabilidade ou adicione uma conta bancária antes de importar um extrato.",
    openAccounting: "Abrir Contabilidade",
    noTransactions: "Ainda não há movimentações bancárias",
    empty: "Nenhuma transação pendente",
    emptyHint: "Importe um extrato para começar a conciliação.",
    review: "Revisar conciliações",
    noCandidates: "Nenhuma linha contábil correspondente",
    noCandidatesHint:
      "Confira a conta bancária, a moeda e o valor do lançamento contabilizado.",
    alreadyMatched: "Esta transação já foi conciliada.",
    importShort: "Importar",
    importAction: "Importar extrato",
    connectionsAction: "Bancos conectados",
    listAction: "Ver transações bancárias",
    back: "Voltar",
    previous: "Anterior",
    next: "Próxima",
    matchAction: "Conciliar este lançamento",
    confirmHint:
      "O vínculo registra quem confirmou a conciliação, sem gerar lançamento contábil ou movimentar dinheiro.",
  },
  errors: {
    validation: {
      title: "Confira os dados informados",
      description:
        "Escolha uma empresa e uma conta bancária ativa que aceite lançamentos na moeda da empresa.",
    },
    network: {
      title: "Erro de rede",
      description: "Confira a conexão e tente de novo.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre na sua conta para usar a conciliação bancária.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Seu perfil na empresa não permite essa ação.",
    },
    notFound: {
      title: "Transação ou conta bancária indisponível",
      description: "Confira a empresa e a conta bancária selecionadas.",
    },
    server: {
      title: "Falha na operação bancária",
      description:
        "Tente de novo. Se a operação falhar, os registros permanecem como estavam.",
    },
    unknown: {
      title: "Erro inesperado na operação bancária",
      description: "Tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações continuam neste formulário.",
    },
    conflict: {
      title: "Conflito na conciliação bancária",
      description: "Atualize o extrato e revise o lançamento selecionado.",
    },
  },
  balances: {
    overview: "Contas e totais",
    title: "Saldos do extrato",
    ledgerComparison: "Comparação com o razão",
    period: "Período do extrato",
    allImports: "Todos os extratos",
    verified: "Saldos do extrato conferidos",
    unverifiedHint:
      "Esta importação não tem saldos de abertura e fechamento verificados. Você ainda pode conciliar os lançamentos.",
    bankOpening: "Saldo inicial no banco",
    ledgerOpening: "Saldo inicial no razão",
    openingDifference: "Diferença na abertura",
    bankClosing: "Saldo final no banco",
    ledgerClosing: "Saldo final no razão",
    closingDifference: "Diferença no fechamento",
    openingLedger: "Conferir lançamentos anteriores",
    periodLedger: "Conferir lançamentos do período",
    reviewUnmatched: "Conferir lançamentos não conciliados",
    differenceHint:
      "A diferença é o saldo bancário menos o saldo contábil. Se os saldos iniciais divergirem, confira os lançamentos anteriores.",
  },
  check: {
    balanceDetails:
      "Confira as datas e moedas do extrato. Para verificar os saldos, é preciso ter dias contábeis completos.",
    balanceMismatch:
      "O saldo de abertura mais as movimentações contabilizadas não corresponde ao saldo de fechamento. Procure lançamentos ausentes ou duplicados no extrato original.",
    balanceOverlap:
      "O período se sobrepõe ao de um extrato conferido. Compare datas, saldos e lançamentos antes de importar novamente.",
    balanceContinuity:
      "O saldo final diverge do saldo inicial do extrato seguinte. Confira os dois extratos.",
    duplicateStatementLines:
      "Há um identificador de transação repetido no extrato. Confira o arquivo original antes de importar.",
    pdfFormat: "Envie um arquivo PDF de extrato bancário válido.",
    pdfSize: "Use um extrato PDF de até 4 MB e 100 páginas.",
    pdfScanned:
      "PDF ilegível ou digitalizado: é necessária uma camada de texto pesquisável.",
    pdfIncompletePages:
      "Faltam uma ou mais páginas no extrato PDF. Envie o extrato multipágina completo.",
    pdfUnsupportedLayout:
      "Não foi possível extrair os saldos e transações deste layout PDF. Confira saldo inicial, saldo final, datas e valores com sinal.",
    encoding: "Salve o arquivo como CSV em UTF-8.",
    mappingHeader:
      "Escolha o separador e dê nome a pelo menos quatro colunas no cabeçalho.",
    mapping: "Escolha uma coluna diferente do CSV para cada campo obrigatório.",
    columns: "A linha {{row}} precisa ter as mesmas colunas do cabeçalho.",
    value: "A linha {{row}} tem um valor inválido em {{field}}.",
    size: "Use um CSV de até 256 KB com até 1.000 linhas de dados.",
    header:
      "Use estes cabeçalhos exatos no CSV: transactionId,date,amount,currency.",
    empty: "Inclua pelo menos uma linha de transação.",
    row: "Confira o ID, a data, o valor com sinal e a moeda da transação na linha {{row}}.",
    duplicate:
      "A linha {{row}} repete um ID de transação com dados diferentes.",
    storedDuplicate:
      "Uma linha já registrada usa esse ID de transação com dados diferentes.",
    currency: "Todas as linhas precisam usar a moeda da empresa.",
    journalTaken: "A linha contábil selecionada já foi conciliada.",
    journalMatch:
      "Escolha uma linha contabilizada que ainda não foi conciliada e tenha a mesma conta bancária, o mesmo valor e a mesma moeda.",
    confirmation:
      "Nada foi gravado. Repita a mesma chamada com confirm em true.",
    splitTotalMismatch:
      "A soma das parcelas do rateio deve ser igual ao valor exato da transação.",
    discountAccount:
      "A conta {{code}} para descontos obtidos está desativada. Ative-a no plano de contas e associe a linha de novo.",
    splitMissingRate:
      "Sem taxa de câmbio de {{from}} para {{to}} em {{date}}. Adicione-a nas taxas de câmbio e divida a linha novamente.",
    splitTargetInvalid:
      "Confira se as faturas, contas a pagar e contas contábeis selecionadas pertencem à empresa e correspondem ao sentido da transação (entrada ou saída).",
  },
  reconciliation: {
    statusTitle: "Status da conciliação",
    accountsTitle: "Status das contas bancárias",
    unmatchedLines: "Pendentes",
    matchedLines: "Conciliadas",
    statementNet: "Saldo líquido do extrato bancário",
    ledgerBalance: "Saldo no razão",
    difference: "Diferença",
  },
  autoMatch: {
    withDiscount: "Desconto de {{amount}} deduzido",
    blocked: {
      discount:
        "A conta {{code}} para descontos recebidos está desativada. Ative a conta no plano de contas e depois aceite a correspondência.",
      fee: "A conta {{code}} para tarifas bancárias está desativada. Ative a conta no plano de contas e depois aceite a correspondência.",
      gain: "A conta {{code}} para ganhos cambiais está desativada. Ative a conta no plano de contas e depois aceite a correspondência.",
      loss: "A conta {{code}} para perdas cambiais está desativada. Ative a conta no plano de contas e depois aceite a correspondência.",
    },
    undoReason: "Sugestão aceita e desfeita",
    undoChanged:
      "Uma destas transações mudou desde então. Nada foi desfeito. Abra-a e remova a associação ali.",
    undone: "Desfeitos: {{count}}. As transações voltaram a ficar em aberto.",
    undo: "Desfazer",
    title: "Correspondências sugeridas",
    description:
      "Lançamentos bancários que pertencem claramente a uma fatura, conta ou lançamento contábil. Confira a lista e aceite todos de uma vez.",
    success: "Conciliação automática concluída",
    action: "Conciliar automaticamente",
    dryRun: "Só visualizar",
    previewAction: "Visualizar correspondências",
    applyAction: "Aplicar conciliações",
    previewBanner: "A prévia encontrou {{count}} correspondências inequívocas.",
    appliedBanner:
      "{{count}} transações bancárias conciliadas automaticamente.",
    skippedHint:
      "{{count}} transações com mais de uma correspondência ficaram para revisão manual.",
    matchedCount: "Conciliadas",
    invoiceMatches: "Faturas",
    billMatches: "Contas a pagar",
    journalMatches: "Linhas contábeis",
    skippedAmbiguous: "Correspondências ambíguas ignoradas",
    items: "Itens conciliados",
    targetType: "Tipo",
    targetLabel: "Item correspondente",
    basisLabel: "Critério de conciliação",
    emptyTitle: "Nenhuma correspondência automática encontrada",
    emptyHint:
      "Associe os lançamentos abertos à mão ou permita mais dias entre fatura e pagamento nas regras de conciliação.",
    targets: {
      journal_line: "Linha do lançamento contábil",
      invoice: "Fatura",
      bill: "Conta a pagar",
    },
    basis: {
      reference: "Mesma referência",
      iban: "Mesmo número de conta bancária",
      amount_date: "Mesmo valor, data próxima",
      fx_tolerance: "Pequena diferença de tarifa ou câmbio",
    },
  },
  split: {
    title: "Dividir um pagamento",
    description:
      "Um pagamento para várias faturas? Indique que parte foi para quê.",
    success: "O pagamento está associado",
    openAction: "Ratear valor",
    allocations: "Para que foi o dinheiro?",
    count: "Parcelas",
    remaining: "Ainda por dividir",
    selectTarget: "Escolher",
    nothingOpen: "Nada em aberto aqui",
    addRow: "Adicionar outra fatura ou conta",
    removeRow: "Remover",
    confirmAction: "Guardar a divisão",
    documentCandidates: "Faturas e contas a pagar em aberto",
    types: {
      journal_line: "Lançamento existente",
      invoice: "Fatura de cliente",
      bill: "Fatura de fornecedor",
      account: "Conta",
    },
    missing: {
      target: "Escolha em cada linha para que foi o dinheiro.",
      amount: "Indique um valor em cada linha.",
      rest: "Ainda faltam dividir {{amount}}.",
      tooMuch: "Foram divididos {{amount}} a mais.",
    },
  },
  import: {
    title: "Importar extrato bancário",
    description: "Traga as transações de uma conta a partir de um arquivo.",
    success: "Extrato processado",
  },
  list: {
    title: "Transações bancárias",
    description:
      "Revise as transações importadas e vincule-as aos lançamentos contábeis.",
    success: "Transações bancárias carregadas",
  },
  candidates: {
    title: "Conciliar movimentação bancária",
    description: "Confirme a sugestão ou lance a movimentação de outra forma.",
    success: "Correspondências carregadas",
  },
  match: {
    title: "Confirmar conciliação bancária",
    description:
      "Vincule esta transação ao lançamento contábil correspondente.",
    success: "Transação bancária conciliada",
  },
  reconcile: {
    linkDocument: "Vincular à fatura",
    undoBooking: "Anular o registo",
    chooseDocument: "Escolher uma fatura ou dividir o pagamento",
    moreOptions: "Mais",
    others: "Mostrar outros documentos em aberto ({{count}})",
    progress: "{{done}} de {{total}} conciliadas",
    list: "Voltar aos pagamentos pendentes",
    linkedEntry: "Lançamento vinculado",
    moneyIn: "{{amount}} de {{name}}: vinculado a {{target}}.",
    moneyOut: "{{amount}} para {{name}}: vinculado a {{target}}.",
    linked: "Vinculado a {{target}}",
    booked: "Registrado em «{{target}}»",
    show: "Ver",
    open: "Abrir",
    openEntry: "Ver registro salvo",
    linkedTo: "Associada ao lançamento {{entry}}",
    undoHint:
      "Este pagamento ficará pendente novamente. O lançamento criado ao salvá-lo será estornado com a data de hoje.",
    undoReason: "Conciliado por engano",
    undone: "O pagamento está pendente novamente.",
    linksOnly:
      "Este lançamento já existe. Ao confirmar, ele só é vinculado, nada é lançado duas vezes.",
    undoOtherDate: "Desfazer com outra data",
    nextLine: "Próxima movimentação",
    allDone: "Todas as movimentações desta conta estão conciliadas.",
    splitWhy:
      "Não dá para associar num só passo. Ao dividir, esta correspondência já está preenchida; acrescente o resto.",
    suggested: "Correspondência provável",
    noSuggestionHint:
      "Nada nos seus registros combina com esta transação. O que foi?",
    confirm: "Confirmar conciliação",
    skip: "Pular",
    otherwise: "Sem fatura ou comprovante",
    backToList: "Voltar às movimentações",
    undoing: "A desfazer a associação…",
    chooseCategory: "Escolha o motivo do pagamento para poder registá-lo.",
    suggestedCategory:
      "A descrição do pagamento corresponde a esta categoria. Pode alterá-la.",
    bookTo: "Escolha para que foi",
    book: "Registrar pagamento",
    private: "Pessoal ({{account}})",
    createDrawing: "Dinheiro pessoal? Crie uma conta para isso",
    ownerDrawings: "Retiradas do titular",
    privateDescription: "Uso pessoal",
    enterKey: "Enter",
    keys: "Teclas: Enter confirma, as setas trocam a correspondência, P lança como pessoal, S divide, N pula.",
    reasons: {
      amount: "Mesmo valor",
      date: "Data em até 3 dias",
      counterparty: "Contraparte confere",
      reference: "Referência no texto",
    },
  },
};
