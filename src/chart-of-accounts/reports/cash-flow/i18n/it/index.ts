import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rendiconto Finanziario",
  titleShort: "Flussi di Cassa",
  description:
    "Rendiconto finanziario con metodo indiretto che riconcilia le disponibilità liquide iniziali e finali dai movimenti registrati in contabilità generale.",
  companyId: {
    label: "Azienda",
    description: "Azienda per cui calcolare il rendiconto finanziario",
    placeholder: "Seleziona un'azienda",
  },
  from: {
    label: "Data inizio",
    description: "Primo giorno del periodo di riferimento",
    placeholder: "AAAA-MM-GG",
  },
  to: {
    label: "Data fine",
    description: "Ultimo giorno del periodo di riferimento",
    placeholder: "AAAA-MM-GG",
  },
  currency: {
    label: "Valuta",
    placeholder: "Automatica",
  },
  response: {
    company: "Azienda",
    currency: "Valuta",
    from: "Data inizio",
    to: "Data fine",
    accountId: "ID conto",
    code: "Codice",
    name: "Conto",
    subtype: "Sottotipo",
    amount: "Effetto cassa",
    openingBalance: "Saldo iniziale",
    closingBalance: "Saldo finale",
    openingCash: "Disponibilità liquide iniziali",
    closingCash: "Disponibilità liquide finali",
    netChangeInCash: "Variazione netta di cassa",
    netIncome: "Utile / (perdita) d'esercizio",
    totalRevenue: "Ricavi totali",
    totalExpenses: "Costi totali",
    operatingNonCash: "Rettifiche non monetarie",
    totalNonCashAdjustments: "Totale rettifiche non monetarie",
    operatingWorkingCapital: "Variazioni del capitale circolante",
    totalWorkingCapitalChanges: "Totale variazioni capitale circolante",
    operatingCashFlow: "Flusso finanziario dell'attività operativa",
    investing: "Attività di investimento",
    investingCashFlow: "Flusso finanziario dell'attività di investimento",
    financing: "Attività di finanziamento",
    financingCashFlow: "Flusso finanziario dell'attività di finanziamento",
    unclassified: "Movimenti patrimoniali non classificati",
    unclassifiedCashFlow: "Totale movimenti non classificati",
    cashSummary: "Dettaglio disponibilità liquide",
    computedClosingCash: "Cassa finale calcolata",
    difference: "Differenza di riconciliazione",
    reconciles: "Riconciliato",
  },
  widget: {
    selectCompany:
      "Seleziona un'azienda per visualizzare il rendiconto finanziario.",
    back: "Indietro",
    switchReport: "Cambia report",
    navProfitLoss: "Conto Economico",
    navBalanceSheet: "Stato Patrimoniale",
    navTrialBalance: "Bilancio di Verifica",
    navPostingReview: "Verifica Registrazioni",
    periodRange: "{{from}} al {{to}}",
    reconciled: "Riconciliato",
    reconciledDetail:
      "Le disponibilità liquide iniziali più i flussi operativi, di investimento e di finanziamento corrispondono esattamente alle disponibilità finali.",
    discrepancy: "Discrepanza: {{amount}}",
    discrepancyDetail:
      "La cassa finale calcolata differisce dal libro mastro di {{amount}}. Controlla le registrazioni in Verifica Registrazioni.",
    operatingSection: "Attività operativa (metodo indiretto)",
    nonCashSubheading: "Rettifiche non monetarie (ammortamenti)",
    workingCapitalSubheading: "Variazioni del capitale circolante",
    investingSection: "Attività di investimento",
    financingSection: "Attività di finanziamento",
    unclassifiedSection: "Movimenti patrimoniali non classificati",
    unclassifiedHint:
      "{{count}} conto/i patrimoniali usano un sottotipo generico e sono mostrati qui per garantire una riconciliazione completa.",
    cashSummarySection: "Riconciliazione disponibilità liquide",
    noMovements: "Nessun movimento in questa sezione nel periodo selezionato.",
    noCashAccounts: "Nessun saldo di cassa o banca nel periodo selezionato.",
    colAccount: "Conto",
    colSubtype: "Sottotipo",
    colOpening: "Iniziale",
    colClosing: "Finale",
    colCashEffect: "Effetto cassa",
    colPeriodChange: "Variazione",
    drillHint:
      "Clicca su qualsiasi riga di conto per aprire il relativo mastrino del periodo.",
    managementNoticeTitle: "Report contabile gestionale",
    managementNoticeBody:
      "Rendiconto finanziario con metodo indiretto calcolato dalle registrazioni contabilizzate per controllo gestionale. Non costituisce un bilancio legale certificato.",
    downloadCsv: "Scarica CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "CSV copiato",
    copyFailed: "Impossibile copiare il CSV. Riprova.",
    sectionCol: "Sezione",
    summarySection: "Riconciliazione cassa",
  },
  tags: {
    ledger: "Libro Mastro",
    reports: "Report",
    cashFlow: "Flussi di Cassa",
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description:
        "Autenticazione richiesta per visualizzare il rendiconto finanziario.",
    },
    validation: {
      title: "Parametri non validi",
      description:
        "Verifica l'azienda selezionata, l'intervallo di date e il filtro valuta.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per visualizzare i report di questa azienda.",
    },
    server: {
      title: "Impossibile calcolare il rendiconto finanziario",
      description:
        "Si è verificato un errore imprevisto durante il calcolo del rendiconto finanziario.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto.",
    },
    conflict: {
      title: "Valute miste nel libro mastro",
      description:
        "Le registrazioni includono più valute senza traduzione completa nella valuta funzionale. Seleziona un filtro valuta specifico.",
    },
    network: {
      title: "Errore di rete",
      description:
        "Impossibile contattare il server. Controlla la connessione.",
    },
    notFound: {
      title: "Azienda non trovata",
      description: "L'azienda richiesta non è stata trovata.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Sono presenti modifiche non salvate.",
    },
  },
  success: {
    title: "Rendiconto finanziario pronto",
    description:
      "Rendiconto finanziario calcolato dai movimenti registrati in contabilità generale.",
  },
};
