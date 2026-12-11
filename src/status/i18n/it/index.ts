import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Stato del sistema",
  },
  enums: {
    component: {
      platform: "Sito e API",
      database: "Database",
      aiChat: "Chat IA",
    },
    state: {
      operational: "Operativo",
      degraded: "Rallentato",
      down: "Interruzione",
      maintenance: "Manutenzione",
      noData: "Nessun dato",
    },
    impact: {
      minor: "Lieve",
      major: "Grave",
      maintenance: "Manutenzione",
    },
    incidentState: {
      scheduled: "Programmato",
      investigating: "In verifica",
      identified: "Causa trovata",
      monitoring: "Sotto osservazione",
      resolved: "Risolto",
    },
  },
  get: {
    title: "Stato del sistema",
    titleShort: "Stato",
    description:
      "Funziona tutto? Stato attuale di sito, database e chat IA, disponibilità degli ultimi 90 giorni e ogni incidente con i suoi aggiornamenti.",
    success: "Stato caricato",
  },
  page: {
    metaTitle: "Stato del sistema",
    metaDescription:
      "Stato attuale di sito, database e chat IA, disponibilità degli ultimi 90 giorni e ogni incidente con i suoi aggiornamenti.",
  },
  fields: {
    overall: "Complessivo",
    checkedAt: "Ultimo controllo",
    components: "Componenti",
    incidents: "Incidenti",
  },
  probe: {
    title: "Avvia il controllo di stato",
    titleShort: "Controllo di stato",
    description:
      "Controlla una volta sito, database e chat IA e salva il risultato per la pagina di stato. Gira da solo ogni 5 minuti.",
    dryRun: "Prova",
    dryRunHint: "Solo controllo, non salva nulla.",
    checks: "Controlli",
    aiTurns: "Risposte IA (30 min)",
    aiFailures: "Risposte IA fallite (30 min)",
    pruned: "Controlli vecchi eliminati",
    saved: "Salvato",
    submit: "Controlla ora",
    success: "Controllo terminato",
    taskDescription:
      "Ogni 5 minuti: controlla sito, database e chat IA per la pagina di stato.",
  },
  incidentCreate: {
    title: "Pubblica un incidente",
    titleShort: "Nuovo incidente",
    description:
      "Avvisa gli utenti di un'interruzione, un rallentamento o una manutenzione programmata. Compare subito nella pagina di stato, con il tuo messaggio come primo aggiornamento.",
    submit: "Pubblica incidente",
    success: "Incidente pubblicato",
  },
  incidentUpdate: {
    title: "Aggiorna un incidente",
    titleShort: "Aggiornamento",
    description:
      "Aggiunge un passo alla cronologia. «Risolto» lo chiude; qualsiasi altro stato lo riapre.",
    submit: "Pubblica aggiornamento",
    success: "Aggiornamento pubblicato",
  },
  incident: {
    id: "Incidente",
    title: "Titolo",
    titleHint: "Cosa notano gli utenti, in poche parole.",
    impact: "Impatto",
    impactHint:
      "Lieve: più lento o in parte non funzionante. Grave: non utilizzabile. Manutenzione: lavori programmati.",
    components: "Coinvolti",
    componentsHint: "Quali parti del servizio sono colpite.",
    componentsKeepHint: "Lascia vuoto per mantenere l'elenco attuale.",
    state: "Stato",
    stateHint: "A che punto è il lavoro.",
    message: "Messaggio",
    messageHint: "Cosa è successo e cosa possono fare gli utenti. Pubblico.",
    startsAt: "Inizio",
    startsAtHint:
      "Vuoto significa adesso. Una manutenzione futura viene salvata come programmata.",
  },
  widget: {
    loading: "Caricamento stato…",
    latency: "{{ms}} ms",
    yes: "Sì",
    no: "No",
    overall: {
      operational: "Tutti i sistemi funzionano",
      degraded: "Alcuni servizi sono lenti o in parte non disponibili",
      down: "Interruzione in corso",
      maintenance: "Manutenzione in corso",
    },
    checkedAt: "Ultimo controllo {{time}}",
    noProbeYet: "Nessun controllo automatico eseguito finora.",
    openIncidents: "Incidenti in corso",
    components: "Componenti",
    postIncident: "Pubblica incidente",
    addUpdate: "Aggiungi aggiornamento",
    uptime: "{{percent}}% di disponibilità",
    noUptime: "Ancora nessun dato di disponibilità",
    historyLabel: "Stato giornaliero negli ultimi {{days}} giorni",
    daysAgo: "{{days}} giorni fa",
    today: "Oggi",
    pastIncidents: "Incidenti passati (30 giorni)",
    noIncidents: "Nessun incidente negli ultimi 30 giorni.",
    since: "da {{from}}",
    lasted: "dal {{from}} al {{to}}",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per modificare la pagina di stato.",
    },
    forbidden: {
      title: "Non consentito",
      description:
        "Solo gli admin possono pubblicare incidenti o avviare il controllo.",
    },
    notFound: {
      title: "Incidente non trovato",
      description: "Questo incidente non esiste.",
    },
    server: {
      title: "Stato non disponibile",
      description: "Impossibile caricare o salvare lo stato. Riprova.",
    },
    unknown: {
      title: "Qualcosa è andato storto",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o scarta prima le modifiche.",
    },
    conflict: {
      title: "Modificato nel frattempo",
      description:
        "Qualcun altro ha modificato questo incidente. Ricarica e riprova.",
    },
  },
};
