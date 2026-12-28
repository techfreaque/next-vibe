import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Aufgabenverwaltung",

  errors: {
    cronTaskNotFound: "Cron-Aufgabe nicht gefunden",
    repositoryInternalError: "Ein interner Fehler ist aufgetreten",
    fetchCronTaskHistoryDetail:
      "Verlauf der Aufgabe {{taskId}} konnte nicht geladen werden (Limit {{limit}}): {{error}}",
    fetchCronTaskHistoryAllDetail:
      "Aufgabenverlauf konnte nicht geladen werden (Limit {{limit}}): {{error}}",
  },

  enums: {
    taskScope: {
      enabled: "Nur aktivierte Aufgaben",
      all: "Alle Aufgaben, auch ausgeblendete und deaktivierte",
    },
  },

  get: {
    tags: {
      tasks: "Aufgaben",
      monitoring: "Überwachung",
    },
    title: "Task-Ausführungsverlauf",
    titleShort: "Task-Verlauf",
    description:
      "Historische Ausführungsaufzeichnungen für Cron-Tasks anzeigen",
    fields: {
      taskScope: {
        label: "Aufgabenumfang",
        description: "Übernimmt den Umfang des Aufgabenstatusberichts.",
      },
      taskId: {
        label: "Task-ID",
        description: "Nach spezifischer Task-ID filtern",
        placeholder: "Task-ID eingeben",
      },
      taskName: {
        label: "Task-Name",
        description: "Nach Task-Namen filtern (Teilübereinstimmung)",
        placeholder: "Task-Namen eingeben",
      },
      status: {
        label: "Ausführungsstatus",
        description: "Nach Ausführungsstatus filtern",
        placeholder: "Status auswählen",
        options: {
          PENDING: "Ausstehend",
          SCHEDULED: "Geplant",
          RUNNING: "Läuft",
          COMPLETED: "Abgeschlossen",
          FAILED: "Fehlgeschlagen",
          ERROR: "Fehler",
          TIMEOUT: "Zeitüberschreitung",
          SKIPPED: "Übersprungen",
          CANCELLED: "Abgebrochen",
          STOPPED: "Gestoppt",
          BLOCKED: "Blockiert",
        },
      },
      priority: {
        label: "Task-Priorität",
        description: "Nach Task-Prioritätsstufe filtern",
        placeholder: "Prioritäten auswählen",
        options: {
          LOW: "Niedrig",
          MEDIUM: "Mittel",
          HIGH: "Hoch",
          CRITICAL: "Kritisch",
        },
      },
      startDate: {
        label: "Startdatum",
        description: "Ausführungen nach diesem Datum filtern",
      },
      endDate: {
        label: "Enddatum",
        description: "Ausführungen vor diesem Datum filtern",
      },
      limit: {
        label: "Ergebnislimit",
        description: "Maximale Anzahl der zurückzugebenden Ergebnisse",
        placeholder: "50",
      },
      offset: {
        label: "Ergebnisversatz",
        description: "Anzahl der zu überspringenden Ergebnisse für Paginierung",
        placeholder: "0",
      },
    },
    response: {
      title: "Task-Verlaufsantwort",
      description: "Historische Ausführungsdaten für Cron-Tasks",
      executions: {
        title: "Ausführungsaufzeichnungen",
      },
      totalCount: {
        title: "Gesamtanzahl",
      },
      hasMore: {
        title: "Weitere Ergebnisse vorhanden",
      },
      statusCounts: {
        title: "Statusanzahl",
      },
      summary: {
        title: "Ausführungszusammenfassung",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter angegeben",
      },
      internal: {
        title: "Interner Serverfehler",
        description: "Task-Verlauf konnte nicht abgerufen werden",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie haben keine Berechtigung, den Task-Verlauf anzuzeigen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Task oder Ausführungsaufzeichnung nicht gefunden",
      },
      network: {
        title: "Netzwerkfehler",
        description:
          "Netzwerkfehler beim Abrufen des Task-Verlaufs aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff auf Task-Verlauf ist verboten",
      },
      server: {
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        titleChanges: "Ungespeicherte Änderungen",
        title: "Ungespeicherte Änderungen",
        description: "Sie haben ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },
    success: {
      title: "Verlauf abgerufen",
      description: "Task-Ausführungsverlauf erfolgreich abgerufen",
    },
    log: {
      fetchSuccess: "{{count}} Ausführungsaufzeichnungen erfolgreich abgerufen",
      fetchError: "Task-Ausführungsverlauf konnte nicht abgerufen werden",
    },
    request: {
      title: "Anfrageparameter",
      description: "Task-Ausführungsverlauf filtern",
    },
    unknownTask: "Unbekannter Task",
  },
  widget: {
    nothingNew: "Nichts Neues, nichts berechnet",
    standby: "Vom Reserveserver übernommen",
    runDetails: "Laufdetails",
    runId: "Lauf-ID",
    emptyFiltered:
      "Keine Läufe passen. Ändere Aufgabe, Status, Priorität oder Zeitraum.",
    emptyUnfiltered: "Sobald ein Lauf startet, erscheint er hier.",
    title: "Ausführungsverlauf",
    loading: "Verlauf wird geladen...",
    header: {
      tasks: "Aufgaben",
      stats: "Statistiken",
      pulse: "Pulse",
      refresh: "Aktualisieren",
    },
    summary: {
      total: "Passende Läufe",
      successful: "Erfolgreich",
      failed: "Fehlgeschlagen",
      successRate: "Erfolgsrate",
      avgDuration: "Ø Dauer",
    },
    search: {
      placeholder: "Aufgaben suchen...",
    },
    filter: {
      clearTaskScope: "Aufgabenumfang zurücksetzen",
      clear: "Filter zurücksetzen",
      allTasks: "Alle Aufgaben",
      allPriorities: "Alle Prioritäten",
      taskHistory: "Verlauf dieser Aufgabe",
      all: "Alle",
      running: "Laufend",
      completed: "Abgeschlossen",
      failed: "Fehlgeschlagen",
      timeout: "Zeitüberschreitung",
      cancelled: "Abgebrochen",
    },
    col: {
      taskName: "Aufgabenname",
      status: "Status",
      duration: "Dauer",
      started: "Gestartet",
      completed: "Abgeschlossen",
      environment: "Umgebung",
      error: "Fehler",
    },
    empty: "Kein Ausführungsverlauf gefunden",
    result: "Ergebnis",
    error: {
      collapse: "Fehler einklappen",
      label: "Fehler",
    },
    pagination: {
      info: "Seite {{page}} von {{totalPages}} ({{total}} gesamt)",
      prev: "Zurück",
      next: "Weiter",
    },
  },
};
