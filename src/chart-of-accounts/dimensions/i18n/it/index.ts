import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
    dimensions: "Centri di costo",
    costCentres: "Centri di costo",
    reports: "Report",
  },
  dimensionType: {
    COST_CENTRE: "Centro di costo",
    PROJECT: "Progetto",
    DEPARTMENT: "Dipartimento",
  },
  assignedBy: {
    MANUAL: "Manuale",
    RULE: "Regola automatica",
  },
  manageActions: {
    CREATE_DIMENSION: "Aggiungi un centro di costo",
    UPDATE_DIMENSION: "Modifica un centro di costo",
    DEACTIVATE_DIMENSION: "Non usare più un centro di costo",
    CREATE_RULE: "Aggiungi una regola",
    UPDATE_RULE: "Modifica una regola",
    DELETE_RULE: "Elimina regola",
  },
  allocateModes: {
    ALLOCATE: "Una registrazione",
    AUTO_ASSIGN: "Tutte le registrazioni che seguono le mie regole",
  },
  manage: {
    title: "Centri di costo e reparti",
    titleShort: "Centri di costo",
    description:
      "Veda quanto rende e quanto costa ogni reparto, negozio o progetto. Le regole assegnano le nuove registrazioni.",
    saveTitle: "Centro di costo",
    saveTitleShort: "Salva",
    saveDescription:
      "Un centro di costo raccoglie ricavi e costi di una parte della sua attività.",
    success: "Dimensioni caricate",
    saveSuccess: "Salvato",
    ruleDescription:
      "Le registrazioni corrispondenti vanno a questo centro di costo. Indichi un conto, una parola o entrambi.",
  },
  allocate: {
    title: "Assegna registrazioni ai centri di costo",
    titleShort: "Assegna ai centri di costo",
    description:
      "Scelga una registrazione e la ripartisca, o lasci che le regole assegnino un intero periodo.",
    success: "Assegnato",
  },
  report: {
    title: "Utile per centro di costo",
    titleShort: "Utile per centro di costo",
    description:
      "Quanto ha reso, speso e lasciato ogni centro di costo, verificato con il conto economico.",
    success: "Conto economico per dimensione calcolato",
  },
  fields: {
    companyId: "Azienda",
    dimensionType: "Tipo",
    includeInactive: "Includi inattive",
    action: "Azione",
    dimensionId: "Centro di costo",
    ruleId: "Regola",
    code: "Codice breve",
    name: "Nome",
    description: "Descrizione",
    isActive: "In uso",
    accountId: "Registrato sul conto",
    keywordPattern: "Parola nel testo o nel nome del fornitore",
    priority: "Ordine (prima il numero più basso)",
    mode: "Cosa assegnare",
    journalEntryLineId: "Quale riga",
    journalEntryId: "Registrazione",
    includeDrafts: "Anche le registrazioni in bozza",
    allocations: "Va a",
    amount: "Importo",
    percentage: "Percentuale (%)",
    from: "Data inizio",
    to: "Data fine",
    currency: "Valuta",
    canWrite: "Può modificare",
    dimensions: "Centri di costo",
    rules: "Regole",
    allocatedCount: "Righe ripartite",
    skippedCount: "Righe saltate",
    totalRevenue: "Ricavi totali",
    totalExpenses: "Costi totali",
    netProfit: "Utile netto",
    reconciles: "Riconciliato con CE",
    unallocated: "Non ripartito",
  },
  placeholders: {
    companyId: "Seleziona un'azienda",
    code: "es. CC-100",
    name: "es. Ingegneria",
    description: "Descrizione facoltativa",
    keywordPattern: "es. Cloud Hosting",
    currency: "EUR",
    from: "AAAA-MM-GG",
    to: "AAAA-MM-GG",
  },
  widget: {
    back: "Indietro",
    selectCompany: "Scelga un'azienda per vedere i suoi centri di costo.",
    noDimensions: "Nessun centro di costo",
    noRules: "Nessuna regola. Senza regole assegna lei ogni registrazione.",
    noMovements: "Nessun movimento di conto economico registrato nel periodo.",
    active: "In uso",
    inactive: "Non più in uso",
    allTypes: "Tutti i tipi",
    openReport: "Utile per centro di costo",
    openAllocate: "Assegna registrazioni",
    openManage: "Centri di costo",
    openProfitLoss: "Conto economico",
    newDimension: "Nuovo centro di costo",
    newRule: "Nuova regola",
    createDimensionBtn: "Crea dimensione",
    deactivateBtn: "Non usare più",
    createRuleBtn: "Aggiungi regola",
    deleteRuleBtn: "Elimina",
    runAutoAssignBtn: "Assegna con le mie regole",
    saveAllocationBtn: "Assegna",
    splitHint:
      "Inserisca una percentuale o un importo in ogni riga. Insieme devono coprire l'intera riga.",
    addSplitRow: "Dividi con un altro centro di costo",
    removeRow: "Rimuovi",
    dimensionsSection: "Centri di costo",
    rulesSection: "Regole di assegnazione",
    colCode: "Codice breve",
    colName: "Nome",
    colType: "Tipo",
    colStatus: "Stato",
    colAllocations: "Registrazioni",
    colActions: "Azioni",
    colAccount: "Conto",
    colKeyword: "Contiene la parola",
    colPriority: "Ordine",
    colRevenue: "Ricavi",
    colExpenses: "Costi",
    colNetResult: "Quanto resta",
    colShare: "Quota",
    anyAccount: "Qualsiasi conto",
    anyKeyword: "Qualsiasi descrizione",
    unallocatedBucket: "Non assegnato",
    companyTotal: "Tutta l'azienda",
    reconciled: "Coincide con il conto economico",
    discrepancy: "Diverso dal conto economico",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Fai clic su un conto per consultare il libro mastro.",
    downloadCsv: "Esporta CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "Copiato",
    copyFailed: "Copia non riuscita",
    allocatedSummary: "{{count}} assegnate, {{skipped}} invariate.",
    dimensionCount: "Centri di costo in uso",
    ruleCount: "Regole",
    readOnlyHint: "Solo chi ha il ruolo di contabile può modificarlo.",
    noDimensionsHint:
      "Ne aggiunga uno per ogni parte dell'attività da seguire a sé, per esempio Negozio, Officina o Online.",
    editBtn: "Modifica",
    reactivateBtn: "Usa di nuovo",
  },
  validation: {
    duplicateCode: "Esiste già una dimensione con questo tipo e codice.",
    dimensionNotFound: "Dimensione non trovata per questa azienda.",
    dimensionInactive: "Impossibile ripartire su una dimensione inattiva.",
    ruleNotFound: "Regola automatica non trovata per questa azienda.",
    ruleMatcherRequired:
      "Indica un conto contabile o una parola chiave non vuota per la regola.",
    invalidAccount:
      "Il conto deve essere un conto attivo e movimentabile di questa azienda.",
    lineNotFound: "Riga contabile non trovata.",
    foreignResource: "La risorsa appartiene a un'altra azienda.",
    allocationsEmpty: "È richiesta almeno una ripartizione dimensionale.",
    duplicateDimension:
      "Ogni dimensione può comparire una sola volta per riga.",
    invalidAmount:
      "Gli importi ripartiti devono essere positivi con massimo 4 decimali.",
    invalidPercentage:
      "Le percentuali devono essere tra 0 e 100 con massimo 4 decimali.",
    mixedInputMode:
      "Inserisci importi su tutte le righe, percentuali su tutte, oppure entrambi.",
    amountMismatch:
      "La somma degli importi ripartiti deve uguagliare esattamente l'importo della riga.",
    percentageMismatch: "Le percentuali devono sommare esattamente a 100%.",
    amountPercentageInconsistent:
      "Gli importi ripartiti devono essere coerenti con le relative percentuali.",
    invalidDateRange:
      "La data di fine deve essere uguale o successiva alla data di inizio.",
    mixedCurrency:
      "Valute miste senza conversione in valuta funzionale non possono essere combinate.",
    missingRequiredFields: "Campi obbligatori mancanti per l'azione scelta.",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Devi accedere per utilizzare le dimensioni contabili.",
    },
    validation: {
      title: "Richiesta non valida",
      description: "Verifica i campi inviati e riprova.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dei permessi per visualizzare o modificare le dimensioni di questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description:
        "La dimensione, regola o riga richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Questa operazione è in conflitto con codici, stati o valute esistenti.",
    },
    server: {
      title: "Errore del server",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione delle dimensioni.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile contattare il server. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche alle dimensioni non salvate.",
    },
  },
};
