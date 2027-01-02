// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/it";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Seleziona l'endpoint...",
    searchEndpoints: "Ricerca di punti...",
    value: "{{value}}",
    selectEndpointHint:
      "Selezionare un endpoint per configurare i suoi parametri.",
    resolvingEndpoint: "Risoluzione dell'endpoint...",
    preCallsDescription:
      "Le chiamate degli strumenti eseguite prima del prompt. Risultati iniettati come contesto.",
    addPreCall: "Aggiungi Pre-Call",
    preCalls: "Pre-calls",
    instructions: "Istruzioni",
    instructionsTooltip: "Istruzioni di sistema override",
    preCallsTooltip: "Esecuzioni degli strumenti pre-call",
    more: "Altro",
    moreTooltip: "Opzioni avanzate",
    ownPlan: "Il mio abbonamento",
    ownPlanTooltip: "Esegui sul tuo abbonamento Claude, ChatGPT o Gemini",
    emptyState: {
      title: "Scegli un'abilità o un favorito per iniziare",
      description:
        "Utilizzare il selettore qui sotto per scegliere un'abilità o caricare un favorito salvato. Il modello si risolve automaticamente.",
    },
    noResponse: "Nessuna risposta",
    steps: "Passaggi: {{steps}}",
    notSaved: "Non salvato: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "abilità ",
      promptHint:
        "entrare: presentare · esc: uscita · scheda: campo di commutazione",
      promptPlaceholder: "Inserisci il tuo prompt...",
      skillLabel: "abilità: {{skill}}",
    },
  },
  answered: "Risposta data",
  noFinalAnswer: "Nessuna risposta finale",
  stoppedByProvider: "Interrotta dal fornitore",
  idle: "Inattivo",
  running: "In corso",
  completed: "Completato",
  interrupted: "Interrotto",
  failed: "Non riuscito",
  start: "Avvio",
  message: "Messaggio",
  tool: "Attività dello strumento",
  category: "Agent",
  tags: {
    tasks: "Compiti",
  },
  agent: {
    name: {
      label: "Nome agente",
      description:
        "Nome persistente facoltativo (da 1 a 40 lettere, cifre, trattini o trattini bassi). Riusare il nome riprende la conversazione.",
    },
    title: "Titolo",
    status: "Stato",
    cwd: "Cartella di lavoro",
    threadId: "ID conversazione",
    model: "Modello",
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla il nome, il compito e le opzioni.",
      },
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi per lavorare con i tuoi agenti.",
      },
      internal: {
        title: "Esecuzione non riuscita",
        description: "L’agente non è partito o si è interrotto all’improvviso.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Questi agenti appartengono a qualcun altro.",
      },
      notFound: {
        title: "Non trovato",
        description:
          "Agente, file del compito o cartella di lavoro non trovati.",
      },
      network: {
        title: "Errore di rete",
        description:
          "Il modello o il suo fornitore non è raggiungibile al momento.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description:
          "Si è verificato un errore imprevisto durante l'esecuzione.",
      },
      unsaved: {
        title: "Modifiche non salvate",
        description: "Rilevato conflitto con modifiche non salvate.",
      },
      conflict: {
        title: "Conflitto",
        description:
          "L’agente è ancora in esecuzione o non ha confermato l’ultima richiesta.",
      },
      confined:
        "Questa esecuzione lavora in {{folder}}. L’agente che avvia riceve la stessa cartella e lo stesso accesso, o meno. Indica solo percorsi al suo interno, senza una sandbox più ampia né un terminale.",
      busy: "{{name}} è ancora in esecuzione. Scrivigli con agent-say, fermalo o usa un altro nome.",
      missing:
        "Su questa istanza non c’è nessun agente di nome {{name}}. Un nome vale solo sull’istanza che ha avviato l’agente.",
      missingSimilar:
        "Su questa istanza non c’è nessun agente di nome {{name}}. Nomi simili qui: {{names}}.",
      outOfPublicReach:
        "{{name}} non è un agente avviato da questa chat. Altre persone possono leggere le sue risposte, quindi raggiunge solo i propri agenti.",
      outOfReach:
        "{{name}} non è un agente avviato da questa esecuzione. Un'esecuzione che lavora in {{folder}} raggiunge solo i propri agenti, e solo quelli con la stessa cartella e lo stesso accesso, o meno.",
      stopPending:
        "{{name}} non ha ancora confermato lo stop. Fermalo di nuovo.",
      message:
        "Scrivi un messaggio o indica un file, non entrambi. Un messaggio ha al massimo 16.384 caratteri.",
    },
  },
  say: {
    title: "Scrivi a un agente in esecuzione",
    titleShort: "Scrivi all’agente",
    description:
      "Scrivi a uno dei tuoi agenti, con il suo nome o l’ID della conversazione. Se è in esecuzione, legge il messaggio dopo lo strumento che sta usando e ne tiene subito conto. Altrimenti il messaggio viene salvato e lo leggerà quando lo riavvii con ai-run.",
    notRunning:
      "{{name}} non è in esecuzione. Il tuo messaggio è salvato nella sua chat. Avvialo con ai-run perché lo legga e risponda.",
    success: {
      title: "Messaggio consegnato",
      description: "L'agente in esecuzione ha ricevuto il messaggio.",
    },
    fields: {
      message: {
        label: "Messaggio",
        description: "Indicazione da inviare al turno in corso.",
      },
      messageFile: {
        label: "File del messaggio",
        description:
          "Percorso del file con il messaggio, relativo alla cartella corrente.",
      },
      queued: {
        label: "In attesa del prossimo passo o avvio dell'agente",
      },
      hint: {
        label: "Nota",
      },
      delivered: {
        label: "Consegnato",
      },
    },
  },
  stop: {
    title: "Ferma un agente",
    titleShort: "Ferma agente",
    description:
      "Ferma il turno di un agente e tutti i comandi che sta eseguendo. Usa lo stesso nome per riprendere.",
    success: {
      title: "Agente fermato",
      description: "Il turno e i suoi comandi sono terminati.",
    },
    fields: {
      interrupted: {
        label: "Fermato",
      },
      noInterrupt: {
        label: "Nessun turno attivo",
      },
    },
  },
  list: {
    title: "Agenti IA",
    titleShort: "Agenti IA",
    description:
      "Elenca gli agenti attivi e salvati. Usa --name=<name> --lines=0 per recuperare l’ultima risposta finale senza il registro.",
    success: {
      title: "Agenti caricati",
      description: "Agenti in esecuzione e salvati caricati.",
    },
    fields: {
      agents: {
        label: "Agenti",
      },
      noAgents: {
        label: "Ancora nessun agente con un nome.",
      },
      lines: {
        label: "Righe del registro",
        description:
          "Imposta 0 e indica il nome dell’agente per ottenere l’ultima risposta finale senza il registro.",
      },
      tail: {
        label: "Registro recente",
      },
      emptyTail: {
        label: "Il registro è vuoto.",
      },
      lastMessage: {
        label: "Ultima risposta",
      },
      lastError: {
        label: "Ultimo errore",
      },
      startedAt: {
        label: "Avvio",
      },
      finishedAt: {
        label: "Fine",
      },
    },
  },
  follow: {
    title: "Segui gli agenti",
    description:
      "Il terminale trasmette gli eventi come righe JSON. Riprendi la lettura da un cursore su qualsiasi interfaccia.",
    since: "Dopo il cursore",
    sinceDescription:
      "Per riprendere, usa l’ultimo cursore restituito. Inserisci 0 per leggere dall’inizio.",
    before: "Prima del cursore",
    beforeDescription:
      "Legge gli eventi precedenti a questo cursore. Usa «end» per i più recenti.",
    earlierCursor: "Cursore degli eventi precedenti",
    showEarlier: "Mostra precedenti",
    noEvents: "Ancora nessun evento.",
    poll: "Leggi una pagina",
    pollDescription:
      "Restituisce una pagina e il cursore successivo, poi termina.",
    events: "Eventi",
    cursor: "Cursore",
    nextCursor: "Cursore successivo",
    more: "Altri eventi disponibili",
    at: "Ora",
    type: "Evento",
    text: "Messaggio o attività dello strumento",
    readFailed: "Non è stato possibile leggere le chat degli agenti.",
  },
  models: { names: modelTranslations.names },
};
