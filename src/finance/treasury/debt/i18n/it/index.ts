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
    ANNUITY: "Stessa rata ogni mese",
    LINEAR_PRINCIPAL: "Quota capitale fissa, interessi calanti",
    INTEREST_ONLY: "Solo interessi, capitale alla fine",
  },
  dayCountBasis: {
    "30_360": "Ogni mese conta 30 giorni (30/360)",
    ACT_365: "Giorni effettivi, anno di 365 (ACT/365)",
    ACT_360: "Giorni effettivi, anno di 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Attivo",
    PAID_OFF: "Estinto",
    CANCELLED: "Annullato",
  },
  instalmentStatus: {
    CANCELLED: "Annullato",
    SCHEDULED: "In programma",
    POSTED: "Registrata",
    SKIPPED: "Saltata",
  },
  list: {
    title: "Prestiti e leasing",
    titleShort: "Prestiti e leasing",
    description:
      "Quanto deve ancora, quando scade la prossima rata e cosa è già registrato.",
    success: "Contratti caricati",
    empty: "Ancora nessun prestito o contratto di leasing.",
    createAction: "Nuovo prestito o leasing",
    postInstalmentAction: "Registra rata",
    openJournal: "Apri registrazione",
    allTypes: "Tutti i tipi",
    allStatuses: "Tutti gli stati",
    back: "Indietro",
    pickCompany: "Scelga un'azienda per vederne prestiti e leasing.",
    currencyTotalsTitle: "Ancora da pagare",
    currencyTotalsHint: "Ogni valuta a parte.",
    facilitiesCount: "{{active}} di {{total}} in corso",
    remainingPrincipal: "Capitale residuo",
    remainingInterest: "Interessi futuri",
    totalScheduledOutflow: "Tutti i pagamenti futuri",
    nextDueLabel: "Prossima scadenza: #{{number}} il {{date}} ({{amount}})",
    noUpcomingInstalment: "Non resta nulla da pagare",
    progress: "{{posted}} di {{total}} registrate",
    instalmentsTitle: "Rate",
    leaseDraftBadge:
      "Bozza di piano contabile: in attesa di revisione delle policy dal commercialista",
    leaseSectionTitle: "Passività da leasing e attività ROU (bozza)",
    leaseDraftNotice:
      "Riepilogo in bozza IFRS 16 / OIC della passività da leasing e del diritto d'uso (ROU). Verificare classificazione e tasso di sconto con il commercialista.",
  },
  create: {
    title: "Nuovo prestito o leasing",
    titleShort: "Nuovo prestito o leasing",
    description:
      "Inserisca le condizioni del contratto. Vede ogni rata prima di salvare.",
    success: "Salvato",
    previewSuccess: "Anteprima del piano calcolata",
    createdNotice: "{{facilityNumber}} con {{count}} rate.",
    previewNotice:
      "Anteprima generata per {{count}} rate. Nessun dato salvato.",
    submitAction: "Salva",
    previewAction: "Anteprima piano",
    detailsSection: "Dal suo contratto",
    accountsSection: "Conti contabili predefiniti (opzionale)",
    accountsHint:
      "Il commercialista può scegliere i conti più tardi, alla registrazione della prima rata.",
    previewSection: "Le sue rate",
    previewEmpty:
      "Inserisca importo, data di inizio e numero di mesi per vedere ogni rata.",
    previewSummary:
      "{{count}} rate: {{principal}} più {{interest}} di interessi, {{total}} in totale",
    selectAccount: "Seleziona conto",
    noAccountSelected: "Scegli più tardi",
    viewFacilities: "Tutti i prestiti e leasing",
    postFirstAction: "Registra la prima rata",
    readOnlyNotice:
      "Hai accesso in sola lettura alla tesoreria di questa azienda.",
    back: "Indietro",
    moreSection: "Maxirata, valuta e conti",
  },
  postInstalment: {
    title: "Registra una rata",
    titleShort: "Registra rata",
    description:
      "Registra capitale, interessi e pagamento bancario in un solo passaggio.",
    success: "Rata registrata",
    postedNotice:
      "La rata {{number}} di {{facilityNumber}} è la registrazione {{entryNumber}}.",
    paidOffNotice: "Era l'ultima. È tutto saldato.",
    submitAction: "Registra rata",
    detailsSection: "Quale rata e quando?",
    accountsSection: "Conti",
    accountsHint: "I conti salvati con il prestito sono già inseriti.",
    openJournal: "Apri scrittura contabile",
    viewFacilities: "Torna a prestiti e leasing",
    back: "Indietro",
    whichLoan: "Prestito o leasing",
    chooseLoan: "Scelga un contratto",
    whichInstalment: "Rata",
    chooseInstalment: "Scelga una rata",
    chooseAccount: "Scelga un conto",
  },
  fields: {
    companyId: "Azienda",
    facilityId: "ID contratto",
    facilityNumber: "Numero",
    facilityType: "Tipo",
    amortizationMethod: "Come lo rimborsa?",
    dayCountBasis: "Giorni di interesse",
    name: "Nome",
    lenderName: "Banca o società di leasing",
    currency: "Valuta",
    principalAmount: "Importo",
    annualInterestRatePercent: "Interesse annuo (%)",
    startDate: "Data inizio (AAAA-MM-GG)",
    termMonths: "Durata in mesi",
    residualValue: "Maxirata finale",
    liabilityAccountId: "Conto del prestito",
    interestExpenseAccountId: "Conto interessi",
    cashAccountId: "Pagato da",
    status: "Stato",
    dryRun: "Solo anteprima (dry-run)",
    instalmentId: "ID rata",
    instalmentNumber: "#",
    dueDate: "Data scadenza",
    postingDate: "Pagato il",
    exchangeRate: "Tasso di cambio",
    openingBalance: "Debito prima",
    principalPayment: "Capitale",
    interestPayment: "Interessi",
    totalPayment: "Lei paga",
    closingBalance: "Debito dopo",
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
