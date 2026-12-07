import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "finanza",
    treasury: "tesoreria",
    debt: "finanziamenti",
    leases: "leasing",
  },
  facilityType: {
    BANK_LOAN: "Mutuo bancario",
    SHAREHOLDER_LOAN: "Finanziamento soci",
    FINANCE_LEASE: "Leasing finanziario",
    OPERATING_LEASE: "Leasing operativo",
  },
  amortizationMethod: {
    ANNUITY: "Rata costante (francese)",
    LINEAR_PRINCIPAL: "Quota capitale costante (italiano)",
    INTEREST_ONLY: "Solo interessi / bullet",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Attivo",
    PAID_OFF: "Estinto",
    CANCELLED: "Annullato",
  },
  instalmentStatus: {
    SCHEDULED: "Pianificata",
    POSTED: "Contabilizzata",
    SKIPPED: "Saltata",
  },
  list: {
    title: "Finanziamenti e passività da leasing",
    titleShort: "Debiti e leasing",
    description:
      "Monitora mutui bancari, finanziamenti soci e piani di leasing finanziario e operativo con saldi residui e registrazioni in contabilità generale.",
    success: "Contratti caricati",
    empty:
      "Non sono ancora stati registrati finanziamenti o leasing per questa azienda.",
    createAction: "Nuovo prestito o leasing",
    postInstalmentAction: "Contabilizza rata",
    openJournal: "Apri registrazione",
    allTypes: "Tutti i tipi",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    pickCompany:
      "Seleziona un'azienda per consultare i piani di ammortamento di prestiti e leasing.",
    currencyTotalsTitle: "Saldi residui per valuta",
    currencyTotalsHint:
      "I saldi sono raggruppati rigorosamente per valuta e non vengono mai sommati tra valute diverse.",
    facilitiesCount: "{{active}} attivi / {{total}} totali",
    remainingPrincipal: "Capitale residuo",
    remainingInterest: "Interessi residui",
    totalScheduledOutflow: "Uscita pianificata",
    nextDueLabel: "Prossima scadenza: #{{number}} il {{date}} ({{amount}})",
    noUpcomingInstalment: "Nessuna rata pianificata rimanente",
    progress: "{{posted}} / {{total}} contabilizzate",
    instalmentsTitle: "Piano di ammortamento",
    leaseDraftBadge:
      "Bozza di piano contabile — in attesa di revisione delle policy dal commercialista",
    leaseSectionTitle: "Passività da leasing e attività ROU (bozza)",
    leaseDraftNotice:
      "Riepilogo in bozza IFRS 16 / OIC della passività da leasing e del diritto d'uso (ROU). Verificare classificazione e tasso di sconto con il commercialista.",
  },
  create: {
    title: "Crea piano di finanziamento o leasing",
    titleShort: "Nuovo prestito / leasing",
    description:
      "Configura un mutuo o leasing con piano di ammortamento esatto al centesimo (rata costante, capitale costante o solo interessi).",
    success: "Contratto creato",
    previewSuccess: "Anteprima del piano calcolata",
    createdNotice: "Contratto {{facilityNumber}} creato con {{count}} rate.",
    previewNotice:
      "Anteprima generata per {{count}} rate. Nessun dato salvato.",
    submitAction: "Crea contratto",
    previewAction: "Anteprima piano",
    detailsSection: "Termini del contratto",
    accountsSection: "Conti contabili predefiniti (opzionale)",
    accountsHint:
      "I conti possono essere collegati ora o indicati al momento della contabilizzazione di una rata.",
    previewSection: "Anteprima esatta al centesimo",
    previewEmpty:
      "Inserisci un capitale positivo, una data di inizio valida (AAAA-MM-GG) e una durata (1–360 mesi).",
    previewSummary:
      "{{count}} rate · Capitale {{principal}} · Interessi {{interest}} · Totale {{total}}",
    selectAccount: "Seleziona conto",
    noAccountSelected: "Non assegnato",
    viewFacilities: "Tutti i prestiti e leasing",
    postFirstAction: "Contabilizza rata #1",
    readOnlyNotice:
      "Hai accesso in sola lettura alla tesoreria di questa azienda.",
    back: "Indietro",
  },
  postInstalment: {
    title: "Contabilizza rata in contabilità generale",
    titleShort: "Contabilizza rata",
    description:
      "Registra atomicamente una rata pianificata nel libro giornale (Dare Debito + Dare Interessi passivi / Avere Banca o Debito).",
    success: "Rata contabilizzata in contabilità generale",
    postedNotice:
      "Rata #{{number}} di {{facilityNumber}} registrata con scrittura {{entryNumber}}.",
    paidOffNotice:
      "Tutte le rate sono state contabilizzate — lo stato del contratto è ora Estinto.",
    submitAction: "Contabilizza nel libro giornale",
    detailsSection: "Rata e data di registrazione",
    accountsSection: "Conti contabili alternativi (opzionale)",
    accountsHint:
      "Lascia vuoto per usare i conti del contratto. Indica il tasso di cambio se la valuta differisce da quella funzionale.",
    openJournal: "Apri scrittura contabile",
    viewFacilities: "Torna a prestiti e leasing",
    back: "Indietro",
  },
  fields: {
    companyId: "Azienda",
    facilityId: "ID contratto",
    facilityNumber: "Numero contratto",
    facilityType: "Tipo contratto",
    amortizationMethod: "Metodo di ammortamento",
    dayCountBasis: "Base calcolo giorni",
    name: "Nome contratto",
    lenderName: "Finanziatore / locatore",
    currency: "Valuta",
    principalAmount: "Importo capitale",
    annualInterestRatePercent: "Tasso di interesse annuo (%)",
    startDate: "Data inizio (AAAA-MM-GG)",
    termMonths: "Durata (mesi)",
    residualValue: "Valore residuo / maxirata",
    liabilityAccountId: "Conto debito principale",
    interestExpenseAccountId: "Conto interessi passivi",
    cashAccountId: "Conto banca / debito corrente",
    status: "Stato",
    dryRun: "Solo anteprima (dry-run)",
    instalmentId: "ID rata",
    instalmentNumber: "#",
    dueDate: "Data scadenza",
    postingDate: "Data registrazione",
    exchangeRate: "Tasso di cambio (verso valuta funzionale)",
    openingBalance: "Saldo iniziale",
    principalPayment: "Capitale",
    interestPayment: "Interessi",
    totalPayment: "Rata totale",
    closingBalance: "Saldo finale",
    journalEntryId: "ID scrittura",
    journalEntryNumber: "Scrittura contabile",
    postedAt: "Contabilizzata il",
    total: "Totale",
    facilities: "Contratti",
    instalments: "Rate",
    currencyTotals: "Totali per valuta",
    totalPrincipal: "Capitale totale",
    totalInterest: "Interessi totali",
    totalPayments: "Pagamenti totali",
    remainingInstalments: "Rate rimanenti",
    presentValue: "Valore attuale passività leasing",
    initialRouAsset: "Attività ROU iniziale",
    monthlyRouAmortization: "Ammortamento mensile ROU",
    finalMonthRouAmortization: "Ammortamento ROU ultimo mese",
    totalLeasePayments: "Canoni totali",
    totalInterestUnwinding: "Interessi complessivi",
    impliedMonthlyPayment: "Rata mensile implicita",
  },
  placeholders: {
    name: "es. Finanziamento capitale circolante 2026",
    lenderName: "es. Intesa Sanpaolo / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description:
        "Accedi per visualizzare i piani di finanziamento e leasing.",
    },
    validation: {
      title: "Dati non validi",
      description:
        "Controlla capitale, valore residuo, tasso, date, durata e conti contabili.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non disponi dei permessi per eseguire questa azione per questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Il contratto o la rata richiesta non è stato trovato.",
    },
    conflict: {
      title: "Conflitto di contabilizzazione",
      description:
        "Questa rata è già stata contabilizzata, annullata o ricade in un periodo chiuso.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile elaborare i piani di debito in questo momento.",
    },
    unknown: {
      title: "Errore imprevisto",
      description:
        "Si è verificato un errore imprevisto durante l'elaborazione dei piani di debito.",
    },
    network: {
      title: "Errore di rete",
      description:
        "Connessione interrotta durante l'elaborazione dei piani di debito.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Sono presenti modifiche non salvate nel modulo.",
    },
    invalidSchedule:
      "Il capitale deve essere positivo (max 2 decimali), il valore residuo non superiore al capitale, la data in formato AAAA-MM-GG e la durata tra 1 e 360 mesi.",
    invalidAccounts:
      "Tutti i conti contabili configurati devono essere attivi, movimentabili, distinti e appartenenti a questa azienda.",
    missingAccounts:
      "Sono richiesti i conti di debito, interessi passivi (se interessi > 0) e banca/debito.",
    missingInstalmentTarget:
      "Indica un ID rata o un numero di rata da contabilizzare.",
    facilityNotFound: "Contratto non trovato per questa azienda.",
    facilityCancelled:
      "Impossibile contabilizzare rate per un contratto annullato.",
    instalmentNotFound: "Rata non trovata per questo contratto.",
    alreadyPosted: "Questa rata è già stata contabilizzata nel libro giornale.",
    instalmentNotScheduled:
      "Possono essere contabilizzate solo le rate pianificate.",
    invalidPostingDate:
      "Inserisci una data di registrazione valida in formato AAAA-MM-GG.",
    periodClosed:
      "Nessun periodo contabile aperto copre la data di registrazione selezionata.",
    exchangeRateRequired:
      "È richiesto un tasso di cambio quando la valuta del contratto differisce da quella funzionale.",
    invalidJournalEntry:
      "Le righe della scrittura generata non bilanciano in partita doppia.",
  },
};
