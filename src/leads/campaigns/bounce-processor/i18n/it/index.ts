import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestione campagne",
  tag: "Gestione rimbalzi",
  task: {
    description:
      "Scansiona la casella IMAP per rilevare le notifiche di mancata consegna e aggiornare lo stato del lead a BOUNCED",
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
    title: "Gestione rimbalzi",
    titleShort: "Elabora rimbalzi",
    description: "Elabora le notifiche di email respinte da IMAP",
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
        description: "Errore durante l'elaborazione dei rimbalzi",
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
      dryRun: {
        label: "Simulazione",
        description: "Esegui senza applicare modifiche",
      },
      batchSize: {
        label: "Dimensione lotto",
        description:
          "Numero massimo di email respinte da elaborare per esecuzione",
      },
    },
    response: {
      bouncesFound: "Rimbalzi rilevati",
      leadsUpdated: "Lead aggiornati",
      campaignsCancelled: "Campagne annullate",
    },
    backButton: {
      label: "Indietro",
    },
    submitButton: {
      label: "Salva impostazioni",
      loadingText: "Salvataggio...",
    },
    success: {
      title: "Elaborazione rimbalzi completata",
      description: "Notifiche di rimbalzo elaborate correttamente",
    },
  },
  get: {
    title: "Ottieni configurazione gestione rimbalzi",
    titleShort: "Config. rimbalzi",
    description:
      "Recupera la configurazione del processo in background per i rimbalzi",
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
      schedule: "Pianificazione",
      priority: "Priorità",
      timeout: "Timeout",
      retries: "Tentativi",
      retryDelay: "Ritardo tra tentativi",
    },
    backButton: {
      label: "Indietro",
    },
    success: {
      title: "Configurazione recuperata",
      description:
        "Configurazione della gestione rimbalzi recuperata con successo",
    },
  },
  put: {
    title: "Configurazione gestione rimbalzi",
    description:
      "Aggiorna la configurazione del processo in background per i rimbalzi",
    enabled: {
      label: "Attivo",
      description:
        "Attiva o disattiva il processo in background per i rimbalzi",
    },
    dryRun: {
      label: "Modalità simulazione",
      description: "Cerca i rimbalzi senza aggiornare lo stato dei lead",
    },
    batchSize: {
      label: "Dimensione lotto",
      description:
        "Numero massimo di email respinte da elaborare per esecuzione (1–500)",
    },
    schedule: {
      label: "Pianificazione",
      description: "Espressione cron che definisce quando elaborare i rimbalzi",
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
      description:
        "Configurazione della gestione rimbalzi salvata con successo",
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
    title: "Configurazione gestione rimbalzi",
    titleSaved: "Configurazione salvata",
    saving: "Salvataggio...",
    save: "Salva impostazioni",
    guidanceTitle: "Configura il processo in background per i rimbalzi",
    guidanceDescription:
      "Attiva o disattiva l'attività cron di gestione rimbalzi e imposta pianificazione e dimensione dei lotti.",
    runButton: "Esegui ora",
    running: "In esecuzione...",
    done: "Fatto",
    sections: {
      general: "Generale",
      generalDescription:
        "Controlli principali per attivare la gestione rimbalzi e la modalità simulazione.",
      schedule: "Pianificazione",
      scheduleDescription:
        "Imposta la pianificazione cron per l'elaborazione dei rimbalzi.",
      processing: "Elaborazione",
      processingDescription:
        "Imposta quante email respinte elaborare per ogni esecuzione.",
      advanced: "Avanzate",
      advancedDescription:
        "Impostazioni di esecuzione come priorità, timeout e gestione dei tentativi.",
    },
  },
};
