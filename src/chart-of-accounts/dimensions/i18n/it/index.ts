import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
    dimensions: "Dimensioni",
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
    CREATE_DIMENSION: "Crea dimensione",
    UPDATE_DIMENSION: "Aggiorna dimensione",
    DEACTIVATE_DIMENSION: "Disattiva dimensione",
    CREATE_RULE: "Crea regola",
    UPDATE_RULE: "Aggiorna regola",
    DELETE_RULE: "Elimina regola",
  },
  allocateModes: {
    ALLOCATE: "Ripartisci riga",
    AUTO_ASSIGN: "Assegnazione automatica",
  },
  manage: {
    title: "Dimensioni contabili e centri di costo",
    titleShort: "Dimensioni",
    description:
      "Gestisci centri di costo, progetti, dipartimenti e regole di assegnazione automatica delle scritture.",
    saveTitle: "Salva dimensione o regola",
    saveTitleShort: "Salva dimensione",
    saveDescription:
      "Crea, aggiorna o disattiva dimensioni contabili e regole di assegnazione automatica.",
    success: "Dimensioni caricate",
    saveSuccess: "Modifica salvata",
  },
  allocate: {
    title: "Ripartisci righe contabili sulle dimensioni",
    titleShort: "Ripartisci dimensioni",
    description:
      "Suddividi le righe contabili tra centri di costo, progetti o dipartimenti con quadratura esatta, oppure esegui le regole automatiche.",
    success: "Ripartizioni salvate",
  },
  report: {
    title: "Conto economico per centro di costo",
    titleShort: "CE per dimensione",
    description:
      "Ricavi, costi e risultato netto per centro di costo, progetto o dipartimento riconciliati con il conto economico aziendale.",
    success: "Conto economico per dimensione calcolato",
  },
  fields: {
    companyId: "Azienda",
    dimensionType: "Tipo dimensione",
    includeInactive: "Includi inattive",
    action: "Azione",
    dimensionId: "Dimensione",
    ruleId: "Regola",
    code: "Codice",
    name: "Nome",
    description: "Descrizione",
    isActive: "Attiva",
    accountId: "Conto contabile",
    keywordPattern: "Parola chiave fornitore / descrizione",
    priority: "Priorità",
    mode: "Modalità",
    journalEntryLineId: "Riga contabile",
    journalEntryId: "Registrazione contabile",
    includeDrafts: "Includi bozze",
    allocations: "Ripartizioni",
    amount: "Importo",
    percentage: "Percentuale (%)",
    from: "Data inizio",
    to: "Data fine",
    currency: "Valuta",
    canWrite: "Può modificare",
    dimensions: "Dimensioni",
    rules: "Regole automatiche",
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
    selectCompany: "Seleziona un'azienda per visualizzare le dimensioni.",
    noDimensions: "Nessuna dimensione contabile definita.",
    noRules: "Nessuna regola di assegnazione automatica configurata.",
    noMovements: "Nessun movimento di conto economico registrato nel periodo.",
    active: "Attiva",
    inactive: "Inattiva",
    allTypes: "Tutti i tipi",
    openReport: "CE per dimensione",
    openAllocate: "Ripartisci righe",
    openManage: "Gestisci dimensioni",
    openProfitLoss: "Conto economico",
    newDimension: "Nuova dimensione",
    newRule: "Nuova regola automatica",
    createDimensionBtn: "Crea dimensione",
    deactivateBtn: "Disattiva",
    createRuleBtn: "Aggiungi regola",
    deleteRuleBtn: "Elimina",
    runAutoAssignBtn: "Esegui assegnazione auto",
    saveAllocationBtn: "Salva ripartizione",
    splitHint:
      "Usa importi o percentuali per tutte le quote. Il totale deve coprire l’intera riga.",
    addSplitRow: "Aggiungi quota",
    removeRow: "Rimuovi",
    dimensionsSection: "Dimensioni ({{count}})",
    rulesSection: "Regole automatiche ({{count}})",
    colCode: "Codice",
    colName: "Nome",
    colType: "Tipo",
    colStatus: "Stato",
    colAllocations: "Ripartizioni",
    colActions: "Azioni",
    colAccount: "Conto",
    colKeyword: "Parola chiave",
    colPriority: "Priorità",
    colRevenue: "Ricavi",
    colExpenses: "Costi",
    colNetResult: "Risultato netto",
    colShare: "Quota",
    anyAccount: "Qualsiasi conto",
    anyKeyword: "Qualsiasi descrizione",
    unallocatedBucket: "Non ripartito",
    companyTotal: "Totale CE aziendale",
    reconciled: "Riconciliato con CE",
    discrepancy: "Differenza non riconciliata",
    periodRange: "{{from}} – {{to}}",
    drillHint: "Fai clic su un conto per consultare il libro mastro.",
    downloadCsv: "Esporta CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "Copiato",
    copyFailed: "Copia non riuscita",
    allocatedSummary: "{{count}} riga/he ripartite ({{skipped}} saltate).",
    dimensionCount: "Dimensioni attive",
    ruleCount: "Regole attive",
    readOnlyHint:
      "È richiesto il ruolo di contabile per modificare dimensioni o ripartizioni.",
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
