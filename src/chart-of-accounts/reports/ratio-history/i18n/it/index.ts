import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "Anni",
      quarter: "Trimestri",
      month: "Mesi",
    },
    direction: {
      improving: "In miglioramento",
      worsening: "In peggioramento",
      stable: "Stabile",
      unknown: "Storico insufficiente",
    },
  },
  tags: {
    ratios: "indici di bilancio",
    reports: "report",
  },
  ratios: {
    currentRatio: "Indice di liquidità corrente",
    quickRatio: "Indice di liquidità immediata (acid test)",
    cashRatio: "Indice di cassa",
    grossMargin: "Margine lordo",
    operatingMargin: "Margine operativo",
    netMargin: "Margine netto",
    roa: "Redditività dell'attivo (ROA)",
    roe: "Redditività del capitale proprio (ROE)",
    debtRatio: "Indice di indebitamento",
    equityRatio: "Indice di patrimonializzazione",
    debtToEquity: "Debiti su patrimonio netto",
    interestCoverage: "Copertura degli interessi",
    assetTurnover: "Rotazione dell'attivo",
    dso: "Giorni medi di incasso (DSO)",
    dpo: "Giorni medi di pagamento fornitori (DPO)",
    dio: "Giorni medi di giacenza (DIO)",
  },
  amounts: {
    revenue: "Ricavi",
    netProfit: "Utile netto",
    totalAssets: "Totale attivo",
    totalEquity: "Patrimonio netto",
    cash: "Cassa e banca",
  },
  history: {
    title: "Andamento degli indici",
    titleShort: "Andamento indici",
    description:
      "I tuoi principali indici di bilancio per anno, trimestre o mese, affiancati: variazione sul periodo precedente, media e tendenza. I periodi salvati mostrano cosa risultava allora.",
    success: "Andamento degli indici caricato",
    show: "Confronta",
    saveSnapshot: "Salva i periodi chiusi",
    toDate: "(ad oggi)",
    savedValue: "salvato: {{value}}",
    empty: "Nessuna registrazione in questi periodi",
    emptyMessage: "Scegli più periodi o un tipo di periodo più lungo.",
    formulaTitle: "Formule versione {{version}}",
    disclaimer:
      "Gli indici arrivano direttamente dalla contabilità registrata, con le stesse formule dell'analisi finanziaria. Sono dati gestionali, non un bilancio certificato.",
    errors: {
      mixedCurrencies:
        "La contabilità mescola valute senza importi nella valuta dell'azienda, quindi gli indici non sono confrontabili.",
    },
  },
  snapshot: {
    title: "Salva gli indici",
    titleShort: "Salva",
    description:
      "Congela gli indici di ogni periodo chiuso insieme alla versione delle formule usata. Le registrazioni fatte dopo su quei periodi compaiono come differenza.",
    success: "Indici salvati",
    submit: "Salva",
    result: "Salvati: {{saved}}. Già salvati prima: {{kept}}.",
    errors: {
      nothingComplete:
        "Non c'è ancora nessun periodo chiuso con registrazioni da salvare.",
    },
  },
  fields: {
    companyId: "Azienda",
    periodKind: "Confronta per",
    periods: "Periodi",
    periodsHint:
      "Quanti periodi mostrare, compreso quello in corso (da 2 a 12).",
    currency: "Valuta",
    formulaVersion: "Versione delle formule",
    columns: "Periodi",
    ratios: "Indici",
    amounts: "Valori di base",
    ratio: "Indice",
    amount: "Valore",
    change: "Variazione sul periodo precedente",
    average: "Media",
    trend: "Tendenza",
    overwrite: "Sostituisci i valori salvati",
    overwriteHint: "Salva i valori attuali al posto di quelli salvati prima.",
    saved: "Salvati",
    kept: "Mantenuti",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Per salvare gli indici servono i permessi di contabile, amministratore o titolare in questa azienda.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa azienda non esiste.",
    },
    server: {
      title: "Qualcosa è andato storto",
      description: "Non è stato possibile calcolare gli indici. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "È successo qualcosa di imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non ancora salvate.",
    },
    conflict: {
      title: "Non possibile ora",
      description: "I dati sono cambiati. Ricarica e riprova.",
    },
  },
};
