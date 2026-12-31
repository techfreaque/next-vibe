import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Risultato del test per variante",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Tutti gli esperimenti",
      modelStarterV1: "Prompt iniziali modello (v1)",
      pricingGuestSignupV1: "Scheda ospite prezzi (v1)",
      lowCreditPackNudgeV1: "Promemoria pacchetto saldo basso (v1)",
      guestCreditWallV1: "Aiuto al limite crediti ospite (v1)",
    },
    gateStatus: {
      underpowered: "Campione insufficiente",
      instrumentationAlert: "Avviso misurazione",
      winner: "Vincitore",
      retire: "Interrompi",
      keepRunning: "Continua",
    },
  },
  get: {
    title: "Esperimenti di crescita",
    titleShort: "Esperimenti",
    description:
      "Lettura giornaliera e cumulata degli esperimenti attivi: esposizioni umane, clic CTA, esiti maturi, verifica SRM e intervalli al 95%.",
    fields: {
      experiment: {
        label: "Esperimento",
        description: "Visualizza tutti gli esperimenti o selezionane uno.",
      },
      startedAt: {
        label: "Inizio del report (UTC)",
        description: "Inserisci data e ora in UTC nel formato ISO 8601.",
      },
    },
    response: {
      startedAt: "Avvio (UTC)",
      queriedAt: "Interrogato (UTC)",
      experiments: "Riepilogo esperimenti",
      daily: "Dettaglio giornaliero UTC",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi come amministratore per vedere i dati.",
      },
      validation: {
        title: "Parametri non validi",
        description:
          "Inserisci una data e un’ora valide in formato ISO 8601, ad esempio 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Errore report",
        description: "Impossibile calcolare il report degli esperimenti.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Errore imprevisto durante il caricamento.",
      },
      network: {
        title: "Errore di rete",
        description: "Server non raggiungibile.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Richiesti privilegi di amministratore.",
      },
      notFound: {
        title: "Nessun dato",
        description: "Nessun dato trovato per questa richiesta.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Applica o annulla i filtri.",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono cambiati. Aggiorna il report.",
      },
    },
    success: {
      title: "Esperimenti caricati",
      description: "Metriche degli esperimenti calcolate.",
    },
  },
  widget: {
    loading: "Caricamento metriche esperimenti...",
    dailyTitle: "Dettaglio giornaliero (UTC)",
    colExperiment: "Esperimento",
    colArm: "Variante",
    colDay: "Giorno UTC",
    colCrossovers: "Incroci",
    colModelUse24h: "Uso modello 24h",
    colChat24h: "Prima chat 24h",
    colPackRefunds: "Rimborsi pacchetti",
    metric: "Indicatore",
    sampleSize: "Campione valido",
    gate: "Esito della valutazione",
    liftLabel: "Trattamento meno controllo",
    intervalLabel: "Intervallo di confidenza al 95%",
    noInterval: "Dati insufficienti",
    unavailable: "Non disponibile",
    armDetails: "Dettagli dei gruppi",
    srmLabel: "Ripartizione del traffico umano (valore p)",
    dailySignups: "Registrazioni osservate entro 7 giorni",
    dailyPackBuyers: "Acquirenti di pacchetti osservati",
    colRaw: "Tutte le esposizioni",
    colHuman: "Esposizioni a persone",
    colClicks: "Clic sul pulsante",
    colMature24h: "Monitoraggio completo di 24 ore",
    colMature7d: "Monitoraggio completo di 7 giorni",
    colSignups7d: "Registrazioni (7 giorni completi / osservate)",
    colPackBuyers: "Acquirenti di pacchetti (7 giorni completi / osservati)",
    colPaidObs: "Utenti paganti osservati",
    colPackNetUsd: "Ricavi netti da pacchetti (USD)",
    empty: "Nessuna esposizione giornaliera in questo periodo.",
    intervalRange: "Da {{low}} a {{high}}",
    percentagePoints: "{{value}} pp",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Controllo",
      treatment: "Trattamento",
    },
    lifecycle: {
      active: "Attivo",
      ended: "Concluso",
      pending_approval: "In attesa di approvazione",
    },
    primaryMetric: {
      usedModel24h: "Utilizzo del modello entro 24 ore",
      signedUp7d: "Registrazione entro 7 giorni",
      netPackRevenue7dUsd:
        "Ricavi netti da pacchetti per partecipante in 7 giorni (USD)",
    },
  },
};
