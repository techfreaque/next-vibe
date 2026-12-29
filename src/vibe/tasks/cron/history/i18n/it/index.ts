import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gestione delle attività",

  errors: {
    cronTaskNotFound: "Attività Cron non trovata",
    repositoryInternalError: "Si è verificato un errore interno",
    fetchCronTaskHistoryDetail:
      "Non è possibile caricare la cronologia del compito {{taskId}} (limit {{limit}}): {{error}}",
    fetchCronTaskHistoryAllDetail:
      "Non è possibile caricare la cronologia delle attività (limit {{limit}}): {{error}}",
  },

  enums: {
    taskScope: {
      enabled: "Solo attività attive",
      all: "Tutte le attività, incluse quelle nascoste e disattivate",
    },
  },

  get: {
    tags: {
      tasks: "Attività",
      monitoring: "Monitoraggio",
    },
    title: "Cronologia delle esecuzioni",
    titleShort: "Cronologia",
    description:
      "Visualizza i record di esecuzione storici per le attività di cron",
    fields: {
      taskScope: {
        label: "Ambito delle attività",
        description:
          "Usa lo stesso ambito del report sullo stato delle attività.",
      },
      taskId: {
        label: "ID dell’attività",
        description: "Filtra per attività specifica ID",
        placeholder: "Inserire l'attività ID",
      },
      taskName: {
        label: "Nome dell’attività",
        description: "Filtra per nome dell'attività (anche solo una parte)",
        placeholder: "Inserisci il nome dell'attività",
      },
      status: {
        label: "Stato di esecuzione",
        description: "Filtra per stato di esecuzione",
        placeholder: "Selezionare gli stati",
        options: {
          PENDING: "In attesa",
          SCHEDULED: "Programmata",
          RUNNING: "In corso",
          COMPLETED: "Completata",
          FAILED: "Non riuscita",
          ERROR: "Errore",
          TIMEOUT: "Tempo scaduto",
          SKIPPED: "Saltata",
          CANCELLED: "Annullata",
          STOPPED: "Interrotta",
          BLOCKED: "Bloccata",
        },
      },
      priority: {
        label: "Priorità delle attività",
        description: "Filtra per livello prioritario compito",
        placeholder: "Seleziona le priorità",
        options: {
          LOW: "Bassa",
          MEDIUM: "Media",
          HIGH: "Alta",
          CRITICAL: "Critica",
        },
      },
      startDate: {
        label: "Data di inizio",
        description: "Filtra le esecuzioni dopo questa data",
      },
      endDate: {
        label: "Data di fine",
        description: "Filtra le esecuzioni prima di questa data",
      },
      limit: {
        label: "Limiti di risultato",
        description: "Numero massimo di risultati da restituire",
        placeholder: "50",
      },
      offset: {
        label: "Risultati Offset",
        description: "Numero di risultati per saltare per paginazione",
        placeholder: "0",
      },
    },
    response: {
      title: "Risposta della cronologia delle attività",
      description: "Dati di esecuzione storici per le attività cron",
      executions: {
        title: "Execution Records",
      },
      totalCount: {
        title: "Totale conteggio",
      },
      hasMore: {
        title: "Ha più risultati",
      },
      statusCounts: {
        title: "Contatori di stato",
      },
      summary: {
        title: "Riepilogo delle procedure",
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri di richiesta non valida forniti",
      },
      internal: {
        title: "Errore del server interno",
        description: "Non riuscito a recuperare la cronologia delle attività",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description:
          "Non hai il permesso di visualizzare la cronologia delle attività",
      },
      notFound: {
        title: "Non trovato",
        description:
          "Registrazione delle attività o dell'esecuzione non trovata",
      },
      network: {
        title: "Errore di rete",
        description:
          "Errore di rete si è verificato durante l'acquisizione della cronologia delle attività",
      },
      forbidden: {
        title: "Accesso negato",
        description: "L'accesso alla cronologia delle attività è vietato",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsavedChanges: {
        titleChanges: "Modifiche non salvate",
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
    },
    success: {
      title: "Storia recuperata",
      description:
        "Storia dell'esecuzione delle attività recuperata con successo",
    },
    log: {
      fetchSuccess: "Registrati di esecuzione {{count}}",
      fetchError:
        "Non riuscito a recuperare la cronologia dell'esecuzione del compito",
    },
    request: {
      title: "Richiesta di parametri",
      description: "Filtro della cronologia dell'esecuzione del compito",
    },
    unknownTask: "Attività sconosciute",
  },
  widget: {
    nothingNew: "Nessuna novità, nessun addebito",
    standby: "Eseguita dal server di riserva",
    runDetails: "Dettagli dell’esecuzione",
    runId: "ID esecuzione",
    emptyFiltered:
      "Nessuna esecuzione corrisponde a questa vista. Modifica attività, stato, priorità o date.",
    emptyUnfiltered: "Le esecuzioni delle attività compaiono qui dopo l’avvio.",
    title: "Cronologia delle esecuzioni",
    loading: "Caricamento della cronologia...",
    header: {
      tasks: "Attività",
      stats: "Statistiche",
      pulse: "Pulse",
      refresh: "Aggiorna",
    },
    summary: {
      total: "Esecuzioni corrispondenti",
      successful: "Riuscite",
      failed: "Non riuscite",
      successRate: "Tasso di successo",
      avgDuration: "Durata media",
    },
    search: {
      placeholder: "Cerca attività...",
    },
    filter: {
      clearTaskScope: "Azzera ambito",
      clear: "Cancella filtri",
      allTasks: "Tutte le attività",
      allPriorities: "Tutte le priorità",
      taskHistory: "Cronologia di questa attività",
      all: "Tutti",
      running: "In corso",
      completed: "Completate",
      failed: "Non riuscite",
      timeout: "Tempo scaduto",
      cancelled: "Annullate",
    },
    col: {
      taskName: "Nome dell’attività",
      status: "Stato",
      duration: "Durata",
      started: "Inizio",
      completed: "Fine",
      environment: "Ambiente",
      error: "Errore",
    },
    empty: "Ancora nessuna esecuzione",
    result: "Risultato",
    error: {
      collapse: "Nascondi errore",
      label: "Errore",
    },
    pagination: {
      info: "Pagina {{page}} di {{totalPages}} (totale {{total}})",
      prev: "Precedente",
      next: "Avanti",
    },
  },
};
