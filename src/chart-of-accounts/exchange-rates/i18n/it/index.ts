import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Contabilità",
  tags: {
    ledger: "libro-mastro",
    fx: "fx",
    rates: "tassi-di-cambio",
  },
  fields: {
    companyId: "Azienda",
    baseCurrency: "1 unità di",
    quoteCurrency: "Vale in",
    rate: "Tasso di cambio",
    rateDate: "Data",
    source: "Fonte",
    asOfDate: "Valutare al",
    dryRun: "Solo anteprima",
    postReversalNextDay: "Stornarla automaticamente il giorno dopo",
    currency: "Valuta",
    limit: "Righe massime",
  },
  list: {
    title: "Tassi di cambio",
    titleShort: "Tassi di cambio",
    description:
      "Tassi per convertire gli importi in valuta estera nella valuta funzionale dell’azienda. La Banca centrale europea li pubblica ogni giorno lavorativo.",
    syncEcbAction: "Scarica i cambi di oggi",
    setManualAction: "Inserisci un cambio",
    revalueAction: "Valuta gli importi aperti a fine periodo",
    empty: "Nessun tasso di cambio",
    countLabel: "Tassi salvati",
    latestDate: "Ultima data tasso",
    sourceEcb: "Banca centrale",
    sourceManual: "Inserito a mano",
    success: "Tassi di cambio caricati",
  },
  set: {
    title: "Inserisci un tasso di cambio",
    description:
      "Il tasso che inserisci ha la precedenza su quello della Banca centrale europea per questa azienda in quella data.",
    action: "Salva tasso",
    success: "Tasso di cambio salvato",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Scarica i cambi di oggi",
    description:
      "Carica gli ultimi cambi dell'euro della Banca centrale europea.",
    action: "Scarica i cambi",
    success: "Cambi caricati",
    upsertedCount: "Tassi aggiornati",
  },
  revaluation: {
    title: "Valuta gli importi aperti in altre valute",
    description:
      "A fine periodo le fatture aperte e i saldi bancari in altre valute sono valutati al cambio del giorno. L'utile o la perdita viene registrato.",
    action: "Esegui rivalutazione FX",
    previewAction: "Anteprima rivalutazione",
    postAction: "Registra la differenza",
    success: "Rivalutazione FX completata",
    noAdjustments: "Non c'è nulla di aperto in altre valute.",
    functionalCurrency: "Valuta funzionale dell’azienda",
    totalUnrealized: "Utile o perdita su cambi",
    journalEntryId: "Registrazione rivalutazione",
    reversalEntryId: "Storno giorno successivo",
    missingRates: "Nessun cambio per",
    account: "Conto",
    foreignBalance: "Saldo originale",
    carryingFunctional: "Valore nei libri",
    closingRate: "Cambio del giorno",
    revaluedFunctional: "Nuovo valore",
    unrealizedDelta: "Differenza",
    previewBanner: "Non ancora registrato",
    postedBanner: "La differenza è registrata",
    parametersSection: "Giorno",
    openJournal: "Apri registrazione",
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i codici valuta, la data e il tasso di cambio.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i tassi di cambio.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Servono permessi contabili per questa operazione.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda o dati sui tassi di cambio non trovati.",
    },
    conflict: {
      title: "Conflitto",
      description: "Periodo contabile aperto o conti FX mancanti.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il feed tassi BCE.",
    },
    server: {
      title: "Errore server",
      description: "Errore imprevisto durante l'elaborazione FX.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate.",
    },
  },
};
