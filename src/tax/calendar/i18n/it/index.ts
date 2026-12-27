import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Calendario degli Obblighi Fiscali",
  titleShort: "Calendario Fiscale",
  description:
    "Scadenze fiscali legali basate sul profilo paese, verifica delle dichiarazioni registrate e link diretti alle bozze.",
  companyId: {
    label: "Azienda",
    description: "Azienda per cui generare il calendario fiscale",
    placeholder: "Seleziona azienda",
  },
  asOfDate: {
    label: "Data di riferimento",
    description: "Data di riferimento per il calcolo delle scadenze (UTC)",
    placeholder: "AAAA-MM-GG",
  },
  horizonDays: {
    label: "Orizzonte (giorni)",
    description: "Numero di giorni futuri per gli obblighi fiscali (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Fisco",
    calendar: "Calendario Fiscale",
    compliance: "Conformità",
  },
  response: {
    company: "Azienda",
    country: "Profilo paese",
    genericProfile: "Profilo fiscale generico (scadenze stimate)",
    taxRegime: "Regime fiscale",
    asOfDate: "Data di riferimento",
    horizonDays: "Orizzonte (giorni)",
    windowFrom: "Inizio finestra",
    windowTo: "Fine finestra",
    disclaimer: "Avviso legale",
    total: "Totale obblighi",
    overdueCount: "Scaduti",
    dueSoonCount: "In scadenza",
    upcomingCount: "Prossimi",
    preparedCount: "Preparati",
    filedCount: "Inviati",
    id: "ID obbligo",
    kind: "Obbligo",
    periodLabel: "Periodo",
    periodFrom: "Inizio periodo",
    periodTo: "Fine periodo",
    statutoryDate: "Data legale",
    dueDate: "Scadenza",
    shiftedFromWeekend: "Slittamento weekend",
    daysUntilDue: "Giorni alla scadenza",
    status: "Stato",
    filingId: "ID dichiarazione",
    submittedAt: "Inviato il",
    receiptReference: "Riferimento ricevuta",
    toolAlias: "Strumento",
    formCode: "Modello",
    ruleNote: "Regola legale",
  },
  disclaimer:
    "Calendario di pianificazione basato sulle regole legali standard. Confermare proroghe, opzioni trimestrali e festività con il proprio commercialista.",
  kinds: {
    VAT_RETURN: "Dichiarazione IVA",
    VAT_CONTROL_STATEMENT: "Elenco di controllo IVA",
    EC_SALES_LIST: "Elenco riepilogativo UE",
    ANNUAL_INCOME_TAX: "Dichiarazione annuale dei redditi",
    FINANCIAL_STATEMENTS: "Bilancio d'esercizio",
    QUARTERLY_TAX_ADVANCE: "Acconto fiscale trimestrale",
  },
  statuses: {
    OVERDUE: "Scaduto",
    DUE_SOON: "In scadenza",
    PREPARED: "Preparato",
    UPCOMING: "Prossimo",
    FILED: "Inviato",
  },
  widget: {
    back: "Indietro",
    selectCompany:
      "Seleziona un'azienda per visualizzare il calendario fiscale.",
    selectCompanyHint:
      "Le scadenze si adattano al profilo paese e al regime fiscale attivo.",
    windowRange: "Finestra: {{from}} – {{to}}",
    disclaimerTitle: "Avviso di pianificazione",
    filterAll: "Tutti ({{count}})",
    filterAction: "Azione richiesta ({{count}})",
    filterFiled: "Inviati ({{count}})",
    colObligation: "Obbligo",
    colPeriod: "Periodo",
    colDueDate: "Scadenza",
    colStatus: "Stato",
    colAction: "Azione",
    weekendShifted:
      "Scadenza rinviata dal {{statutory}} perché cade nel fine settimana.",
    daysOverdue: "Scaduto da {{days}}",
    dueToday: "Scade oggi",
    filedOn: "Inviato {{date}}",
    emptyFiltered: "Nessun obbligo fiscale corrisponde al filtro selezionato.",
    openDraft: "Apri bozza",
    openFilings: "Vedi dichiarazioni",
    downloadCsv: "Scarica CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "Copiato",
    copyFailed: "Copia non riuscita",
    horizonPreset: "{{days}} giorni",
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Accedi per consultare il calendario fiscale.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per visualizzare il calendario fiscale di questa azienda.",
    },
    validation: {
      title: "Parametri non validi",
      description:
        "Indica azienda, data e orizzonte validi tra 30 e 400 giorni.",
    },
    notFound: {
      title: "Azienda non trovata",
      description: "L'azienda richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Impossibile completare la richiesta del calendario fiscale.",
    },
    server: {
      title: "Errore del server",
      description:
        "Impossibile calcolare il calendario degli obblighi fiscali.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto durante il calcolo.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Sono presenti modifiche non salvate nel modulo.",
    },
  },
  success: {
    title: "Calendario fiscale caricato",
    description: "Obblighi fiscali calcolati correttamente.",
  },
};
