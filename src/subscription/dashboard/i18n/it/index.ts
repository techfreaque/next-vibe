import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "Tutti gli abbonamenti",
  },
  get: {
    title: "Panoramica dell’abbonamento",
    titleShort: "Dashboard",
    description: "Abbonamenti attivi, in scadenza e di prova",
    period: "Periodo",
    errors: {
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per vedere il tuo abbonamento",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di vedere questo",
      },
      server: {
        title: "Errore del server",
        description: "Non è possibile caricare i dati di abbonamento",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "È successo qualcosa di inaspettato",
      },
      conflict: { title: "Conflitto", description: "Conflittuale dei dati" },
      network: {
        title: "Errore di connessione",
        description: "Controlla la tua connessione internet",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun abbonamento trovato",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Caricato",
      description: "Dati di abbonamento caricati",
    },
    response: {
      activeCount: "Abbonamenti attivi ora",
      cancelingCount: "Abbonamenti in scadenza",
      trialCount: "Abbonamenti in prova",
      totalCount: "Totale",
    },
  },
  widget: {
    renewalDiagnostics: "Rinnovi e guasti di pagamento",
    mySubscription: "Il mio abbonamento",
    manage: "Gestisci",
  },
  figures: {
    title: "Cifre degli abbonamenti",
    description:
      "Abbonamenti attivi, in disdetta e in prova, come cifre per le dashboard.",
    only: "Solo questi dati",
    byStatus: "Abbonamenti per stato",
    byInterval: "Abbonamenti in corso per periodo di fatturazione",
    interval: "Periodo di fatturazione",
    status: "Stato",
    count: "Abbonamenti",
    canceledWithReason: "Disdette con un motivo",
    cancelReasons: "Perché i piani sono stati disdetti",
    cancelAnswers: "Risposte di chi ha disdetto",
    reason: "Motivo",
    plans: "Piani",
    followUps: "Altre risposte",
    words: "Con parole loro",
    canceledAt: "Disdetto il",
    plan: "Piano",
    cancellations: "Disdette",
    cancelCostly: "Modelli ritenuti troppo cari",
    paidPerAnswer: "Pagato per risposta",
    model: "Modello",
  },
};
