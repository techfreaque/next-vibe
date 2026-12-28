import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanza",
    payroll: "paghe",
    import: "importazione",
    reconciliation: "riconciliazione",
  },
  disclaimer:
    "Faccia controllare importi e conti dal consulente paghe prima di registrare.",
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
      description: "Controlli i dati dell'importazione paghe e riprovi.",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Acceda per gestire le importazioni delle paghe.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non ha i permessi per le importazioni paghe di questa azienda.",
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
      description: "Server non raggiungibile. Riprovi.",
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
      description: "Salvi o annulli le modifiche prima di uscire.",
    },
    invalidDate: "Scelga una data valida.",
    invalidReversalDate: "Scelga un giorno dalla data di pagamento in poi.",
    idempotencyConflict:
      "Questa chiave di idempotenza è già stata usata per un altro lotto paghe.",
    duplicatePayload: "Queste paghe esistono già come {{batchNumber}}.",
    mappingAccountInvalid:
      "Ogni conto paghe deve essere un conto attivo e movimentabile di questa azienda.",
    mappingAccountTypeMismatch:
      "Il conto {{account}} ha il tipo sbagliato per questa voce paghe (conti di costo per il costo del personale, conti di debito per i versamenti).",
    mappingMissing: "Scelga prima i conti paghe.",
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
      "Impossibile creare o registrare la scrittura paghe in quadratura.",
    reversalFailed: "Impossibile stornare la scrittura paghe.",
    bankMatchedEntry:
      "La scrittura paghe è abbinata a un movimento dell'estratto conto e non può essere stornata.",
    parse: {
      emptyPayload: "Scelga un file o incolli il contenuto.",
      invalidHeader:
        "Abbina ciascun campo paghe alla sua colonna. Puoi lasciare vuoto il centro di costo.",
      invalidJson:
        "I dati JSON non sono validi o non seguono il formato paghe JSON v1.",
      invalidRowColumnCount:
        "La riga {{line}} ha un numero di colonne diverso dall’intestazione.",
      invalidEmployeeRef:
        "Riga {{line}}: inserisca nome o numero della persona.",
      invalidAmount:
        "La riga {{line}} ha un importo mancante, negativo o non valido (al massimo 2 decimali).",
      noLines: "Inserisca almeno una persona.",
      tooManyLines:
        "Un lotto paghe può contenere al massimo 5000 righe dipendente.",
      totalTooLarge: "Un totale del lotto supera l'importo massimo supportato.",
    },
  },
  list: {
    title: "Paghe",
    titleShort: "Paghe",
    description:
      "Importi le paghe del mese e le registri in un'unica scrittura.",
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
      allStatuses: "Tutti",
      disclaimerTitle: "Faccia controllare",
      profileNotConfiguredTitle: "Nessun conto suggerito per questo Paese",
      profileNotConfiguredMessage:
        "Scelga lei i conti. Tutto il resto funziona allo stesso modo.",
      profileDraftTitle: "I conti suggeriti non sono ancora verificati",
      profileDraftMessage:
        "Li faccia confermare dal consulente paghe prima di registrare.",
      mappingHeading: "Conti paghe",
      mappingSubtitle: "Usati per ogni registrazione delle paghe.",
      mappingEmptyTitle: "Scelga una volta i conti paghe",
      mappingEmptyMessage: "Poi registrerà ogni mese con un clic.",
      suggestedLabel: "Proposto: {{code}}",
      notMapped: "Non scelto",
      batchesHeading: "Paghe",
      emptyTitle: "Ancora nessuna paga",
      emptyMessage:
        "Carichi il file del programma paghe o inserisca le buste paga.",
      employeesCount: "Dipendenti: {{count}}",
      payDateLabel: "Pagamento il {{date}}",
      balancedYes: "In quadratura",
      balancedNo: "Non in quadratura",
      details: "Dettagli",
      hideDetails: "Nascondi dettagli",
      postAction: "Controlla e registra",
      reverseAction: "Annulla registrazione",
      discrepancyHeading: "Gli importi non tornano",
      discrepancyMessage:
        "Differenza di {{amount}}. Corregga il file e lo importi di nuovo.",
      previewHeading: "Verrà registrato così",
      sideDebit: "Dare",
      sideCredit: "Avere",
      pageInfo: "Pagina {{page}} di {{total}}",
      previous: "Indietro",
      next: "Avanti",
      chooseAccounts: "Scegli i conti",
    },
  },
  mapping: {
    title: "Conti paghe",
    titleShort: "Conti paghe",
    description: "Scelga una volta il conto per ogni parte delle paghe.",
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
      "Carichi il file del programma paghe o inserisca gli importi delle buste paga. Non si registra ancora nulla.",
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
          "Carichi o incolli un file, oppure inserisca gli importi a mano.",
      },
      payrollPeriod: {
        label: "Mese delle paghe",
        description: "Il mese lavorato.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Data di pagamento",
        description: "Le paghe si registrano in questo giorno.",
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
        label: "Oppure incolli qui il contenuto",
        description: "Esattamente come lo produce il programma paghe.",
        placeholder: "Incolla il contenuto del file",
      },
      manualLines: {
        label: "Righe riepilogative manuali (JSON)",
        description:
          "Elenco di righe dipendente, tutti gli importi in centesimi interi.",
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
      liveInvalidMessage: "Controlli la riga {{line}}.",
      chooseFile: "Scegli file",
      otherFile: "Scegli un altro file",
      dropHint: "Trascini qui il file CSV o JSON.",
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
        description: "Resta con la registrazione.",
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
