import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestione campagne",
  tag: "Campagne email",
  task: {
    description:
      "Invia campagne email automatiche ai lead in base alla loro fase e tempistica",
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Autenticazione richiesta",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Non hai i permessi per accedere",
    },
    validation: {
      title: "Errore di validazione",
      description: "Parametri della richiesta non validi",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un conflitto di dati",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
  },
  post: {
    title: "Campagne email",
    titleShort: "Invia campagne",
    description: "Elabora le campagne email per i lead",
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per accedere",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      notFound: { title: "Non trovato", description: "Risorsa non trovata" },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto di dati",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    fields: {
      batchSize: {
        label: "Dimensione lotto",
        description: "Numero di lead da elaborare per lotto",
      },
      maxEmailsPerRun: {
        label: "Max email per esecuzione",
        description: "Numero massimo di email da inviare per esecuzione",
      },
      dryRun: {
        label: "Simulazione",
        description: "Esegui senza inviare email",
      },
    },
    response: {
      emailsScheduled: "Email pianificate",
      emailsSent: "Email inviate",
      emailsFailed: "Email non inviate",
      leadsProcessed: "Lead elaborati",
    },
    success: {
      title: "Fatto",
      description: "Operazione completata con successo",
    },
  },
  get: {
    title: "Ottieni configurazione campagne email",
    titleShort: "Config. campagne email",
    description:
      "Recupera la configurazione del processo in background per le campagne email",
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Autenticazione richiesta",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai i permessi per accedere",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri della richiesta non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      notFound: { title: "Non trovato", description: "Risorsa non trovata" },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto di dati",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    response: {
      enabled: "Attivo",
      dryRun: "Modalità simulazione",
      batchSize: "Dimensione lotto",
      maxEmailsPerRun: "Max email per esecuzione",
      schedule: "Pianificazione",
      priority: "Priorità",
      timeout: "Timeout",
      retries: "Tentativi",
      retryDelay: "Ritardo tra tentativi",
    },
    success: {
      title: "Configurazione recuperata",
      description:
        "Configurazione delle campagne email recuperata con successo",
    },
  },
  put: {
    title: "Configurazione campagne email",
    description:
      "Aggiorna la configurazione del processo in background per le campagne email",
    enabled: {
      label: "Attivo",
      description:
        "Attiva o disattiva il processo in background per le campagne email",
    },
    dryRun: {
      label: "Modalità simulazione",
      description: "Elabora le email senza inviarle davvero",
    },
    batchSize: {
      label: "Dimensione lotto",
      description: "Numero di lead da elaborare per lotto (1–100)",
    },
    maxEmailsPerRun: {
      label: "Max email per esecuzione",
      description:
        "Numero massimo di email da inviare per esecuzione in background (1–1000)",
    },
    schedule: {
      label: "Pianificazione",
      description:
        "Espressione cron che definisce quando eseguire le campagne email",
    },
    priority: {
      label: "Priorità",
      description: "Livello di priorità per l'esecuzione del processo",
    },
    timeout: {
      label: "Timeout (ms)",
      description: "Tempo massimo di esecuzione in millisecondi",
    },
    retries: {
      label: "Tentativi",
      description: "Numero di nuovi tentativi in caso di errore",
    },
    retryDelay: {
      label: "Ritardo tra tentativi (ms)",
      description: "Attesa tra i tentativi in millisecondi",
    },
    success: {
      title: "Configurazione salvata",
      description: "Configurazione delle campagne email salvata con successo",
    },
  },
  priority: {
    critical: "Critica",
    high: "Alta",
    medium: "Media",
    low: "Bassa",
    background: "Background",
  },
  widget: {
    title: "Configurazione campagne email",
    titleSaved: "Configurazione salvata",
    saving: "Salvataggio...",
    save: "Salva impostazioni",
    guidanceTitle: "Configura il processo in background delle campagne email",
    guidanceDescription:
      "Attiva o disattiva l'attività cron delle campagne email e imposta pianificazione, dimensione dei lotti e parametri di esecuzione.",
    runButton: "Esegui ora",
    running: "In esecuzione...",
    done: "Fatto",
    sections: {
      general: "Generale",
      generalDescription:
        "Controlli principali per attivare le campagne email e la modalità simulazione.",
      schedule: "Pianificazione",
      scheduleDescription:
        "Imposta la pianificazione cron per l'invio delle email.",
      processing: "Elaborazione",
      processingDescription:
        "Imposta quanti lead ed email elaborare per ogni esecuzione.",
      advanced: "Avanzate",
      advancedDescription:
        "Impostazioni di esecuzione come priorità, timeout e gestione dei tentativi.",
    },
  },
};
