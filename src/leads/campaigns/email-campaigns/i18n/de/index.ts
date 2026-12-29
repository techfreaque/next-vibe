import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Kampagnen-Verwaltung",
  tag: "E-Mail-Kampagnen",
  task: {
    description:
      "Verschickt fällige E-Mails automatisch zum gewählten Zeitpunkt.",
  },
  errors: {
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Melde dich an, um fortzufahren.",
    },
    forbidden: {
      title: "Verboten",
      description: "Zugriff verboten",
    },
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Anfrageparameter",
    },
    server: {
      title: "Serverfehler",
      description: "Interner Serverfehler",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkfehler aufgetreten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Ressource nicht gefunden",
    },
    conflict: {
      title: "Konflikt",
      description: "Datenkonflikt aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
  },
  post: {
    title: "E-Mail-Kampagnen",
    titleShort: "Kampagnen senden",
    description: "Fällige E-Mails an Kontakte verschicken",
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um fortzufahren.",
      },
      forbidden: { title: "Verboten", description: "Zugriff verboten" },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Versuch es erneut.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt aufgetreten" },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    fields: {
      batchSize: {
        label: "Kontakte pro Runde",
        description: "So viele Kontakte werden zusammen verarbeitet.",
      },
      maxEmailsPerRun: {
        label: "Max. E-Mails pro Durchlauf",
        description: "Maximale Anzahl zu sendender E-Mails pro Durchlauf",
      },
      dryRun: {
        label: "Testlauf",
        description: "Ohne E-Mail-Versand ausführen",
      },
    },
    response: {
      emailsScheduled: "Geplante E-Mails",
      emailsSent: "Gesendete E-Mails",
      emailsFailed: "Fehlgeschlagene E-Mails",
      leadsProcessed: "Verarbeitete Kontakte",
    },
    success: {
      title: "Erfolg",
      description: "Vorgang erfolgreich abgeschlossen",
    },
  },
  get: {
    title: "E-Mail-Kampagnen-Konfiguration abrufen",
    titleShort: "E-Mail-Kampagnenkonfiguration",
    description: "E-Mail-Kampagnen-Hintergrundaufgaben-Konfiguration laden",
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Melde dich an, um fortzufahren.",
      },
      forbidden: { title: "Verboten", description: "Zugriff verboten" },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      server: {
        title: "Serverfehler",
        description: "Versuch es erneut.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler aufgetreten",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      conflict: { title: "Konflikt", description: "Datenkonflikt aufgetreten" },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
    },
    response: {
      enabled: "Aktiviert",
      dryRun: "Probelauf der Versandautomatik",
      batchSize: "Kontakte pro Runde",
      maxEmailsPerRun: "Max. E-Mails pro Durchlauf",
      schedule: "Zeitplan",
      priority: "Priorität",
      timeout: "Höchstdauer",
      retries: "Wiederholungen",
      retryDelay: "Wiederholungsverzögerung",
    },
    success: {
      title: "Konfiguration erfolgreich geladen",
      description: "E-Mail-Kampagnen-Konfiguration erfolgreich geladen",
    },
  },
  put: {
    title: "E-Mail-Kampagnen-Konfiguration",
    description:
      "E-Mail-Kampagnen-Hintergrundaufgaben-Konfiguration aktualisieren",
    enabled: {
      label: "Aktiviert",
      description:
        "E-Mail-Kampagnen-Hintergrundaufgabe aktivieren oder deaktivieren",
    },
    dryRun: {
      label: "Probelauf der Versandautomatik",
      description: "E-Mails verarbeiten ohne sie zu senden",
    },
    batchSize: {
      label: "Kontakte pro Runde",
      description: "Wähle, wie viele Kontakte zusammen verarbeitet werden.",
    },
    maxEmailsPerRun: {
      label: "Max. E-Mails pro Durchlauf",
      description:
        "Maximale Anzahl zu sendender E-Mails pro Hintergrundlauf (1–1000)",
    },
    schedule: {
      label: "Zeitplan",
      description: "Lege fest, wann die fälligen E-Mails verschickt werden.",
    },
    priority: {
      label: "Priorität",
      description: "Lege fest, wie dringend der Versand ist.",
    },
    timeout: {
      label: "Höchstdauer (ms)",
      description: "Maximale Ausführungszeit in Millisekunden",
    },
    retries: {
      label: "Wiederholungen",
      description: "Anzahl der Wiederholungsversuche bei Fehler",
    },
    retryDelay: {
      label: "Wiederholungsverzögerung (ms)",
      description:
        "Verzögerung zwischen Wiederholungsversuchen in Millisekunden",
    },
    success: {
      title: "Konfiguration gespeichert",
      description: "E-Mail-Kampagnen-Konfiguration erfolgreich gespeichert",
    },
  },
  priority: {
    critical: "Kritisch",
    high: "Hoch",
    medium: "Mittel",
    low: "Niedrig",
    background: "Hintergrund",
  },
  widget: {
    title: "E-Mail-Kampagnen-Konfiguration",
    titleSaved: "Konfiguration gespeichert",
    saving: "Speichern...",
    save: "Einstellungen speichern",
    guidanceTitle: "E-Mail-Kampagnen-Hintergrundaufgabe konfigurieren",
    guidanceDescription:
      "Schalte den automatischen Versand ein oder aus und leg fest, wann er läuft.",
    runButton: "Jetzt ausführen",
    running: "Wird ausgeführt...",
    done: "Fertig",
    sections: {
      general: "Allgemein",
      generalDescription:
        "Schalte den Versand ein oder prüf den Ablauf ohne Zustellung.",
      schedule: "Zeitplan",
      scheduleDescription: "Wähle, wann die E-Mails verschickt werden.",
      processing: "Verarbeitung",
      processingDescription:
        "Wähle, wie viele Kontakte und E-Mails pro Durchlauf verarbeitet werden.",
      advanced: "Erweitert",
      advancedDescription:
        "Bestimme die Dauer und was bei einem Fehler passiert.",
    },
  },
};
