import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    progress: "Movimenti abbinati finora",
    total: "Tutti i movimenti bancari",
    matched: "Movimenti bancari abbinati",
    open: "Movimenti bancari non abbinati",
  },
  workList: {
    start: "Verifica pagamenti ({{count}})",
    process: "Verifica o registra",
    accepted: "Accettati: {{count}}",
    overview: "{{open}} da abbinare · {{done}} abbinati · {{total}} totali",
    check: "Controlla",
    none: "Nessuna corrispondenza per ora",
    maybe: "Potrebbe essere: {{target}}",
    suggestion: "Abbinamento proposto",
    accept: "Accetta",
    acceptMany: "Accetta {{count}} proposte",
    review: "Controlla proposta",
    reviewDetails: "Vedi i dettagli dell’abbinamento",
    confirmOne:
      "Controlla il movimento e l’abbinamento proposto. Se la registrazione esiste già, verrà collegata al movimento.",
    confirmSummary:
      "Ogni movimento selezionato viene collegato alla registrazione che vedi. Quello che è già registrato non viene registrato di nuovo. Togli la spunta a ciò che non va bene. Puoi annullare subito dopo.",
    partial:
      "Proposte accettate: {{count}}. Da ricontrollare dopo la modifica: {{remaining}}.",
    target: {
      journal_line: "Registrazione esistente: {{target}}",
      invoice: "Incasso della fattura {{target}}",
      bill: "Pagamento della fattura fornitore {{target}}",
    },
  },
  adjustment: {
    confirmHint:
      "Conferma per collegare il movimento bancario e contabilizzare le rettifiche indicate.",
    autoMatch: "Riconcilia automaticamente i pagamenti verificati ai fornitori",
    autoMatched: "Riconciliati automaticamente",
    followup: "Azioni sul movimento bancario",
    followupHint:
      "Controlla la bozza della fattura fornitore o annulla una riconciliazione confermata.",
    vendor: "Fornitore",
    expenseAccount: "Conto di costo",
    reversalDate: "Data dello storno (AAAA-MM-GG)",
    reason: "Motivo dell’annullamento",
    openDraft: "Apri fattura fornitore",
    settings: "Regole di abbinamento",
    settingsHint:
      "Definisci quando puoi riconciliare un movimento bancario con una fattura.",
    settingsSaved: "Regole salvate",
    save: "Salva impostazioni",
    foreignCurrency: "Valuta delle fatture",
    absTolerance: "Differenza massima in importo",
    bpsTolerance: "Differenza massima in centesimi di punto (100 = 1%)",
    days: "Giorni tra fattura e pagamento",
    gainAccount: "Conto per utili su cambi",
    lossAccount: "Conto per perdite su cambi",
    feeAccount: "Conto per commissioni bancarie",
    invalidSettings:
      "Controlla coppia valutaria, limiti e conti attivi della società.",
    description: "Rettifica di riconciliazione {{reference}}",
    unavailable:
      "Non è stato possibile contabilizzare la rettifica. Controlla data, periodo e conti.",
    journal: "Registrazione contabile di rettifica",
    kind: "Tipo di riconciliazione",
    fxDifference: "Utile o perdita su cambi",
    release: "Annulla abbinamento",
    releaseHint:
      "Rimuovi il collegamento e storna la rettifica in un periodo aperto.",
    releaseSuccess: "Riconciliazione annullata",
    draft: "Crea una fattura fornitore",
    draftHint:
      "Usa l’importo registrato come prova provvisoria. Aggiungi la fattura originale prima di detrarre l’imposta.",
    draftReady: "Bozza della fattura fornitore pronta",
    confirmDraft: "Crea bozza della fattura fornitore",
    sourceMemo:
      "Giustificativo bancario {{reference}}. Fattura originale in attesa.",
    otherCurrency: "Pagamenti in un'altra valuta",
    otherCurrencyHint:
      "Serve solo se le fatture sono in una valuta diversa da quella del conto.",
  },
  statement: {
    textColumnHint:
      "Scegli la colonna con il nome di chi paga o con la causale. Senza questa colonna non puoi abbinare i pagamenti alle fatture.",
    changeFormat: "Cambia il formato",
    readAs: "File riconosciuto. Date o importi sbagliati?",
    otherFile: "Scegli un altro file",
    dropHint:
      "Trascina qui l'estratto conto in CSV, CAMT.053, MT940 o PDF. Il formato viene riconosciuto automaticamente.",
    projected: "Pronte per l’importazione",
    localPreview:
      "L’anteprima mostra date e importi prima del filtro di riservatezza.",
    screenedOut: "Escluse dal controllo della riservatezza",
    screenedOutCount:
      "Il controllo della riservatezza ha escluso {{count}} righe dal registro bancario.",
    format: "Formato dell’estratto",
    mapping: "Mappatura delle colonne",
    preview: "Anteprima dell’importazione",
    previewSuccess: "Anteprima dell’importazione",
    invalid:
      "Il formato selezionato non consente di leggere l’estratto (riga {{row}}).",
    decimal: "Separatore decimale",
    dotDecimal: "Punto decimale",
    commaDecimal: "Virgola decimale",
    unmapped: "Nessuna colonna",
    overlap:
      "Possibile sovrapposizione con un altro estratto. Controlla i riferimenti bancari originali.",
    columns: {
      counterpartyIban: "IBAN della controparte",
      id: "Riferimento bancario",
      date: "Data di contabilizzazione",
      valueDate: "Data valuta",
      amount: "Importo contabilizzato",
      currency: "Valuta contabile",
      nativeAmount: "Importo originale",
      nativeCurrency: "Valuta originale",
      feeAmount: "Commissione documentata",
      feeCurrency: "Valuta della commissione",
      description: "Descrizione",
      counterparty: "Controparte",
      status: "Stato",
    },
    formats: {
      normalized: "CSV standard",
      c24: "CSV C24",
      revolut: "CSV Revolut personale",
      revolutBusiness: "CSV Revolut Business",
      mapped: "CSV personalizzato",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "Estratto conto PDF",
    },
    pdfFile: "Estratto conto bancario PDF",
    pdfSummary: "Dati estratti dall’estratto conto PDF",
    pdfPages: "Pagine",
    pdfAccount: "Conto dell’estratto",
    pdfRows: "Movimenti estratti",
    pdfReadyHint:
      "PDF caricato. Controlla nell’anteprima pagine, saldi e movimenti estratti prima di importare.",
  },
  tags: {
    bank: "banca",
    reconciliation: "riconciliazione",
  },
  fields: {
    exactAmount: "Importo esatto",
    status: "Stato",
    company: "Azienda",
    account: "Conto bancario",
    csv: "Estratto conto",
    line: "Movimento bancario",
    transactionId: "ID transazione",
    bookedDate: "Data contabile",
    amount: "Importo",
    currency: "Valuta",
    journalLine: "Riga contabile",
    entryNumber: "Registrazione contabile",
    description: "Descrizione",
    journalDate: "Data della registrazione",
    confirm: "Conferma la riconciliazione",
    confirmDescription: "Non viene salvato nulla finché il valore non è true.",
    imported: "Importate",
    skipped: "Duplicati ignorati",
    matchedAt: "Riconciliata il",
    page: "Pagina",
    pageSize: "Righe per pagina",
    visibleTotal: "Movimenti corrispondenti",
    total: "Totale",
  },
  ui: {
    exactMatch: "Corrispondenza esatta",
    csvFormat: "Separatore delle colonne",
    commaFormat: "Virgola",
    semicolonFormat: "Punto e virgola",
    sameDay: "Stesso importo, stesso giorno",
    upload: "Scegli file dell’estratto",
    pasteCsv: "Incolla il testo dell’estratto",
    supportedFormat: "Formati supportati",
    mapping: "Associa colonne",
    chooseColumn: "Scegli una colonna CSV",
    preview: "Anteprima (prime 5 operazioni)",
    matchRow: "Assegna",
    unmatched: "Da abbinare",
    matched: "Abbinata",
    allLines: "Tutte",
    splitMatched: "Suddivisa",
    selectAccount: "Apri conto",
    csvHelp:
      "Scegli un’esportazione bancaria o associa le colonne CSV. Sono obbligatori data e importo con segno.",
    pdfHelp:
      "L’importazione PDF supporta estratti conto multipagina con livello di testo contenenti saldo iniziale e finale, periodo, valuta e righe datate.",
    unsupported:
      "Usa CSV, CAMT.053 XML, testo MT940 o estratti conto PDF con livello di testo. PDF scansionati come immagini e fogli di calcolo non sono supportati.",
    chooseBankAccount: "Scegli un conto bancario",
    chooseBankAccountHint:
      "Apri un conto per vedere i movimenti ancora da abbinare.",
    chooseScope: "Scegli un’azienda e un conto bancario attivo.",
    chooseScopeHint:
      "Seleziona azienda e conto bancario qui sopra, oppure collega una banca per importare gli estratti conto.",
    chooseScopeHintImport:
      "Qui vedi i movimenti di un conto bancario e li abbini alle fatture emesse e ricevute. Scegli il conto qui sopra e carica un estratto conto della tua banca: CSV, CAMT.053, MT940 o PDF.",
    allMatchedTitle: "Tutti i movimenti dell’estratto conto sono riconciliati",
    allMatchedHint:
      "Ogni movimento importato su questo conto è già abbinato. Passa a Tutti per rivedere le riconciliazioni.",
    showAllLines: "Mostra tutti i movimenti",
    pickLineTitle: "Scegli un movimento bancario da abbinare",
    pickLineHint: "Apri i movimenti bancari e scegli una riga da riconciliare.",
    search: "Cerca",
    searchPlaceholder: "Nome, testo, riferimento o importo",
    noMatchedLines: "Nessun movimento riconciliato in questo estratto conto",
    noSearchResults: "Nessun movimento corrisponde alla ricerca",
    downloadPage: "Scarica questa pagina in CSV",
    clearSearch: "Cancella ricerca",
    noAccounts: "Non ci sono ancora conti bancari in contabilità",
    noAccountsHint:
      "Prima di importare un estratto conto, configura la contabilità o aggiungi un conto bancario.",
    openAccounting: "Apri Contabilità",
    noTransactions: "Non ci sono ancora movimenti bancari",
    empty: "Nessuna riga da riconciliare",
    emptyHint: "Importa un estratto conto per iniziare.",
    review: "Controlla le corrispondenze",
    noCandidates: "Nessuna riga contabile corrispondente",
    noCandidatesHint:
      "Controlla il conto bancario, la valuta e l’importo della scrittura.",
    alreadyMatched: "Questa riga è già riconciliata.",
    importShort: "Importa",
    importAction: "Importa estratto",
    connectionsAction: "Banche collegate",
    listAction: "Mostra righe bancarie",
    back: "Indietro",
    previous: "Precedente",
    next: "Successiva",
    matchAction: "Riconcilia questa scrittura",
    confirmHint:
      "Il collegamento registra chi ha confermato. Non crea scritture e non trasferisce denaro.",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description:
        "Scegli un’azienda e un conto bancario attivo e registrabile nella sua valuta.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accedi",
      description: "Accedi per usare la riconciliazione bancaria.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo aziendale non consente questa operazione.",
    },
    notFound: {
      title: "Conto o riga bancaria non disponibile",
      description: "Controlla l’azienda e il conto selezionati.",
    },
    server: {
      title: "Operazione bancaria non riuscita",
      description:
        "Riprova. Se l’operazione fallisce, i dati restano invariati.",
    },
    unknown: {
      title: "Errore bancario imprevisto",
      description: "Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Le modifiche sono ancora nel modulo.",
    },
    conflict: {
      title: "Conflitto nella riconciliazione",
      description:
        "Aggiorna l’estratto conto e controlla la scrittura selezionata.",
    },
  },
  balances: {
    overview: "Conti e totali",
    title: "Saldi dell’estratto conto",
    ledgerComparison: "Confronto con la contabilità",
    period: "Periodo dell’estratto conto",
    allImports: "Tutti gli estratti conto",
    verified: "Saldi dell’estratto verificati",
    unverifiedHint:
      "Questo import ha saldi iniziale e finale non verificati. Puoi comunque abbinare i movimenti.",
    bankOpening: "Saldo bancario iniziale",
    ledgerOpening: "Saldo contabile iniziale",
    openingDifference: "Differenza iniziale",
    bankClosing: "Saldo bancario finale",
    ledgerClosing: "Saldo contabile finale",
    closingDifference: "Differenza finale",
    openingLedger: "Controlla le registrazioni precedenti",
    periodLedger: "Controlla le registrazioni del periodo",
    reviewUnmatched: "Controlla i movimenti da abbinare",
    differenceHint:
      "La differenza è il saldo bancario meno quello contabile. Se i saldi iniziali non coincidono, controlla le registrazioni precedenti.",
  },
  check: {
    balanceDetails:
      "Controlla le date e le valute dell’estratto. Per verificare i saldi servono giornate contabili intere.",
    balanceMismatch:
      "Il saldo iniziale e i movimenti contabilizzati non danno il saldo finale. Cerca movimenti mancanti o duplicati nell’estratto originale.",
    balanceOverlap:
      "Questo periodo si sovrappone a un estratto verificato. Confronta date, saldi e movimenti prima di importare di nuovo.",
    balanceContinuity:
      "Il saldo finale non coincide con quello iniziale dell’estratto successivo. Controlla entrambi gli estratti.",
    duplicateStatementLines:
      "Nell’estratto si ripete un identificativo di movimento. Controlla il file originale prima di importarlo.",
    pdfFormat: "Carica un file PDF di estratto conto bancario valido.",
    pdfSize: "Usa un estratto conto PDF fino a 4 MB e 100 pagine.",
    pdfScanned:
      "PDF illeggibile o scansionato: è necessario un livello di testo selezionabile.",
    pdfIncompletePages:
      "Mancano una o più pagine nell’estratto conto PDF. Carica l’estratto multipagina completo.",
    pdfUnsupportedLayout:
      "Impossibile estrarre saldi e movimenti da questo layout PDF. Verifica saldo iniziale, saldo finale, date e importi con segno.",
    encoding: "Salva il file come CSV in UTF-8.",
    mappingHeader:
      "Scegli il separatore e usa almeno quattro colonne con nome nell’intestazione.",
    mapping: "Scegli una colonna diversa per ogni campo obbligatorio.",
    columns: "La riga {{row}} deve avere le stesse colonne dell’intestazione.",
    value: "Valore non valido per {{field}} alla riga {{row}}.",
    size: "Usa un CSV di al massimo 256 KB e 1000 righe di dati.",
    header:
      "Usa esattamente le intestazioni transactionId,date,amount,currency.",
    empty: "Aggiungi almeno una riga di transazione.",
    row: "Controlla ID, data, importo con segno e valuta alla riga {{row}}.",
    duplicate: "La riga {{row}} ripete un ID di transazione con dati diversi.",
    storedDuplicate: "Una riga già salvata usa lo stesso ID con dati diversi.",
    currency: "Tutte le righe devono usare la valuta aziendale.",
    journalTaken: "La riga contabile selezionata è già riconciliata.",
    journalMatch:
      "Scegli una riga registrata e non riconciliata per lo stesso conto, importo e valuta.",
    confirmation:
      "Non è stato salvato nulla. Ripeti la stessa chiamata con confirm su true.",
    splitTotalMismatch:
      "Le quote suddivise devono sommare esattamente all'importo della riga bancaria.",
    discountAccount:
      "Il conto {{code}} per gli sconti ottenuti è disattivato. Attivalo nel piano dei conti e abbina di nuovo la riga.",
    splitMissingRate:
      "Nessun tasso di cambio {{from}}/{{to}} per il {{date}}. Aggiungilo nei tassi di cambio e ripartisci di nuovo la riga.",
    splitTargetInvalid:
      "Verifica che ogni fattura cliente, fattura fornitore o conto appartenga a questa azienda e sia compatibile con il movimento, in entrata o in uscita.",
  },
  reconciliation: {
    statusTitle: "Stato riconciliazione",
    accountsTitle: "Stato dei conti bancari",
    unmatchedLines: "Da abbinare",
    matchedLines: "Abbinate",
    statementNet: "Netto dell'estratto conto",
    ledgerBalance: "Saldo contabile",
    difference: "Differenza",
  },
  autoMatch: {
    withDiscount: "Sconto di {{amount}} detratto",
    blocked: {
      discount:
        "Il conto {{code}} per gli sconti ricevuti è disattivato. Attivalo nel piano dei conti, poi accetta l'abbinamento.",
      fee: "Il conto {{code}} per le commissioni bancarie è disattivato. Attivalo nel piano dei conti, poi accetta l'abbinamento.",
      gain: "Il conto {{code}} per gli utili su cambi è disattivato. Attivalo nel piano dei conti, poi accetta l'abbinamento.",
      loss: "Il conto {{code}} per le perdite su cambi è disattivato. Attivalo nel piano dei conti, poi accetta l'abbinamento.",
    },
    undoReason: "Suggerimento accettato e poi annullato",
    undoChanged:
      "Uno di questi movimenti è cambiato nel frattempo. Non è stato annullato nulla. Apri il movimento e rimuovi l'abbinamento da lì.",
    undone: "Annullati: {{count}}. I movimenti sono di nuovo da assegnare.",
    undo: "Annulla",
    title: "Abbinamenti suggeriti",
    description:
      "Questi movimenti corrispondono chiaramente a una fattura cliente, a una fattura fornitore o a una registrazione contabile. Controlla le proposte e accettale insieme.",
    success: "Abbinamento automatico completato",
    action: "Abbina in automatico",
    dryRun: "Solo anteprima",
    previewAction: "Anteprima abbinamenti",
    applyAction: "Applica abbinamenti",
    previewBanner: "Anteprima: trovati {{count}} abbinamenti univoci.",
    appliedBanner: "Abbinate automaticamente {{count}} righe bancarie.",
    skippedHint: "{{count}} righe ambigue lasciate alla revisione manuale.",
    matchedCount: "Abbinate",
    invoiceMatches: "Fatture",
    billMatches: "Fatture fornitori",
    journalMatches: "Righe contabili",
    skippedAmbiguous: "Movimenti senza abbinamento univoco",
    items: "Elementi abbinati",
    targetType: "Tipo",
    targetLabel: "Destinazione",
    basisLabel: "Criterio",
    emptyTitle: "Nessun abbinamento automatico trovato",
    emptyHint:
      "Abbina a mano i movimenti aperti oppure consenti più giorni tra fattura e pagamento nelle regole di abbinamento.",
    targets: {
      journal_line: "Riga contabile",
      invoice: "Fattura",
      bill: "Fattura fornitore",
    },
    basis: {
      reference: "Stessa causale",
      iban: "Stesso numero di conto bancario",
      amount_date: "Stesso importo, data vicina",
      fx_tolerance: "Piccola differenza di commissione o cambio",
    },
  },
  split: {
    title: "Dividi un pagamento",
    description:
      "Un solo pagamento per più fatture? Indica quale parte va a ciascuna.",
    success: "Il pagamento è abbinato",
    openAction: "Suddividi",
    allocations: "Per cosa erano i soldi?",
    count: "Quote",
    remaining: "Ancora da dividere",
    selectTarget: "Scegli",
    nothingOpen: "Niente in sospeso",
    addRow: "Aggiungi un’altra fattura o un conto",
    removeRow: "Rimuovi",
    confirmAction: "Salva la divisione",
    documentCandidates: "Fatture clienti e fornitori da saldare",
    types: {
      journal_line: "Registrazione esistente",
      invoice: "Fattura cliente",
      bill: "Fattura fornitore",
      account: "Conto",
    },
    missing: {
      target: "Scegli in ogni riga per cosa erano i soldi.",
      amount: "Inserisci un importo in ogni riga.",
      rest: "Restano {{amount}} da dividere.",
      tooMuch: "Hai assegnato {{amount}} di troppo.",
    },
  },
  import: {
    title: "Importa estratto conto",
    description: "Importa i movimenti di un conto da un file.",
    success: "Estratto conto elaborato",
  },
  list: {
    title: "Movimenti bancari",
    description:
      "Controlla i movimenti importati e collegali alle registrazioni contabili già effettuate.",
    success: "Righe bancarie caricate",
  },
  candidates: {
    title: "Abbina movimento bancario",
    description:
      "Conferma il suggerimento o registra il movimento in un altro modo.",
    success: "Scritture corrispondenti caricate",
  },
  match: {
    title: "Conferma riconciliazione bancaria",
    description:
      "Collega questo movimento bancario alla registrazione contabile già effettuata.",
    success: "Riga bancaria riconciliata",
  },
  reconcile: {
    linkDocument: "Collega fattura",
    undoBooking: "Annulla registrazione",
    chooseDocument: "Scegli una fattura o ripartisci il pagamento",
    moreOptions: "Altro",
    others: "Mostra altri documenti da saldare ({{count}})",
    progress: "{{done}} di {{total}} abbinati",
    list: "Torna ai pagamenti da esaminare",
    linkedEntry: "Registrazione collegata",
    moneyIn: "{{amount}} da {{name}}: collegato a {{target}}.",
    moneyOut: "{{amount}} a {{name}}: collegato a {{target}}.",
    linked: "Collegato a {{target}}",
    booked: "Registrato come «{{target}}»",
    show: "Vedi",
    open: "Apri",
    openEntry: "Apri la registrazione",
    linkedTo: "Collegato alla registrazione {{entry}}",
    undoHint:
      "Il pagamento tornerà da esaminare. Le registrazioni create al salvataggio verranno annullate con la data di oggi.",
    undoReason: "Abbinato per errore",
    undone: "Il pagamento è di nuovo da esaminare.",
    linksOnly:
      "Questa registrazione esiste già. Confermando la colleghi soltanto, nulla viene registrato due volte.",
    undoOtherDate: "Annulla con un’altra data",
    nextLine: "Movimento successivo",
    allDone: "Tutti i movimenti di questo conto sono abbinati.",
    splitWhy:
      "Non si può abbinare in un solo passaggio. Suddividendo, questo abbinamento è già inserito: aggiungi il resto.",
    suggested: "Corrispondenza probabile",
    noSuggestionHint:
      "Nei tuoi conti non c'è ancora una registrazione corrispondente. A cosa si riferisce il movimento?",
    confirm: "Conferma abbinamento",
    skip: "Salta",
    otherwise: "Senza fattura o ricevuta",
    backToList: "Torna ai movimenti",
    undoing: "Annullamento dell’abbinamento…",
    chooseCategory:
      "Scegli a cosa si riferisce il pagamento per poterlo registrare.",
    suggestedCategory:
      "La descrizione del pagamento corrisponde a questa categoria. Puoi cambiarla.",
    bookTo: "Scegli la causale",
    book: "Registra pagamento",
    private: "Privato ({{account}})",
    createDrawing: "Movimento personale? Crea un conto per registrarlo.",
    ownerDrawings: "Prelievi del titolare",
    privateDescription: "Uso privato",
    enterKey: "Invio",
    keys: "Tasti: Invio conferma, le frecce cambiano l'abbinamento, P registra come privato, S suddivide, N salta.",
    reasons: {
      amount: "Stesso importo",
      date: "Data entro 3 giorni",
      counterparty: "Controparte corrispondente",
      reference: "Riferimento nel testo",
    },
  },
};
