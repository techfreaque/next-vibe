import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestione campagne",
  tag: "Avvio campagne",
  task: {
    description:
      "Avvia le campagne per i nuovi lead portandoli allo stato PENDING",
  },
  errors: {
    server: {
      title: "Errore del server",
      description:
        "Si è verificato un errore durante l'elaborazione della richiesta di avvio campagne",
    },
    invalidTransition:
      "Transizione di stato non valida per l'avvio della campagna",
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
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un conflitto di dati",
    },
  },
  post: {
    title: "Avvio campagne",
    titleShort: "Avvia campagna",
    description: "Avvia le campagne per i nuovi lead",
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
        description: "Si è verificato un errore durante l'avvio delle campagne",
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
      timezone: {
        label: "Fuso orario",
        description: "Fuso orario del browser per la conversione degli orari",
      },
      dryRun: {
        label: "Simulazione",
        description: "Esegui senza applicare modifiche",
      },
      force: {
        label: "Forza",
        description: "Ignora le restrizioni di giorni e fasce orarie",
      },
    },
    response: {
      leadsProcessed: "Lead elaborati",
      leadsStarted: "Lead avviati",
      leadsSkipped: "Lead saltati",
      executionTimeMs: "Tempo di esecuzione (ms)",
      errors: "Errori",
      quotaDetails: "Dettagli quota",
    },
    success: {
      title: "Avvio campagne completato",
      description: "Avvio campagne eseguito con successo",
    },
  },
  get: {
    title: "Ottieni configurazione avvio campagne",
    titleShort: "Config. campagne",
    description: "Recupera la configurazione dell'avvio campagne",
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
      timezone: {
        label: "Fuso orario",
        description: "Fuso orario del browser per la conversione degli orari",
      },
    },
    response: {
      dryRun: "Modalità simulazione",
      minAgeHours: "Età minima (ore)",
      enabledDays: "Giorni attivi",
      enabledHours: "Ore attive",
      localeConfig: "Configurazione per lingua",
      leadsPerWeek: "Lead a settimana",
      schedule: "Pianificazione",
      enabled: "Attivo",
      priority: "Priorità",
      timeout: "Timeout",
      retries: "Tentativi",
      retryDelay: "Ritardo tra tentativi",
    },
    success: {
      title: "Configurazione recuperata",
      description: "Configurazione dell'avvio campagne recuperata con successo",
    },
  },
  put: {
    title: "Configurazione avvio campagne",
    description: "Aggiorna la configurazione dell'avvio campagne",
    dryRun: {
      label: "Modalità simulazione",
      description: "Attiva la modalità simulazione per i test",
    },
    minAgeHours: {
      label: "Età minima (ore)",
      description: "Ore minime di attesa prima di elaborare i lead",
    },
    enabledDays: {
      label: "Giorni attivi",
      description: "Giorni della settimana in cui le campagne sono attive",
      monday: "Lunedì",
      tuesday: "Martedì",
      wednesday: "Mercoledì",
      thursday: "Giovedì",
      friday: "Venerdì",
      saturday: "Sabato",
      sunday: "Domenica",
    },
    enabledHours: {
      label: "Ore attive",
      description: "Ore del giorno in cui le campagne sono attive",
      start: {
        label: "Ora di inizio",
        description: "Ora del giorno in cui iniziano le campagne (0-23)",
      },
      end: {
        label: "Ora di fine",
        description: "Ora del giorno in cui terminano le campagne (0-23)",
      },
    },
    localeConfig: {
      label: "Configurazione per lingua",
      description:
        "Impostazioni per lingua: lead a settimana, giorni attivi e fasce orarie",
    },
    leadsPerWeek: {
      label: "Lead a settimana",
      description: "Numero massimo di lead da elaborare a settimana",
    },
    schedule: {
      label: "Pianificazione",
      description: "Pianificazione dell'esecuzione delle campagne",
    },
    enabled: {
      label: "Attivo",
      description: "Attiva o disattiva l'avvio campagne",
    },
    priority: {
      label: "Priorità",
      description: "Livello di priorità per l'esecuzione delle campagne",
    },
    timeout: {
      label: "Timeout",
      description: "Valore di timeout in millisecondi",
    },
    retries: {
      label: "Tentativi",
      description: "Numero di nuovi tentativi",
    },
    retryDelay: {
      label: "Ritardo tra tentativi",
      description: "Attesa tra i tentativi in millisecondi",
    },
    success: {
      title: "Configurazione salvata",
      description: "Configurazione dell'avvio campagne salvata con successo",
    },
  },
  priority: {
    critical: "Critica",
    high: "Alta",
    medium: "Media",
    low: "Bassa",
    background: "Background",
    filter: {
      all: "Tutte le priorità",
      highAndAbove: "Alta e superiore",
      mediumAndAbove: "Media e superiore",
    },
  },
  widget: {
    on: "Attivo",
    off: "Spento",
    title: "Avvio campagne",
    titleSaved: "Configurazione salvata",
    description:
      "Avvia le campagne per i nuovi lead pronti per essere contattati.",
    saving: "Salvataggio...",
    save: "Salva impostazioni",
    addLocale: "+ Aggiungi lingua",
    guidanceTitle: "Configura l'avvio campagne",
    guidanceDescription:
      "Imposta pianificazione, giorni e orari attivi, obiettivi settimanali di lead e impostazioni cron.",
    runButton: "Avvia campagne",
    running: "In esecuzione...",
    done: "Fatto",
    perRunBudget:
      "~{{perRunBudget}} lead/esecuzione · {{totalRunsPerWeek}} esecuzioni/settimana",
    perRunBudgetFractional:
      "{{exactBudget}}/esecuzione · {{totalRunsPerWeek}} esecuzioni/settimana (frazionario: si accumula tra le esecuzioni)",
    perRunBudgetZeroHint:
      "aumenta i lead/settimana o riduci la frequenza di esecuzione",
    sections: {
      general: "Generale",
      generalDescription:
        "Controlli principali per attivare l'avvio campagne e la modalità simulazione.",
      schedule: "Pianificazione",
      scheduleDescription:
        "Quando devono partire le campagne? Imposta pianificazione cron, giorni attivi e orari.",
      hoursTimezoneNote:
        "Orari nel fuso orario del tuo browser ({{offset}}). Salvati in UTC sul server.",
      quotas: "Quote",
      quotasDescription:
        "Quanti lead elaborare a settimana, suddivisi per lingua.",
      advanced: "Avanzate",
      advancedDescription:
        "Impostazioni di esecuzione come priorità, timeout e gestione dei tentativi.",
    },
    days: {
      mon: "Lun",
      tue: "Mar",
      wed: "Mer",
      thu: "Gio",
      fri: "Ven",
      sat: "Sab",
      sun: "Dom",
    },
  },
};
