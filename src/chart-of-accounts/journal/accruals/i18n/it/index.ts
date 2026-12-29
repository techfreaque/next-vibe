import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    journal: "libro-giornale",
    accruals: "ratei-risconti",
    recurring: "ricorrenti",
  },
  cron: {
    name: "Esecuzione ratei, risconti e scritture ricorrenti",
    description:
      "Contabilizza le rate mensili scadute di ratei, risconti e scritture ricorrenti per i piani attivi abilitati.",
  },
  list: {
    title: "Costi e ricavi ripartiti per mese",
    titleShort: "Ripartiti per mese",
    description:
      "Per esempio un'assicurazione annuale che riguarda dodici mesi, o una registrazione che si ripete ogni mese.",
    success: "Piani caricati",
    empty: "Ancora nulla è ripartito per mese.",
    createAction: "Ripartisci un importo",
    runDueAction: "Registra il dovuto",
    activeSchedules: "In corso",
    postedInstallments: "Mesi registrati",
    pendingInstallments: "Mesi rimanenti",
    autoPostOn: "Registrato in automatico",
    autoPostOff: "Registri tu le quote",
    progress: "{{posted}} di {{total}} registrati",
    installmentsTitle: "Mese per mese",
  },
  get: {
    title: "Importo ripartito sui mesi",
    titleShort: "Importo ripartito",
    description:
      "Un importo, i suoi conti e ciò che è registrato mese per mese.",
  },
  create: {
    title: "Ripartire un importo per mese",
    titleShort: "Ripartisci un importo",
    description:
      "Ogni mese riceve la sua quota nei conti. Salvando non si registra ancora nulla.",
    success: "Salvato",
    createdNotice: "{{scheduleNumber}}, {{count}} mesi.",
    submitAction: "Salva",
    detailsSection: "Cosa vuole ripartire?",
    accountsSection: "Conti di ogni mese",
    previewSection: "Mese per mese",
    previewEmpty:
      "Indica l’importo, il numero di mesi e il mese iniziale per vedere la quota mensile.",
    previewTotal: "{{count}} mesi, {{total}} in totale",
    autoPostHint:
      'A registrazione automatica disattivata, contabilizzi le quote da "Registra il dovuto".',
    selectAccount: "Seleziona conto",
    viewSchedules: "Torna all'elenco",
    runDueAction: "Registra il dovuto",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    back: "Indietro",
  },
  run: {
    title: "Registrare i mesi dovuti",
    titleShort: "Registra il dovuto",
    description: "Controlla le scritture prima di contabilizzarle.",
    success: "Fatto",
    previewRun: "Mostra prima",
    applyRun: "Registra ora",
    openSchedules: "Torna all'elenco",
    empty: "Fino a questo mese non c'è nulla di dovuto.",
    back: "Indietro",
    previewTitle:
      "Le scritture sono ancora da contabilizzare. Controlla l’elenco, poi scegli «Registra ora».",
    summary: "Registrati: {{booked}}. Non riusciti: {{failed}}.",
  },
  kind: {
    PREPAID_EXPENSE: "Pagato in anticipo (es. assicurazione)",
    DEFERRED_REVENUE: "Incassato in anticipo (es. piano annuale)",
    ACCRUED_EXPENSE: "Costo, fattura da ricevere",
    ACCRUED_REVENUE: "Ricavo, fattura da emettere",
    ESTIMATED_ITEM: "Importo stimato",
    RECURRING: "Stessa registrazione ogni mese",
  },
  scheduleStatus: {
    ACTIVE: "Attivo",
    COMPLETED: "Completato",
    PAUSED: "In pausa",
    CANCELLED: "Annullato",
  },
  installmentStatus: {
    PENDING: "Da registrare",
    POSTED: "Registrato",
    SKIPPED: "Saltata",
    FAILED: "Fallita",
  },
  runOutcome: {
    POSTED: "Registrato",
    PREVIEW: "Anteprima",
    SKIPPED: "Saltata",
    FAILED: "Fallita",
  },
  fields: {
    companyId: "Azienda",
    scheduleId: "ID piano",
    scheduleNumber: "Numero",
    kind: "Tipo",
    name: "Nome",
    description: "Testo della registrazione",
    evidenceReference: "Numero di contratto o fattura",
    debitAccountId: "Conto dare",
    creditAccountId: "Conto avere",
    currency: "Valuta",
    totalAmount: "Importo totale",
    postedAmount: "Registrato finora",
    remainingAmount: "Ancora da registrare",
    createdAt: "Creato il",
    startMonth: "Primo mese",
    installmentCount: "Numero di mesi",
    autoPost: "Registra ogni mese in automatico",
    status: "Stato",
    asOfMonth: "Fino a (incluso)",
    dryRun: "Simulazione",
    installmentIndex: "#",
    periodMonth: "Mese",
    postingDate: "Data di registrazione",
    amount: "Importo",
    journalEntryNumber: "Registrazione giornale",
    lastError: "Ultimo errore",
    postedAt: "Contabilizzato il",
    total: "Totale",
    schedules: "Voci",
    installments: "Mesi",
    processedCount: "Elaborate",
    postedCount: "Contabilizzate",
    previewCount: "Anteprima",
    skippedCount: "Saltate",
    failedCount: "Fallite",
    completedScheduleCount: "Piani completati",
    items: "Elementi elaborati",
  },
  placeholders: {
    name: "Assicurazione ufficio 2027",
    description: "Quota assicurazione ufficio",
    evidenceReference: "POL-2027-88",
    startMonth: "2026-01",
    asOfMonth: "2026-03",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per consultare i piani di competenza.",
    },
    validation: {
      title: "Dati del piano non validi",
      description: "Verifica conti, importo, mese iniziale e numero di rate.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per eseguire questa azione per questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Il piano o l’azienda richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto di contabilizzazione",
      description: "Il periodo contabile per questa rata è chiuso o bloccato.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare i piani in questo momento.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l’elaborazione.",
    },
    network: {
      title: "Errore di rete",
      description: "Connessione interrotta durante l’elaborazione.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate in questo modulo.",
    },
    sameAccounts: "I conti dare e avere devono essere distinti.",
    invalidAccounts:
      "Entrambi i conti devono essere conti attivi e movimentabili di questa azienda.",
    invalidAmount:
      "L’importo totale deve essere positivo (max 2 decimali) e almeno 0,01 per rata.",
    invalidMonth: "Scegli il mese e l’anno.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data di registrazione di questa rata.",
    scheduleNotFound: "Piano non trovato per questa azienda.",
  },
};
