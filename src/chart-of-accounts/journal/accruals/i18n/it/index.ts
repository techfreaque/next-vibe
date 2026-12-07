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
    title: "Ratei, risconti e piani ricorrenti",
    titleShort: "Piani di competenza",
    description:
      "Monitora risconti attivi e passivi, ratei e piani di scritture contabili mensili ricorrenti.",
    success: "Piani caricati",
    empty:
      "Non sono ancora stati creati piani di ratei, risconti o scritture ricorrenti per questa azienda.",
    createAction: "Nuovo piano",
    runDueAction: "Contabilizza scadute",
    allKinds: "Tutti i tipi",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    pickCompany: "Seleziona un’azienda per consultare i piani.",
    activeSchedules: "Piani attivi",
    postedInstallments: "Rate contabilizzate",
    pendingInstallments: "Rate in sospeso",
    autoPostOn: "Auto-contabilizzazione attiva",
    autoPostOff: "Solo esecuzione manuale",
    progress: "{{posted}} / {{total}} contabilizzate",
    installmentsTitle: "Rate mensili",
    openJournal: "Apri registrazione",
  },
  create: {
    title: "Crea piano di ratei, risconti o ricorrente",
    titleShort: "Nuovo piano",
    description:
      "Definisci un piano mensile esatto al centesimo per ratei, risconti, voci stimate o scritture ricorrenti.",
    success: "Piano creato",
    createdNotice:
      "Creato piano {{scheduleNumber}} con {{count}} rate mensili.",
    submitAction: "Crea piano",
    detailsSection: "Dettagli piano",
    accountsSection: "Conti dare e avere",
    previewSection: "Anteprima rate mensili",
    previewEmpty:
      "Inserisci un importo totale positivo, mese iniziale (AAAA-MM) e numero di rate (1–120) per vedere l’anteprima.",
    previewTotal: "Somma di {{count}} rate: {{total}}",
    autoPostHint:
      "Opt-in: disattivato per impostazione predefinita. Se abilitato, il cron giornaliero contabilizza automaticamente le rate scadute.",
    selectAccount: "Seleziona conto",
    viewSchedules: "Tutti i piani",
    runDueAction: "Contabilizza scadute",
    readOnlyNotice:
      "Hai accesso in sola lettura alla contabilità di questa azienda.",
    back: "Indietro",
  },
  run: {
    title: "Esegui rate scadute di competenza",
    titleShort: "Esegui piani",
    description:
      "Visualizza in anteprima o contabilizza le rate mensili scadute dei piani attivi.",
    success: "Esecuzione completata",
    previewRun: "Anteprima rate scadute",
    applyRun: "Contabilizza rate scadute",
    openSchedules: "Visualizza piani",
    empty:
      "Nessuna rata in sospeso scaduta per il mese di riferimento selezionato.",
    back: "Indietro",
  },
  kind: {
    PREPAID_EXPENSE: "Risconto attivo",
    DEFERRED_REVENUE: "Risconto passivo",
    ACCRUED_EXPENSE: "Rateo passivo",
    ACCRUED_REVENUE: "Rateo attivo",
    ESTIMATED_ITEM: "Voce stimata",
    RECURRING: "Scrittura ricorrente",
  },
  scheduleStatus: {
    ACTIVE: "Attivo",
    COMPLETED: "Completato",
    PAUSED: "In pausa",
    CANCELLED: "Annullato",
  },
  installmentStatus: {
    PENDING: "In sospeso",
    POSTED: "Contabilizzata",
    SKIPPED: "Saltata",
    FAILED: "Fallita",
  },
  runOutcome: {
    POSTED: "Contabilizzata",
    PREVIEW: "Anteprima",
    SKIPPED: "Saltata",
    FAILED: "Fallita",
  },
  fields: {
    companyId: "Azienda",
    scheduleId: "ID piano",
    scheduleNumber: "Numero piano",
    kind: "Tipo piano",
    name: "Nome piano",
    description: "Descrizione",
    evidenceReference: "Riferimento giustificativo",
    debitAccountId: "Conto dare",
    creditAccountId: "Conto avere",
    currency: "Valuta",
    totalAmount: "Importo totale",
    startMonth: "Mese iniziale (AAAA-MM)",
    installmentCount: "Rate (mesi)",
    autoPost: "Contabilizza automaticamente via cron giornaliero",
    status: "Stato",
    asOfMonth: "Mese di riferimento (AAAA-MM)",
    dryRun: "Simulazione",
    installmentIndex: "#",
    periodMonth: "Mese",
    postingDate: "Data registrazione",
    amount: "Importo",
    journalEntryNumber: "Registrazione giornale",
    lastError: "Ultimo errore",
    postedAt: "Contabilizzato il",
    total: "Totale",
    schedules: "Piani",
    installments: "Rate",
    processedCount: "Elaborate",
    postedCount: "Contabilizzate",
    previewCount: "Anteprima",
    skippedCount: "Saltate",
    failedCount: "Fallite",
    completedScheduleCount: "Piani completati",
    items: "Elementi elaborati",
  },
  placeholders: {
    name: "es. Risconto assicurazione annuale",
    description: "Quota mensile assicurazione pagata anticipatamente",
    evidenceReference: "es. POL-2026-88 / Contratto n. 4",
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
    invalidMonth: "Inserisci un mese valido nel formato AAAA-MM.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data di registrazione di questa rata.",
    scheduleNotFound: "Piano non trovato per questa azienda.",
  },
};
