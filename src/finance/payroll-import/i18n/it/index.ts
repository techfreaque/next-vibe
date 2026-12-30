import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    exampleFileName: "esempio-stipendi.csv",
    nameColumn: "Nome (facoltativo)",
    personColumn: "Matricola o nome",
    columnRequired: "Scegli la colonna che contiene questo dato.",
    zeroColumns:
      "Mancano questi importi: {{columns}}. Impostali a zero solo se in questo prospetto non sono dovuti.",
    acceptZeroColumns: "Usa le colonne e gli importi a zero",
    paidRange: "Inserisci un importo da zero a {{amount}}.",
    people: "Costi per persona",
    employerCost: "Costo per la tua impresa",
    staffPayment: "Da versare al personale",
    viewStatement: "Vedi il prospetto paga",
    savedSummary:
      "Hai salvato le paghe di {{month}} con {{employees}} righe. Controlla il costo per persona e gli importi ancora da pagare.",
    otherDetails: "Altri dati",
    unreadableFile: "Impossibile leggere il file. Selezionalo di nuovo.",
    viewBank: "Apri tutti i movimenti bancari",
    setupAccounts: "Scegli dove registrare le paghe nei tuoi conti",
    postedNext:
      "Le paghe sono state registrate. Controlla in banca quali bonifici sono già partiti.",
    reversedNext:
      "La registrazione è stata annullata. Controlla i bonifici che hai già fatto.",
  },
  payments: {
    open: "Da pagare",
    paid: "Pagato",
    mark: "Segna come pagato",
    options: "Opzioni di pagamento",
    partial: "Importo già pagato",
    record: "Registra pagamento",
    linkBank: "Cerca un bonifico",
    recordLinked: "Registra pagamento collegato",
    bankLinked: "Bonifico collegato",
    undo: "Annulla registrazione",
    saved: "Pagamento registrato",
    undone: "Registrazione rimossa",
    conflict:
      "L’importo supera il saldo residuo o il bonifico è già collegato. Controlla il prospetto e riprova.",
    collective: "Versamenti cumulativi degli stipendi",
    collectiveNote:
      "I versamenti cumulativi riducono il totale residuo. Ogni riga mostra i pagamenti assegnati alla persona.",
    otherRecipients: "Altri beneficiari",
    recognised: "Persone riconosciute nel file",
    payout: "Netto da versare",
    totalCost: "Costo totale per la tua impresa",
    more: "Altro",
    paymentId: "Identificativo del pagamento",
    recipient: "Beneficiario",
    amountCents: "Importo in centesimi",
    help: "Registra i pagamenti effettuati nel prospetto mensile.",
    missingColumns:
      "Mancano queste colonne: {{columns}}. Scegli un file completo.",
    reviewColumns: "Controlla gli importi mancanti",
  },
  tags: {
    finance: "finanza",
    payroll: "paghe",
    import: "importazione",
    reconciliation: "riconciliazione",
  },
  disclaimer:
    "Chiedi al consulente paghe di verificare gli importi e i conti prima di registrarli.",
  enums: {
    batchStatus: {
      DRAFT: "Non torna",
      RECONCILED: "Pronto da registrare",
      POSTED: "Registrato",
      REVERSED: "Registrazione annullata",
    },
    importFormat: {
      CSV_STANDARD: "File (CSV)",
      JSON_V1: "File (JSON)",
      MANUAL_SUMMARY: "Inserire a mano",
    },
    postAction: {
      POST: "Registrare le paghe",
      REVERSE: "Annullare la registrazione",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Costo salari lordi",
      EMPLOYER_SOCIAL_EXPENSE: "Contributi previdenziali a carico azienda",
      EMPLOYER_HEALTH_EXPENSE: "Contributi sanitari a carico azienda",
      NET_WAGES_PAYABLE: "Debiti per salari netti",
      INCOME_TAX_PAYABLE: "Debiti per ritenute fiscali",
      SOCIAL_FUND_PAYABLE: "Debiti verso enti previdenziali",
      HEALTH_FUND_PAYABLE: "Debiti verso enti sanitari",
      OTHER_DEDUCTIONS_PAYABLE: "Debiti per altre trattenute",
    },
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i dati delle paghe e riprova.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire le importazioni delle paghe.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per importare le paghe di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Il lotto paghe non è stato trovato.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Il lotto paghe non può essere elaborato nello stato attuale.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non è raggiungibile. Riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Errore imprevisto durante l'elaborazione del lotto paghe.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta le modifiche prima di uscire.",
    },
    invalidDate: "Scegli una data valida.",
    invalidReversalDate: "Scegli la data di pagamento o una data successiva.",
    idempotencyConflict:
      "Questa chiave di idempotenza è già stata usata per un altro lotto paghe.",
    duplicatePayload: "Queste paghe esistono già come {{batchNumber}}.",
    mappingAccountInvalid:
      "Ogni conto paghe deve essere un conto attivo e movimentabile di questa azienda.",
    mappingAccountTypeMismatch:
      "Il conto {{account}} ha il tipo sbagliato per questa voce paghe (conti di costo per il costo del personale, conti di debito per i versamenti).",
    mappingMissing: "Scegli prima i conti delle paghe.",
    mappingOtherDeductionsMissing:
      "Il lotto contiene altre trattenute: serve un conto di debito per altre trattenute.",
    alreadyPosted: "Queste paghe sono già registrate.",
    alreadyReversed: "Questo lotto paghe è già stornato.",
    notPosted: "Si possono stornare solo lotti paghe registrati.",
    unbalancedBatch:
      "Gli importi non tornano: il netto è il lordo meno imposta, contributi e altre trattenute.",
    periodClosed: "Il mese di questa data è chiuso nei conti.",
    exchangeRateMissing:
      "Nessun tasso di cambio da {{from}} a {{to}} disponibile per la data di pagamento.",
    postingFailed:
      "Impossibile creare o contabilizzare la registrazione delle paghe con Dare e Avere in quadratura.",
    reversalFailed: "Impossibile stornare la scrittura paghe.",
    bankMatchedEntry:
      "La scrittura paghe è abbinata a un movimento dell'estratto conto e non può essere stornata.",
    parse: {
      emptyPayload: "Scegli un file o incollane il contenuto.",
      invalidHeader:
        "Abbina ciascun campo paghe alla sua colonna. Puoi lasciare vuoto il centro di costo.",
      invalidJson:
        "I dati JSON non sono validi o non seguono il formato paghe JSON v1.",
      invalidRowColumnCount:
        "La riga {{line}} ha un numero di colonne diverso dall’intestazione.",
      invalidEmployeeRef:
        "Riga {{line}}: inserisci il nome o il numero della persona.",
      invalidAmount:
        "La riga {{line}} ha un importo mancante, negativo o non valido (al massimo 2 decimali).",
      noLines: "Inserisci almeno una persona.",
      tooManyLines:
        "Un lotto paghe può contenere al massimo 5000 righe dipendente.",
      totalTooLarge: "Un totale del lotto supera l'importo massimo supportato.",
    },
  },
  list: {
    title: "Paghe",
    titleShort: "Paghe",
    description:
      "Importa le paghe del mese e registrale in un'unica scrittura.",
    success: {
      title: "Lotti paghe caricati",
      description: "Lotti paghe e abbinamento dei conti caricati.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda di cui vedere i lotti paghe.",
      },
      status: {
        label: "Stato",
        description: "Filtra i lotti paghe per stato.",
        placeholder: "Tutti gli stati",
      },
      page: {
        label: "Pagina",
        description: "Numero di pagina dell'elenco lotti.",
      },
      pageSize: {
        label: "Lotti per pagina",
        description: "Numero di lotti per pagina.",
      },
    },
    response: {
      totalCount: "Lotti totali",
      selectedCompanyId: "ID azienda selezionata",
      selectedCompanyName: "Azienda",
      selectedCompanyCurrency: "Valuta aziendale",
      profileStatus: "Stato del profilo paese",
      profileId: "Profilo paese",
      mappingConfigured: "Abbinamento conti impostato",
      disclaimer: "Avvertenza",
      legKey: "Riga della scrittura",
      accountCode: "Codice conto",
      accountName: "Nome conto",
      suggestedAccountCode: "Conto proposto",
      batchNumber: "Numero lotto",
      payrollPeriod: "Periodo paghe",
      payDate: "Data di pagamento",
      sourceFormat: "Formato di origine",
      sourceFileName: "File di origine",
      sourceSha256: "SHA-256 dell'origine",
      currency: "Valuta",
      employeeCount: "Dipendenti",
      totalGross: "Lordo",
      totalEmployerSocial: "Contributi previdenziali azienda",
      totalEmployerHealth: "Contributi sanitari azienda",
      totalEmployeeSocial: "Contributi previdenziali dipendente",
      totalEmployeeHealth: "Contributi sanitari dipendente",
      totalIncomeTax: "Ritenute fiscali",
      totalOtherDeductions: "Altre trattenute",
      totalNetPayable: "Netto",
      isBalanced: "In quadratura",
      discrepancy: "Differenza",
      status: "Stato",
      notes: "Note",
      createdAt: "Importato il",
      postedAt: "Registrato il",
      reversedAt: "Stornato il",
      employeeRef: "Codice dipendente",
      side: "Sezione",
      amount: "Importo",
    },
    widget: {
      configureAccounts: "Conti paghe",
      importPayroll: "Importa paghe",
      disclaimerTitle: "Chiedi una verifica",
      profileNotConfiguredTitle: "Nessun conto suggerito per questo Paese",
      profileNotConfiguredMessage:
        "Scegli i conti a mano. Gli altri passaggi restano gli stessi.",
      profileDraftTitle: "I conti suggeriti non sono ancora verificati",
      profileDraftMessage:
        "Chiedi al consulente paghe di confermare i conti prima di registrare.",
      mappingHeading: "Conti paghe",
      mappingSubtitle:
        "Questi conti vengono usati per ogni registrazione delle paghe.",
      mappingEmptyTitle: "Scegli i conti delle paghe una sola volta",
      mappingEmptyMessage: "Poi registrerà ogni mese con un clic.",
      suggestedLabel: "Proposto: {{code}}",
      notMapped: "Non scelto",
      emptyTitle: "Non ci sono ancora prospetti paga",
      emptyMessage:
        "Carica il file del programma paghe o inserisci i dati delle buste paga.",
      balancedYes: "In quadratura",
      balancedNo: "Non in quadratura",
      details: "Dettagli",
      postAction: "Controlla e registra",
      reverseAction: "Annulla registrazione",
      discrepancyHeading: "Gli importi non tornano",
      discrepancyMessage:
        "Differenza di {{amount}}. Correggi il file e importalo di nuovo.",
      previewHeading: "Verrà registrato così",
      sideDebit: "Dare",
      sideCredit: "Avere",
      chooseAccounts: "Scegli i conti",
    },
  },
  mapping: {
    title: "Conti paghe",
    titleShort: "Conti paghe",
    description: "Scegli una sola volta il conto per ogni voce delle paghe.",
    success: {
      title: "Conti salvati",
      description: "L'abbinamento dei conti paghe è stato salvato.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda a cui si applica l'abbinamento.",
      },
      expenseAccount: {
        description: "Conto di costo di questa azienda.",
      },
      liabilityAccount: {
        description: "Conto di debito di questa azienda.",
      },
      otherDeductionsAccount: {
        description:
          "Conto di debito facoltativo, necessario solo se i lotti contengono altre trattenute.",
      },
    },
    response: {
      saved: "Salvato",
      mappingId: "ID abbinamento",
      updatedAt: "Aggiornato il",
    },
    widget: {
      back: "Indietro",
      submit: "Salva",
      savedMessage: "D'ora in poi ogni mese viene registrato su questi conti.",
      backToList: "Tutte le paghe",
      hint: "La quota del dipendente e quella dell'azienda vanno sullo stesso conto.",
    },
  },
  import: {
    manual: {
      person: "Persona (nome o numero)",
      costCentre: "Centro di costo (facoltativo)",
      gross: "Lordo",
      incomeTax: "Imposta sul reddito",
      employeeSocial: "Contributi, dipendente",
      employeeHealth: "Sanità, dipendente",
      otherDeductions: "Altre trattenute",
      netPayable: "Netto da pagare",
      employerSocial: "Contributi, azienda",
      employerHealth: "Sanità, azienda",
      add: "Aggiungi persona",
      remove: "Rimuovi persona {{number}}",
    },
    title: "Importare le paghe",
    titleShort: "Importa paghe",
    description:
      "Carica il file del programma paghe o inserisci gli importi delle buste paga. Per ora non viene registrato nulla.",
    success: {
      title: "Lotto paghe importato",
      description:
        "Il lotto paghe è stato letto, dotato di impronta SHA-256 e salvato.",
    },
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda a cui appartengono le paghe.",
      },
      sourceFormat: {
        label: "Come lo inserisce?",
        description:
          "Carica un file, incollane il contenuto o inserisci gli importi a mano.",
      },
      payrollPeriod: {
        label: "Mese delle paghe",
        description: "Il mese lavorato.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Data di pagamento",
        description:
          "Controlla la data suggerita. Inserisci il giorno del pagamento effettuato o previsto.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Valuta",
        description: "Solo se non è la valuta dell'azienda.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nome del file",
        description: "Per ritrovare il file in seguito.",
        placeholder: "paghe-2026-01.csv",
      },
      rawPayload: {
        label: "Oppure incolla qui il contenuto",
        description: "Esattamente come lo produce il programma paghe.",
        placeholder: "Incolla il contenuto del file",
      },
      manualLines: {
        label: "Righe riepilogative manuali (JSON)",
        description:
          "Righe per dipendente, con tutti gli importi in centesimi interi.",
      },
      notes: {
        label: "Note",
        description: "Note interne facoltative per questo lotto.",
        placeholder: "Elaborazione mensile ordinaria",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description:
          "Chiave facoltativa: un nuovo tentativo restituisce lo stesso lotto invece di importarlo due volte.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "ID lotto",
      idempotentReplay: "Chiamata ripetuta",
    },
    widget: {
      back: "Indietro",
      submit: "Controlla e salva",
      reconciledTitle: "Salvato. Gli importi tornano.",
      draftTitle: "Salvato, ma gli importi non tornano",
      resultSummary:
        "{{batchNumber}} · {{status}} · Dipendenti: {{employees}} · lordo {{gross}} · netto {{net}}",
      reviewAndPost: "Controlla e registra",
      backToList: "Tutte le paghe",
      insertSample: "Inserisci un esempio",
      csvHeaderHint:
        "Usa i nomi delle colonne del tuo software paghe. Abbina qui sotto quelli che non vengono riconosciuti.",
      mapColumns: "Abbina le colonne del cedolino",
      noColumn: "Nessuna colonna selezionata",
      sourceColumn: "Colonna {{index}}: {{header}}",
      useColumns: "Usa queste colonne",
      downloadSample: "Scarica un CSV di esempio",
      liveBalanced: "Gli importi tornano",
      liveUnbalanced: "Gli importi non tornano",
      liveSummary:
        "Dipendenti: {{employees}} · lordo {{gross}} · netto {{net}} · differenza {{discrepancy}}",
      liveInvalid: "Non ancora completo o illeggibile",
      liveInvalidMessage: "Controlla la riga {{line}}.",
      chooseFile: "Scegli file",
      otherFile: "Scegli un altro file",
      dropHint:
        "Scegli il foglio (.csv) o il file di dati (.json o .txt) dello studio che ti segue.",
    },
  },
  post: {
    title: "Registrare le paghe",
    titleShort: "Registra paghe",
    description: "Un'unica scrittura per tutte le paghe. Si può annullare.",
    success: {
      title: "Fatto",
      description: "La scrittura paghe è stata registrata o stornata.",
    },
    fields: {
      batchId: {
        label: "Lotto paghe",
        description: "Lotto paghe da registrare o stornare.",
      },
      action: {
        label: "Cosa vuole fare?",
        description: "Registra il lotto in contabilità generale o stornalo.",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description:
          "Ripetendo la chiamata con la stessa chiave si ottiene il risultato originale, senza doppia registrazione.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Annullare in data",
        description: "Vuoto significa la data di pagamento.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Perché?",
        description: "Il motivo viene salvato con la registrazione contabile.",
        placeholder: "Elaborazione paghe errata",
      },
    },
    response: {
      id: "ID lotto",
      journalEntryId: "ID scrittura",
      reversalJournalEntryId: "ID scrittura di storno",
    },
    widget: {
      back: "Indietro",
      submitPost: "Registra ora",
      submitReverse: "Annulla registrazione",
      postedSummary: "{{batchNumber}} · {{status}} · lordo {{gross}}",
      viewList: "Tutte le paghe",
      journalHeading: "Nei conti",
      glNotice: "Il mese della data di pagamento deve essere ancora aperto.",
    },
  },
};
