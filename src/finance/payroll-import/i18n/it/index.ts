import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanza",
    payroll: "paghe",
    import: "importazione",
    reconciliation: "riconciliazione",
  },
  disclaimer:
    "Bozza da verificare: prima della registrazione faccia controllare importi delle paghe e abbinamento dei conti al suo consulente del lavoro.",
  enums: {
    batchStatus: {
      DRAFT: "Bozza",
      RECONCILED: "Riconciliato",
      POSTED: "Registrato",
      REVERSED: "Stornato",
    },
    importFormat: {
      CSV_STANDARD: "CSV standard",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Righe riepilogative manuali",
    },
    postAction: {
      POST: "Registra le paghe in contabilità generale",
      REVERSE: "Storna le paghe registrate",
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
    invalidDate: "La data deve essere una data valida nel formato AAAA-MM-GG.",
    invalidReversalDate:
      "La data di storno deve essere una data valida (AAAA-MM-GG) uguale o successiva alla data di pagamento.",
    idempotencyConflict:
      "Questa chiave di idempotenza è già stata usata per un altro lotto paghe.",
    duplicatePayload:
      "Questi dati paghe sono già stati importati come lotto {{batchNumber}}.",
    mappingAccountInvalid:
      "Ogni conto paghe deve essere un conto attivo e movimentabile di questa azienda.",
    mappingAccountTypeMismatch:
      "Il conto {{account}} ha il tipo sbagliato per questa voce paghe (conti di costo per il costo del personale, conti di debito per i versamenti).",
    mappingMissing:
      "Prima di registrare, imposti l'abbinamento dei conti paghe per questa azienda.",
    mappingOtherDeductionsMissing:
      "Il lotto contiene altre trattenute: serve un conto di debito per altre trattenute.",
    alreadyPosted: "Questo lotto paghe è già registrato.",
    alreadyReversed: "Questo lotto paghe è già stornato.",
    notPosted: "Si possono stornare solo lotti paghe registrati.",
    unbalancedBatch:
      "Il lotto paghe non quadra. Ogni riga e il totale del lotto devono rispettare: lordo = netto + ritenute fiscali + contributi del dipendente + altre trattenute.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data di registrazione o di storno.",
    exchangeRateMissing:
      "Nessun tasso di cambio da {{from}} a {{to}} disponibile per la data di pagamento.",
    postingFailed:
      "Impossibile creare o registrare la scrittura paghe in quadratura.",
    reversalFailed: "Impossibile stornare la scrittura paghe.",
    bankMatchedEntry:
      "La scrittura paghe è abbinata a un movimento dell'estratto conto e non può essere stornata.",
    parse: {
      emptyPayload: "I dati paghe sono vuoti.",
      invalidHeader:
        "L'intestazione CSV deve essere: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "I dati JSON non sono validi o non seguono il formato paghe JSON v1.",
      invalidRowColumnCount: "La riga {{line}} non ha esattamente 10 colonne.",
      invalidEmployeeRef:
        "La riga {{line}} ha un codice dipendente vuoto o troppo lungo.",
      invalidAmount:
        "La riga {{line}} ha un importo mancante, negativo o non valido (al massimo 2 decimali).",
      noLines: "I dati paghe non contengono righe dipendente.",
      tooManyLines:
        "Un lotto paghe può contenere al massimo 5000 righe dipendente.",
      totalTooLarge: "Un totale del lotto supera l'importo massimo supportato.",
    },
  },
  list: {
    title: "Importazione paghe da software esterno",
    titleShort: "Importazione paghe",
    description:
      "Importi i giornali paghe dal suo software paghe, li riconcili al centesimo e li registri con una sola scrittura in quadratura in contabilità generale.",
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
      totalGross: "Salari lordi",
      totalEmployerSocial: "Contributi previdenziali azienda",
      totalEmployerHealth: "Contributi sanitari azienda",
      totalEmployeeSocial: "Contributi previdenziali dipendente",
      totalEmployeeHealth: "Contributi sanitari dipendente",
      totalIncomeTax: "Ritenute fiscali",
      totalOtherDeductions: "Altre trattenute",
      totalNetPayable: "Salari netti da pagare",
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
      configureAccounts: "Imposta i conti",
      importPayroll: "Importa paghe",
      allStatuses: "Tutti",
      disclaimerTitle: "Serve la verifica del consulente",
      profileNotConfiguredTitle: "Non configurato per questo paese",
      profileNotConfiguredMessage:
        "Per il paese di questa azienda non esiste ancora un profilo paghe. Può importare, riconciliare e registrare le paghe sui conti che abbina lei. I conti proposti compariranno quando il paese sarà configurato.",
      profileDraftTitle: "Profilo paese in bozza, serve una verifica",
      profileDraftMessage:
        "I conti proposti per questo paese sono una bozza. Prima di registrare, faccia confermare l'abbinamento dei contributi al suo consulente del lavoro.",
      mappingHeading: "Abbinamento conti paghe",
      mappingSubtitle:
        "Conti di contabilità generale usati per ogni riga della scrittura paghe.",
      mappingEmptyTitle: "Nessun abbinamento conti",
      mappingEmptyMessage:
        "Abbini le voci paghe ai suoi conti prima di registrare un lotto.",
      suggestedLabel: "Proposto: {{code}}",
      notMapped: "Non abbinato",
      batchesHeading: "Lotti paghe",
      emptyTitle: "Nessun lotto paghe",
      emptyMessage:
        "Importi un CSV, un JSON o righe riepilogative dal suo software paghe.",
      employeesCount: "{{count}} dipendenti",
      payDateLabel: "Pagamento il {{date}}",
      balancedYes: "In quadratura",
      balancedNo: "Non in quadratura",
      details: "Dettagli",
      hideDetails: "Nascondi dettagli",
      postAction: "Verifica e registra",
      reverseAction: "Storna",
      discrepancyHeading: "Il lotto non quadra",
      discrepancyMessage:
        "Differenza di {{amount}}. Corregga i dati di origine e importi di nuovo. Un lotto che non quadra non si può registrare.",
      previewHeading: "Anteprima della scrittura",
      sideDebit: "Dare",
      sideCredit: "Avere",
      pageInfo: "Pagina {{page}} di {{total}}",
      previous: "Indietro",
      next: "Avanti",
    },
  },
  mapping: {
    title: "Abbinamento conti paghe",
    titleShort: "Conti paghe",
    description:
      "Scelga i conti di contabilità generale usati quando un lotto paghe viene registrato.",
    success: {
      title: "Abbinamento salvato",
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
      submit: "Salva abbinamento",
      savedMessage:
        "I lotti paghe di questa azienda verranno registrati sui conti salvati.",
      backToList: "Torna ai lotti paghe",
      hint: "Contributi del dipendente e dell'azienda passano dagli stessi conti di debito verso enti previdenziali e sanitari.",
    },
  },
  import: {
    title: "Importa giornale paghe",
    titleShort: "Importa paghe",
    description:
      "Incolli o carichi un giornale paghe. Gli importi vengono convertiti al centesimo e ogni riga e il totale del lotto vengono controllati con l'equazione delle paghe.",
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
        label: "Formato",
        description: "Formato dei dati paghe.",
      },
      payrollPeriod: {
        label: "Periodo paghe",
        description: "Mese delle paghe nel formato AAAA-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Data di pagamento",
        description:
          "Data di registrazione della scrittura nel formato AAAA-MM-GG.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Valuta",
        description:
          "Codice valuta ISO di 3 lettere. Predefinita la valuta aziendale.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Nome del file di origine",
        description: "Nome facoltativo del file paghe esportato.",
        placeholder: "paghe-2026-01.csv",
      },
      rawPayload: {
        label: "Dati paghe",
        description:
          "Testo CSV o JSON esattamente come esportato dal software paghe.",
        placeholder: "employeeRef,costCentreCode,gross,...",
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
      submit: "Importa lotto",
      reconciledTitle: "Lotto riconciliato",
      draftTitle: "Salvato come bozza, trovata una differenza",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} dipendenti · lordo {{gross}} · netto {{net}}",
      reviewAndPost: "Verifica e registra",
      backToList: "Torna ai lotti paghe",
      insertSample: "Inserisci esempio fittizio",
      csvHeaderHint:
        "Intestazione: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "I dati quadrano",
      liveUnbalanced: "I dati non quadrano",
      liveSummary:
        "{{employees}} dipendenti · lordo {{gross}} · netto {{net}} · differenza {{discrepancy}}",
      liveInvalid: "Dati non leggibili",
      liveInvalidMessage: "Controlli i dati intorno alla riga {{line}}.",
    },
  },
  post: {
    title: "Registra le paghe",
    titleShort: "Registra paghe",
    description:
      "Registri un lotto paghe riconciliato con una sola scrittura in quadratura in contabilità generale, oppure storni un lotto registrato.",
    success: {
      title: "Scrittura paghe aggiornata",
      description: "La scrittura paghe è stata registrata o stornata.",
    },
    fields: {
      batchId: {
        label: "Lotto paghe",
        description: "Lotto paghe da registrare o stornare.",
      },
      action: {
        label: "Azione",
        description: "Registra il lotto in contabilità generale o stornalo.",
      },
      idempotencyKey: {
        label: "Chiave di idempotenza",
        description:
          "Ripetendo la chiamata con la stessa chiave si ottiene il risultato originale, senza doppia registrazione.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Data di storno",
        description:
          "Predefinita la data di pagamento. Deve essere uguale o successiva e cadere in un periodo aperto.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Motivo dello storno",
        description: "Nota facoltativa salvata sullo storno.",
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
      submitPost: "Registra in contabilità generale",
      submitReverse: "Storna la scrittura",
      postedSummary: "{{batchNumber}} · {{status}} · lordo {{gross}}",
      viewList: "Torna ai lotti paghe",
      journalHeading: "Righe della scrittura",
      glNotice:
        "Per registrare servono un periodo aperto alla data di pagamento, un abbinamento conti salvato e un lotto in quadratura al centesimo.",
    },
  },
};
