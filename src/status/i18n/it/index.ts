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
    metaTitle: "Stato delle IA: ChatGPT, Claude, Gemini o Grok non funzionano?",
    metaDescription:
      "Cosa dicono adesso OpenAI, Anthropic, Google e xAI delle loro IA, con aggiornamento ogni minuto. E lo stato di {{appName}} con la disponibilità degli ultimi 90 giorni.",
    aiMetaTitle: "{{name}} non funziona? Lo stato adesso",
    aiMetaDescription:
      "Cosa dice adesso {{maker}} di {{name}}, ogni problema degli ultimi {{days}} giorni, come capire se succede solo a te e un modello che intanto risponde.",
    aiHeading: "{{name}} è down?",
    keywords: "stato ia",
    aiKeywords: "{{name}} down, {{name}} non funziona, stato {{name}}",
    otherAis: "Cerchi un'altra IA?",
  },
  ai: {
    title: "La tua IA è down?",
    titleShort: "Stato delle IA",
    description:
      "Cosa dicono adesso i produttori di ChatGPT, Claude, Gemini, Grok, DeepSeek e Perplexity dei propri servizi, gli ultimi giorni e un modello che intanto risponde qui.",
    service: "IA",
    serviceHint: "Quale IA vuoi vedere. Lascia vuoto per vederle tutte.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Nessun problema segnalato",
      problem: "Problema segnalato",
      outage: "Interruzione segnalata",
      unknown: "Ora non leggibile",
      noData: "Nessun dato",
    },
    verdict: {
      ok: "{{maker}} dice di no.",
      problem: "Sì, in parte.",
      outage: "Sì.",
      unknown: "Non lo sappiamo.",
    },
    answer: {
      ok: "La pagina di stato ufficiale non mostra problemi con {{name}}.",
      problem: "{{maker}} segnala un problema con {{name}}.",
      outage: "{{maker}} segnala un'interruzione di {{name}}.",
      unknown:
        "In questo momento la pagina di stato di {{maker}} non si riesce a leggere, quindi mancano anche gli ultimi giorni.",
    },
    since: "Dal {{time}}",
    readAt: "Fonte: pagina di stato di {{maker}}, {{time}}",
    openSource: "Apri la pagina di stato ufficiale",
    lastProblem: "Ultimo problema segnalato: {{time}}",
    lag: "A te continua a non funzionare? Le pagine ufficiali a volte sono in ritardo.",
    steps: "Prova questi quattro passaggi",
    affected: "Interessa: {{parts}}",
    answeredHour: "I modelli di {{maker}} hanno risposto qui nell'ultima ora.",
    answeredDay:
      "I modelli di {{maker}} hanno risposto qui nelle ultime 24 ore.",
    answeredNote: "Non dice nulla sull'app di {{name}}.",
    alternative: {
      title: "Intanto continua a lavorare",
      titleIdle: "Ti serve una risposta adesso?",
      sameMaker:
        "Anche {{model}} su {{app}} è un modello di {{maker}}. Ha risposto dopo l'inizio del problema.",
      other: "{{model}} su {{app}} legge testo e immagini e scrive codice.",
      answeredHour: "Il modello ha risposto nell'ultima ora.",
      free: "Lo provi gratis, senza account.",
      button: "Chiedi a {{model}}",
    },
    daysTitle: "Gli ultimi {{days}} giorni",
    daysSummary: "Giorni con un problema segnalato: {{count}} su {{days}}",
    pickDay: "Scegli un giorno per vedere cosa è stato segnalato.",
    incidentsTitle: "Cosa ha segnalato {{maker}}",
    noIncidents: "Niente negli ultimi {{days}} giorni.",
    ongoing: "Ancora aperto",
    took: "Chiuso {{duration}} dopo la segnalazione",
    solved: "Risolto",
    tips: {
      title: "Succede solo a te?",
      privateWindow:
        "Apri {{name}} in una finestra privata. Se lì funziona, esci e accedi di nuovo oppure cancella i cookie del sito.",
      network:
        "Passa dal Wi-Fi ai dati mobili e spegni la VPN. Se così va, il problema è la tua rete.",
      device:
        "Prova l'app al posto del sito, o il contrario. Spesso il guasto riguarda solo uno dei due.",
      newChat:
        "Inizia una nuova chat. Una chat molto lunga può bloccarsi mentre una nuova funziona.",
    },
    source: {
      title: "Da dove arrivano questi dati",
      body: "Il nostro server legge il feed di stato pubblico di {{maker}} al massimo una volta al minuto. Qui sopra c'è quello che dice {{maker}}, non quello che supponiamo noi.",
      gemini:
        "Google segnala i problemi di Gemini sulla dashboard di Workspace. Un guasto dell'app Gemini personale può non comparire lì.",
    },
    listTitle: "Altre IA sono down?",
    listIntro:
      "Cosa dice ogni produttore del proprio servizio. Le barre mostrano gli ultimi {{days}} giorni.",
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
