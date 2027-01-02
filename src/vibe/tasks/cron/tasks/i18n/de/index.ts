import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  priority: {
    critical: "Kritisch",
    high: "Hoch",
    medium: "Mittel",
    low: "Niedrig",
    background: "Hintergrund",
  },
  taskCategory: {
    development: "Entwicklung",
    build: "Build",
    watch: "Überwachung",
    generator: "Generator",
    test: "Test",
    maintenance: "Wartung",
    database: "Datenbank",
    system: "System",
    monitoring: "Monitoring",
    leadManagement: "Lead-Verwaltung",
  },
  status: {
    pending: "Ausstehend",
    running: "Läuft",
    completed: "Abgeschlossen",
    failed: "Fehlgeschlagen",
    timeout: "Zeitüberschreitung",
    cancelled: "Abgebrochen",
    skipped: "Übersprungen",
    blocked: "Blockiert",
    scheduled: "Geplant",
    stopped: "Gestoppt",
    error: "Fehler",
  },
  hiddenFilter: {
    visible: "Sichtbar",
    hidden: "Versteckt",
    all: "Alle",
  },
  enabledFilter: {
    all: "Alle",
    enabled: "Aktiviert",
    disabled: "Deaktiviert",
  },
  outputMode: {
    storeOnly: "Nur speichern",
    notifyOnFailure: "Bei Fehler benachrichtigen",
    notifyAlways: "Immer benachrichtigen",
  },
  category: "API Endpunkt",
  tags: {
    tasks: "Tasks",
    cron: "Cron",
    scheduling: "Planung",
  },
  errors: {
    fetchCronTasks: "Fehler beim Abrufen der Cron-Aufgaben",
    createCronTask: "Fehler beim Erstellen der Cron-Aufgabe",
    invalidTaskInput:
      "Task-Eingabe stimmt nicht mit dem Anforderungsschema des Endpunkts überein",
    invalidSchedule:
      'Das ist kein Zeitplan. Schreib eine Cron-Zeile wie "0 9 * * 1-5" oder "every 2 weeks on sunday at 02:17".',
    endpointNotFound: "Endpunkt für die angegebene Route-ID nicht gefunden",
    targetInstanceForbidden:
      "Nur Administratoren können die Zielinstanz für Aufgaben festlegen",
  },
  list: {
    columns: {
      createdAt: "Erstellt am",
      updatedAt: "Aktualisiert am",
    },
  },
  get: {
    title: "Geplante Aufgaben anzeigen",
    titleShort: "Geplante Aufgaben",
    description: "Geplante Aufgaben und ihre Ausführungszeiten ansehen",
    container: {
      title: "Geplante Aufgaben",
      description: "Geplante Aufgaben und ihre Ausführungszeiten ansehen",
    },
    fields: {
      status: {
        label: "Status",
        description: "Nach Aufgabenstatus filtern",
        placeholder: "Status auswählen...",
      },
      priority: {
        label: "Priorität",
        description: "Nach Aufgabenpriorität filtern",
        placeholder: "Priorität auswählen...",
      },
      category: {
        label: "Kategorie",
        description: "Nach Aufgabenkategorie filtern",
        placeholder: "Kategorie auswählen...",
      },
      enabled: {
        label: "Status",
        description: "Nach Aktivierungsstatus filtern",
        placeholder: "Alle Aufgaben",
      },
      hidden: {
        label: "Sichtbarkeit",
        description:
          "Nach Sichtbarkeitsstatus filtern (Standard: nur sichtbare)",
        placeholder: "Sichtbare Aufgaben",
      },
      search: {
        label: "Suche",
        description:
          "Aufgaben nach Name, Route, Beschreibung oder Kategorie filtern",
        placeholder: "Aufgaben suchen...",
      },
      sort: {
        label: "Sortierung",
        description: "Sortierreihenfolge der Aufgabenliste",
      },
      limit: {
        label: "Limit",
        description: "Maximale Anzahl der zurückzugebenden Aufgaben",
      },
      offset: {
        label: "Offset",
        description: "Anzahl der zu überspringenden Aufgaben",
      },
    },
    response: {
      tasks: {
        title: "Aufgaben",
      },
      task: {
        title: "Aufgabe",
        description: "Individuelle Aufgabeninformationen",
        id: "Aufgaben-ID",
        shortId: "Kurz-ID",
        routeId: "Routen-ID",
        name: "Aufgabenname",
        displayName: "Name",
        taskDescription: "Beschreibung",
        schedule: "Zeitplan",
        enabled: "Aktiviert",
        hidden: "Versteckt",
        priority: "Priorität",
        status: "Status",
        category: "Kategorie",
        lastRun: "Letzter Lauf",
        nextRun: "Nächster Lauf",
        version: "Version",
        timezone: "Zeitzone",
        timeout: "Zeitüberschreitung (ms)",
        retries: "Wiederholungen",
        retryDelay: "Wiederholungsverzögerung (ms)",
        taskInput: "Aufgabeneingabe",
        runOnce: "Einmal ausführen",
        outputMode: "Ausgabemodus",
        owner: "Besitzer",
        notificationTargets: "Benachrichtigungsziele",
        lastExecutedAt: "Zuletzt ausgeführt am",
        lastExecutionStatus: "Status der letzten Ausführung",
        lastExecutionError: "Fehler der letzten Ausführung",
        lastExecutionDuration: "Dauer der letzten Ausführung (ms)",
        nextExecutionAt: "Nächste Ausführung am",
        executionCount: "Ausführungsanzahl",
        consecutiveFailures: "Aufeinanderfolgende Fehler",
        successCount: "Erfolgreiche Ausführungen",
        errorCount: "Fehleranzahl",
        averageExecutionTime: "Durchschnittliche Ausführungszeit (ms)",
        targetInstance: "Zielinstanz",
        tags: "Tags",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
      totalTasks: "Gesamtaufgaben",
    },
    errors: {
      internal: {
        title: "Interner Serverfehler beim Abrufen der Aufgaben",
        description:
          "Ein unerwarteter Fehler ist beim Abrufen der Aufgabenliste aufgetreten",
      },
      unauthorized: {
        title: "Unbefugter Zugriff auf Aufgabenliste",
        description:
          "Sie haben keine Berechtigung, die Aufgabenliste anzuzeigen",
      },
      validation: {
        title: "Ungültige Anfrageparameter",
        description: "Die bereitgestellten Anfrageparameter sind ungültig",
      },
      forbidden: {
        title: "Zugriff verboten",
        description: "Der Zugriff auf diese Ressource ist verboten",
      },
      notFound: {
        title: "Aufgaben nicht gefunden",
        description:
          "Es wurden keine Aufgaben gefunden, die den Kriterien entsprechen",
      },
      network: {
        title: "Netzwerkfehler",
        description:
          "Ein Netzwerkfehler ist beim Abrufen der Aufgaben aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsaved: {
        title: "Nicht gespeicherte Änderungen",
        description:
          "Es gibt nicht gespeicherte Änderungen, die bearbeitet werden müssen",
      },
      conflict: {
        title: "Konfliktfehler",
        description:
          "Ein Konflikt ist bei der Verarbeitung der Anfrage aufgetreten",
      },
    },
    success: {
      retrieved: {
        title: "Aufgaben erfolgreich abgerufen",
        description: "Die Aufgabenliste wurde erfolgreich abgerufen",
      },
    },
  },
  post: {
    title: "Cron-Aufgabe erstellen",
    titleShort: "Aufgabe erstellen",
    description: "Neue Cron-Aufgabe erstellen",
    container: {
      title: "Aufgabe erstellen",
      description: "Neue Cron-Aufgabe konfigurieren",
    },
    fields: {
      id: {
        label: "Aufgabenschlüssel",
        description:
          "Eindeutiger, stabiler Bezeichner für diese Aufgabe (z.B. 'db-health')",
        placeholder: "Task-ID eingeben...",
      },
      routeId: {
        label: "Aktion für diese Aufgabe",
        description: "Suche nach dem Namen oder Kürzel der Aktion",
        placeholder: "Aktion auswählen",
      },
      displayName: {
        label: "Anzeigename",
        description: "Menschenlesbares Label für diese Aufgabe",
        placeholder: "Anzeigenamen eingeben...",
      },
      outputMode: {
        label: "Ausgabemodus",
        description: "Wann Benachrichtigungen nach der Ausführung senden",
        placeholder: "Ausgabemodus auswählen...",
      },
      description: {
        label: "Beschreibung",
        description: "Aufgabenbeschreibung",
        placeholder: "Beschreibung eingeben...",
      },
      schedule: {
        label: "Zeitplan",
        description:
          'Wann es läuft: eine Cron-Zeile in UTC oder englische Worte: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Mit "in Europe/Vienna" gilt eine Zeitzone',
        placeholder: "*/5 * * * *",
      },
      priority: {
        label: "Priorität",
        description: "Aufgabenpriorität",
      },
      category: {
        label: "Kategorie",
        description: "Aufgabenkategorie",
      },
      enabled: {
        label: "Aktiviert",
        description: "Aufgabe aktivieren oder deaktivieren",
      },
      hidden: {
        label: "Versteckt",
        description:
          "Diese Aufgabe in KI-System-Prompts und Standard-Aufgabenlisten ausblenden",
      },
      timeout: {
        label: "Zeitüberschreitung (ms)",
        description: "Maximale Ausführungszeit in Millisekunden",
      },
      retries: {
        label: "Wiederholungen",
        description: "Anzahl der Wiederholungsversuche",
      },
      retryDelay: {
        label: "Wiederholungsverzögerung (ms)",
        description: "Verzögerung zwischen Wiederholungen in Millisekunden",
      },
      taskInput: {
        label: "Aufgabeneingabe",
        description: "JSON-Eingabedaten für die Aufgabe",
        placeholder: '{ "dryRun": false }',
        invalidJson:
          "Kein gültiges JSON. Prüfen Sie Anführungszeichen, Kommas und Klammern.",
        notObject:
          'Die Aufgabeneingabe muss ein JSON-Objekt sein, z. B. { "key": "value" }.',
      },
      runOnce: {
        label: "Einmal ausführen",
        description: "Diese Aufgabe nur einmal ausführen und dann deaktivieren",
      },
      targetInstance: {
        label: "Ziel-Instanz",
        description:
          "Instanz-ID, auf der diese Aufgabe ausgeführt werden soll. Leer lassen für alle Instanzen.",
        placeholder: "Leer lassen für alle Instanzen",
      },
    },
    response: {
      task: {
        title: "Erstellte Aufgabe",
        id: "Aufgaben-ID",
        shortId: "Kurz-ID",
        routeId: "Routen-ID",
        displayName: "Name",
        taskDescription: "Beschreibung",
        version: "Version",
        category: "Kategorie",
        schedule: "Zeitplan",
        timezone: "Zeitzone",
        enabled: "Aktiviert",
        hidden: "Versteckt",
        priority: "Priorität",
        timeout: "Zeitüberschreitung (ms)",
        retries: "Wiederholungen",
        retryDelay: "Wiederholungsverzögerung (ms)",
        taskInput: "Aufgabeneingabe",
        runOnce: "Einmal ausführen",
        outputMode: "Ausgabemodus",
        notificationTargets: "Benachrichtigungsziele",
        lastExecutedAt: "Zuletzt ausgeführt am",
        lastExecutionStatus: "Status der letzten Ausführung",
        lastExecutionError: "Fehler der letzten Ausführung",
        lastExecutionDuration: "Dauer der letzten Ausführung (ms)",
        nextExecutionAt: "Nächste Ausführung am",
        executionCount: "Ausführungsanzahl",
        successCount: "Erfolgreiche Ausführungen",
        errorCount: "Fehleranzahl",
        averageExecutionTime: "Durchschnittliche Ausführungszeit (ms)",
        consecutiveFailures: "Aufeinanderfolgende Fehler",
        targetInstance: "Zielinstanz",
        tags: "Tags",
        owner: "Eigentümer",
        createdAt: "Erstellt am",
        updatedAt: "Aktualisiert am",
      },
    },
    errors: {
      validation: {
        title: "Validierung fehlgeschlagen",
        description: "Die bereitgestellten Aufgabendaten sind ungültig",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie haben keine Berechtigung, Aufgaben zu erstellen",
      },
      internal: {
        title: "Interner Fehler",
        description: "Beim Erstellen der Aufgabe ist ein Fehler aufgetreten",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff auf diese Ressource ist verboten",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine Aufgabe mit diesem Namen existiert bereits",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Ein Netzwerkfehler ist aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die angeforderte Ressource wurde nicht gefunden",
      },
      unsaved: {
        title: "Nicht gespeicherte Änderungen",
        description: "Es gibt nicht gespeicherte Änderungen",
      },
    },
    success: {
      created: {
        title: "Aufgabe erstellt",
        description: "Die Aufgabe wurde erfolgreich erstellt",
      },
    },
  },
  widget: {
    pagination: {
      info: "Seite {{page}} von {{totalPages}}",
      prev: "Zurück",
      next: "Weiter",
    },
    title: "Geplante Aufgaben",
    resultCount: "Geplante Aufgaben: {{count}}",
    loading: "Aufgaben werden geladen...",
    header: {
      stats: "Statistiken",
      graphs: "Graphen",
      history: "Verlauf",
      queue: "Warteschlange",
      refresh: "Aktualisieren",
      create: "Neue Aufgabe",
    },
    filter: {
      all: "Alle",
      running: "Laufend",
      completed: "Abgeschlossen",
      failed: "Fehlgeschlagen",
      pending: "Ausstehend",
      disabled: "Deaktiviert",
      allPriorities: "Alle Prioritäten",
      allCategories: "Alle Kategorien",
      visible: "Sichtbar",
      hiddenOnly: "Versteckt",
      allTasks: "Alle Aufgaben",
    },
    search: {
      placeholder: "Aufgaben suchen...",
    },
    sort: {
      nameAsc: "Name A-Z",
      nameDesc: "Name Z-A",
      schedule: "Zeitplan",
      lastRunNewest: "Letzter Lauf (neueste)",
      executionsMost: "Meiste Ausführungen",
    },
    task: {
      runCount: "Läufe: {{count}}",
      successCount: "Erfolgreich: {{count}}",
      failureCount: "Fehlgeschlagen: {{count}}",
      executions: "Ausführungen:",
      lastRun: "Zuletzt ausgeführt",
      lastSkip: "Zuletzt übersprungen",
      skipReason: {
        credits: "Zu wenig Guthaben oder Budget erreicht",
        nothingNew: "Nichts Neues zu verarbeiten",
        coalesced: "Eine Zustellung war bereits offen",
      },
      never: "Nie",
      nextRun: "Nächster Lauf:",
      notScheduled: "Nicht geplant",
      routeId: "Route-ID",
      hiddenBadge: "Versteckt",
      owner: {
        system: "System",
        user: "Benutzer",
      },
      outputMode: {
        storeOnly: "Nur speichern",
        notifyOnFailure: "Bei Fehler benachrichtigen",
        notifyAlways: "Immer benachrichtigen",
      },
    },
    action: {
      select: "{{task}} auswählen",
      view: "Details anzeigen",
      history: "Verlauf anzeigen",
      edit: "Aufgabe bearbeiten",
      delete: "Aufgabe löschen",
      runNow: "Jetzt ausführen",
    },
    bulk: {
      selected: "{count} ausgewählt",
      selectAll: "Diese Seite auswählen",
      clearSelection: "Auswahl aufheben",
      enable: "Aktivieren",
      disable: "Deaktivieren",
      runNow: "Jetzt ausführen",
      delete: "Löschen",
      confirmDeleteTitle: "Aufgaben löschen?",
      confirmDelete:
        "{count} Aufgabe(n) löschen? Dies kann nicht rückgängig gemacht werden.",
      cancel: "Abbrechen",
      success: "{{succeeded}} erfolgreich, {{failed}} fehlgeschlagen",
    },
    empty: {
      noTasks: "Keine Cron-Aufgaben",
      noTasksDesc: "Erstellen Sie Ihre erste Cron-Aufgabe",
      noMatches: "Keine Aufgaben entsprechen Ihren Filtern",
      noMatchesDesc:
        "Versuchen Sie, Ihre Suche oder Filterkriterien anzupassen",
      clearFilters: "Filter löschen",
    },
    create: {
      created: "Aufgabe angelegt",
      route: "Route",
      schedule: "Zeitplan",
      nextRun: "Nächster Lauf",
      notScheduled: "Nicht geplant",
      owner: "Eigentümer",
      ownerSystem: "System",
      ownerYou: "Sie",
      ownerUser: "Benutzer {{id}}",
      enabled: "Aktiv",
      disabled: "Inaktiv",
      taskInput: "Aufgabeneingabe",
      noInput: "Keine Eingabe - die Route läuft mit ihren Standardwerten.",
      openTask: "Aufgabe öffnen",
    },
  },
};
