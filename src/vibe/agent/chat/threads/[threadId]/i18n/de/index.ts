import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  enums: {
    threadStatus: {
      active: "Aktiv",
      archived: "Archiviert",
      deleted: "Gelöscht",
    },
  },
  config: {
    folders: {
      private: "Private Chats",
      shared: "Geteilte Chats",
      public: "Öffentliche Chats",
      incognito: "Inkognito Chats",
      background: "Hintergrund-Threads",
      remote: "Remote-Chats",
    },
  },
  tags: {
    threads: "Threads",
  },
  errors: {
    not_implemented_on_native:
      "{{method}} ist auf der nativen Plattform nicht implementiert. Bitte verwenden Sie die Web-Version für diesen Vorgang.",
  },
  get: {
    title: "Chat-Thread abrufen",
    titleShort: "Thread",
    description: "Einen bestimmten Chat-Thread nach ID abrufen",
    container: {
      title: "Thread-Details",
      description: "Detaillierte Thread-Informationen anzeigen",
    },
    id: {
      label: "Thread-ID",
      description: "Eindeutige Kennung für den Thread",
      placeholder: "Thread-ID eingeben...",
    },
    rootFolderId: {
      label: "Stammordner",
      description: "Stammordner des Threads (für Client-Routing verwendet)",
    },
    response: {
      thread: {
        title: "Thread-Details",
        description: "Vollständige Thread-Informationen",
        id: {
          content: "Thread-ID",
        },
        userId: {
          content: "Benutzer-ID",
        },
        leadId: {
          content: "Lead-ID",
        },
        threadTitle: {
          content: "Titel",
        },
        rootFolderId: {
          content: "Stammordner-ID",
        },
        folderId: {
          content: "Ordner-ID",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Standardmodell",
        },
        defaultTone: {
          content: "Standardton",
        },
        defaultFavorite: {
          content: "Gespeicherter Skill",
        },
        systemPrompt: {
          content: "System-Prompt",
        },
        pinned: {
          content: "Angepinnt",
        },
        archived: {
          content: "Archiviert",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Veröffentlicht",
        },
        streamingState: {
          content: "Streaming-Zustand",
        },
        searchVector: {
          content: "Suchvektor",
        },
        preview: {
          content: "Vorschau",
        },
        metadata: {
          content: "Metadaten",
        },
        createdAt: {
          content: "Erstellt am",
        },
        updatedAt: {
          content: "Aktualisiert am",
        },
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Thread-ID angegeben",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Threads anzuzeigen",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung, diesen Thread anzuzeigen",
        accessRecovery:
          "Dein Konto hat keinen Zugriff auf diesen Chat, deshalb kann ihn auch kein Tool öffnen. Wechsle zu einem Konto mit Zugriff oder bitte den Besitzer um den Text.",
      },
      notFound: {
        title: "Thread nicht gefunden",
        description: "Der angeforderte Thread konnte nicht gefunden werden",
      },
      server: {
        title: "Serverfehler",
        description: "Ein interner Serverfehler ist aufgetreten",
        detail: "Serverfehler: {{error}}",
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
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Thread erfolgreich abgerufen",
    },
  },
  patch: {
    title: "Chat-Thread aktualisieren",
    titleShort: "Thread bearbeiten",
    description: "Einen bestehenden Chat-Thread aktualisieren",
    container: {
      title: "Thread aktualisieren",
      description: "Thread-Einstellungen ändern",
    },
    id: {
      label: "Thread-ID",
      description:
        "Genaue Thread-ID aus einer Thread-Liste oder einem Thread-Link, nie aus dem Gedächtnis. Den aktuellen Chat benennst du mit rename-thread",
      placeholder: "Thread-ID eingeben...",
    },
    sections: {
      updates: {
        title: "Thread-Aktualisierungen",
        description: "Zu aktualisierende Felder",
      },
    },
    rootFolderId: {
      label: "Stammordner",
      description: "Stammordner des Threads (für Client-Routing verwendet)",
    },
    threadTitle: {
      label: "Titel",
      description: "Thread-Titel",
      placeholder: "Thread-Titel eingeben...",
    },
    folderId: {
      label: "Ordner",
      description: "Ordner für den Thread",
    },
    status: {
      label: "Status",
      description: "Thread-Status",
    },
    defaultModel: {
      label: "Standardmodell",
      description: "Standard-KI-Modell für diesen Thread",
    },
    defaultTone: {
      label: "Standardton",
      description: "Standard-Skill/Ton für diesen Thread",
    },
    defaultFavorite: {
      label: "Gespeicherter Skill",
      description:
        "Gespeicherter Skill, dessen Einstellungen dieser Chat nutzt",
    },
    systemPrompt: {
      label: "System-Prompt",
      description: "Benutzerdefinierter System-Prompt für diesen Thread",
    },
    pinned: {
      label: "Angepinnt",
      description: "Diesen Thread oben anheften",
    },
    titleSetByUser: {
      label: "Titel vom Nutzer festgelegt",
      description:
        "An: Die KI behält diesen Titel und benennt den Thread nicht um. Ein neuer Titel schaltet es ein. Ausschalten, damit die KI den Thread wieder selbst benennt.",
    },
    archived: {
      label: "Archiviert",
      description: "Diesen Thread archivieren",
    },
    tags: {
      label: "Tags",
      description: "Tags zur Organisation",
    },
    published: {
      label: "Veröffentlicht",
      description: "Thread öffentlich über Link zugänglich machen",
    },
    response: {
      thread: {
        title: "Aktualisierter Thread",
        description: "Thread-Details nach Aktualisierung",
        id: {
          content: "Thread-ID",
        },
        userId: {
          content: "Benutzer-ID",
        },
        leadId: {
          content: "Lead-ID",
        },
        threadTitle: {
          content: "Titel",
        },
        rootFolderId: {
          content: "Stammordner-ID",
        },
        folderId: {
          content: "Ordner-ID",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Standardmodell",
        },
        defaultTone: {
          content: "Standardton",
        },
        systemPrompt: {
          content: "System-Prompt",
        },
        pinned: {
          content: "Angepinnt",
        },
        archived: {
          content: "Archiviert",
        },
        tags: {
          content: "Tags",
        },
        published: {
          content: "Veröffentlicht",
        },
        searchVector: {
          content: "Suchvektor",
        },
        preview: {
          content: "Vorschau",
        },
        metadata: {
          content: "Metadaten",
        },
        createdAt: {
          content: "Erstellt am",
        },
        updatedAt: {
          content: "Aktualisiert am",
        },
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Thread-Daten angegeben",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Threads zu aktualisieren",
      },
      forbidden: {
        title: "Verboten",
        description:
          "Sie haben keine Berechtigung, diesen Thread zu aktualisieren",
      },
      notFound: {
        title: "Thread nicht gefunden",
        description:
          "Der zu aktualisierende Thread konnte nicht gefunden werden",
        detail: "Thread nicht gefunden: {{threadId}}",
      },
      server: {
        title: "Serverfehler",
        description: "Ein interner Serverfehler ist aufgetreten",
        detail: "Serverfehler: {{error}}",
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
        description: "Ein Konflikt ist beim Aktualisieren aufgetreten",
        titleSetByUser:
          "Diesen Titel hat der Nutzer festgelegt. Behalte ihn. Ändere ihn nur, wenn der Nutzer einen neuen Titel verlangt.",
      },
    },
    success: {
      title: "Erfolg",
      description: "Thread erfolgreich aktualisiert",
    },
  },
  delete: {
    title: "Chat-Thread löschen",
    titleShort: "Thread löschen",
    description: "Einen Chat-Thread löschen",
    container: {
      title: "Thread löschen",
      description: "Thread dauerhaft entfernen",
    },
    id: {
      label: "Thread-ID",
      description: "Eindeutige Kennung für den zu löschenden Thread",
      placeholder: "Thread-ID eingeben...",
      helpText: "WARNUNG: Diese Aktion kann nicht rückgängig gemacht werden",
    },
    rootFolderId: {
      label: "Stammordner",
      description: "Stammordner des Threads (für Client-Routing verwendet)",
    },
    response: {
      userId: {
        content: "Besitzer",
      },
      title: {
        content: "Titel",
      },
      folderId: {
        content: "Ordner",
      },
      status: {
        content: "Status",
      },
      preview: {
        content: "Vorschau",
      },
      createdAt: {
        content: "Erstellt",
      },
      updatedAt: {
        content: "Aktualisiert",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Thread-ID angegeben",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein, um Threads zu löschen",
      },
      forbidden: {
        title: "Verboten",
        description: "Sie haben keine Berechtigung, diesen Thread zu löschen",
      },
      notFound: {
        title: "Thread nicht gefunden",
        description: "Der zu löschende Thread konnte nicht gefunden werden",
        detail: "Thread nicht gefunden: {{threadId}}",
      },
      server: {
        title: "Serverfehler",
        description: "Ein interner Serverfehler ist aufgetreten",
        detail: "Serverfehler: {{error}}",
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
        description:
          "Thread kann aufgrund bestehender Abhängigkeiten nicht gelöscht werden",
      },
    },
    success: {
      title: "Erfolg",
      description: "Thread erfolgreich gelöscht",
    },
  },
  widget: {
    screenshot: {
      capture: "Screenshot aufnehmen",
      capturing: "Wird aufgenommen...",
    },
  },
};
