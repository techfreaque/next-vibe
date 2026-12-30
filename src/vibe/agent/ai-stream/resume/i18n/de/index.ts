import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "KI",
  tags: {
    streaming: "Streaming",
  },
  get: {
    title: "Inkognito-Antwort fortsetzen",
    titleShort: "Antwort fortsetzen",
    description:
      "Ausstehende Inkognito-Nachrichten abrufen, die waehrend der Trennung fertiggestellt wurden",
    container: {
      title: "Ausstehende Zustellung",
      description: "Auf eine nicht zugestellte Inkognito-Antwort pruefen",
    },
    threadId: {
      label: "Thread-ID",
      description: "ID des fortzusetzenden Inkognito-Threads",
    },
    onlySettled: {
      label: "Nur fertige Antwort",
      description:
        "Solange die Antwort noch läuft, nur den Stand ohne Nachrichten zurückgeben",
    },
    response: {
      deliveryId: "Zustellungs-ID",
      streamingState: "Streaming-Status",
      messages: "Zugestellte Nachrichten",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungueltige Anfrage zum Fortsetzen",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung zum Fortsetzen erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Du kannst nur eigene Inkognito-Threads fortsetzen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine ausstehende Zustellung gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Ausstehende Zustellung konnte nicht abgerufen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Aenderungen",
        description: "Es gibt ungespeicherte Aenderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt beim Fortsetzen aufgetreten",
      },
    },
    success: {
      title: "Zustellung abgerufen",
      description: "Status der ausstehenden Inkognito-Antwort abgerufen",
    },
  },
  post: {
    title: "Inkognito-Zustellung bestaetigen",
    titleShort: "Zustellung bestaetigen",
    description:
      "Empfang einer zugestellten Inkognito-Antwort bestaetigen und vom Server loeschen",
    container: {
      title: "Zustellung bestaetigen",
      description:
        "Zugestellte Inkognito-Antwort nach lokaler Speicherung entfernen",
    },
    threadId: {
      label: "Thread-ID",
      description: "ID des Inkognito-Threads",
    },
    deliveryId: {
      label: "Zustellungs-ID",
      description: "Optionale zu bestaetigende Zustellungs-ID",
    },
    response: {
      acknowledged: "Ob eine ausstehende Zustellung geloescht wurde",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungueltige Bestaetigungsdaten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung zum Bestaetigen erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Du kannst nur eigene Inkognito-Zustellungen bestaetigen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine ausstehende Zustellung gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Zustellung konnte nicht bestaetigt werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Aenderungen",
        description: "Es gibt ungespeicherte Aenderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt bei der Bestaetigung aufgetreten",
      },
    },
    success: {
      title: "Zustellung bestaetigt",
      description: "Empfang der Inkognito-Antwort bestaetigt",
    },
  },
};
