import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    sharing: "Teilen",
  },
  // Top-level keys used across methods
  empty: "",
  linkId: {
    label: "Link-ID",
  },
  label: {
    label: "Bezeichnung",
    description: "Optionale Bezeichnung zur Identifizierung dieses Links",
    placeholder: "Geben Sie eine Bezeichnung für diesen Teilen-Link ein",
  },
  allowPosting: {
    label: "Posten erlauben",
    description:
      "Nicht verfügbar: Über einen Teilen-Link kann man nur lesen. Lass das aus.",
  },
  requireAuth: {
    label: "Authentifizierung erforderlich",
    description:
      "Benutzer müssen sich anmelden, um auf diesen Link zuzugreifen",
  },
  shareLink: {
    label: "Bezeichnung",
    shareUrl: "Teilen-URL",
    active: "Aktiv",
    allowPosting: "Posten erlauben",
    requireAuth: "Authentifizierung erforderlich",
    accessCount: "Zugriffszähler",
    lastAccessedAt: "Letzter Zugriff",
    createdAt: "Erstellt",
    editAction: "Bearbeiten",
    deleteAction: "Widerrufen",
  },
  shareLinks: {
    emptyTitle: "Keine Teilen-Links",
    emptyDescription:
      "Erstellen Sie einen Teilen-Link, um diesen Thread mit anderen zu teilen",
  },
  get: {
    title: "Teilen-Links abrufen",
    titleShort: "Teillinks",
    description: "Alle Teilen-Links für einen Thread abrufen",
    container: {
      title: "Teilen-Links",
      description: "Alle Teilen-Links für diesen Thread",
    },
    response: {
      shareLink: {
        title: "Teilen-Link",
        id: {
          content: "Link-ID",
        },
        token: {
          content: "Teilen-Token",
        },
        label: {
          content: "Bezeichnung",
        },
        allowPosting: {
          content: "Posten erlauben",
        },
        requireAuth: {
          content: "Authentifizierung erforderlich",
        },
        active: {
          content: "Aktiv",
        },
        accessCount: {
          content: "Zugriffszähler",
        },
        lastAccessedAt: {
          content: "Letzter Zugriff",
        },
        createdAt: {
          content: "Erstellt",
        },
        editAction: {
          text: "Bearbeiten",
        },
        deleteAction: {
          text: "Widerrufen",
        },
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Teilen-Links anzuzeigen",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, diese Teilen-Links anzuzeigen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Thread oder Teilen-Link nicht gefunden",
        detail: "Thread nicht gefunden: {{threadId}}",
      },
      server: {
        title: "Serverfehler",
        description: "Teilen-Links konnten nicht abgerufen werden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Diese Ressource wurde geändert",
      },
    },
    backButton: {
      label: "Zurück",
    },
    success: {
      title: "Erfolg",
      description: "Teilen-Links erfolgreich abgerufen",
    },
  },
  post: {
    title: "Teilen-Link erstellen",
    titleShort: "Link teilen",
    description:
      "Link zum Mitlesen eines Chats erstellen. Nur für Chats im Ordner „Geteilt“ und nur, wenn sie dir gehören.",
    container: {
      title: "Neuer Teilen-Link",
      description: "Konfigurieren Sie Ihren neuen Teilen-Link",
    },
    label: {
      label: "Bezeichnung",
      description: "Optionale Bezeichnung zur Identifizierung dieses Links",
      placeholder: "Geben Sie eine Bezeichnung für diesen Teilen-Link ein",
    },
    allowPosting: {
      label: "Posten erlauben",
      description:
        "Nicht verfügbar: Über einen Teilen-Link kann man nur lesen. Lass das aus.",
    },
    requireAuth: {
      label: "Authentifizierung erforderlich",
      description:
        "Benutzer müssen sich anmelden, um auf diesen Link zuzugreifen",
    },
    response: {
      id: {
        content: "Link-ID",
      },
      token: {
        content: "Teilen-Token",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Teilen-Link-Parameter",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Teilen-Links zu erstellen",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Nur Threads im Ordner 'Geteilt' können über Links geteilt werden",
        sharedFolderOnly:
          "Teilen-Links gibt es nur für Chats im Ordner „Geteilt“. Dieser Chat liegt nicht dort.",
        ownerOnly:
          "Nur wem dieser Chat gehört, kann einen Teilen-Link erstellen.",
        readOnly:
          "Über einen Teilen-Link kann man nur lesen. Wer ihn öffnet, kann im Chat nichts schreiben.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Thread nicht gefunden",
        detail: "Thread nicht gefunden: {{threadId}}",
      },
      server: {
        title: "Serverfehler",
        description: "Teilen-Link konnte nicht erstellt werden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Diese Ressource wurde geändert",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Link erstellen",
      loadingText: "Erstellen…",
    },
    success: {
      title: "Erfolg",
      description: "Teilen-Link erfolgreich erstellt",
    },
  },
  patch: {
    title: "Teilen-Link aktualisieren",
    titleShort: "Link bearbeiten",
    description: "Existierenden Teilen-Link aktualisieren",
    container: {
      title: "Teilen-Link aktualisieren",
      description: "Teilen-Link-Einstellungen ändern",
    },
    linkId: {
      label: "Link-ID",
      description: "ID des zu aktualisierenden Links",
    },
    label: {
      label: "Bezeichnung",
      description: "Optionale Bezeichnung zur Identifizierung dieses Links",
      placeholder: "Geben Sie eine Bezeichnung für diesen Teilen-Link ein",
    },
    allowPosting: {
      label: "Posten erlauben",
      description:
        "Nicht verfügbar: Über einen Teilen-Link kann man nur lesen. Lass das aus.",
    },
    requireAuth: {
      label: "Authentifizierung erforderlich",
      description:
        "Benutzer müssen sich anmelden, um auf diesen Link zuzugreifen",
    },
    deleteAction: {
      text: "Link widerrufen",
    },
    response: {
      id: {
        content: "Link-ID",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Aktualisierungsparameter",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie müssen angemeldet sein, um Teilen-Links zu aktualisieren",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, diesen Link zu aktualisieren",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Teilen-Link nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Teilen-Link konnte nicht aktualisiert werden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Diese Ressource wurde geändert",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Änderungen speichern",
      loadingText: "Speichern…",
    },
    success: {
      title: "Erfolg",
      description: "Teilen-Link erfolgreich aktualisiert",
    },
  },
  delete: {
    title: "Teilen-Link widerrufen",
    titleShort: "Link widerrufen",
    description: "Aktiven Teilen-Link widerrufen",
    container: {
      title: "Teilen-Link widerrufen",
      description: "Dies wird den Link dauerhaft deaktivieren",
    },
    linkId: {
      label: "Link-ID",
      description: "ID des zu widerrufenden Links",
    },
    response: {
      id: {
        content: "Link-ID",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Link-ID",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description:
          "Sie müssen angemeldet sein, um Teilen-Links zu widerrufen",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung, diesen Link zu widerrufen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Teilen-Link nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Teilen-Link konnte nicht widerrufen werden",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Diese Ressource wurde geändert",
      },
    },
    backButton: {
      label: "Zurück",
    },
    submitButton: {
      label: "Link widerrufen",
      loadingText: "Widerrufen…",
    },
    success: {
      title: "Erfolg",
      description: "Teilen-Link erfolgreich widerrufen",
    },
  },
  widget: {
    shareDialog: {
      title: "Teilen",
      copyLink: "Link kopieren",
    },
    visibility: {
      publicTitle: "Jeder mit dem Link kann lesen",
      publicDescription: "Thread ist im Ordner 'Geteilt' — Link ist aktiv.",
      privateTitle: "Privat",
      privateDescription: "Nur du hast Zugriff auf diesen Thread.",
      makePublic: "Öffentlich machen",
      makePrivate: "Privat machen",
      toggling: "Speichern...",
    },
    emailShare: {
      placeholder: "Per E-Mail einladen",
      send: "Senden",
    },
    common: {
      close: "Fertig",
    },
  },
};
