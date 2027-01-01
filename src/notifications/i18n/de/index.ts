import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Benachrichtigungen",
  tags: {
    notifications: "benachrichtigungen",
    list: "liste",
    unread: "ungelesen",
    read: "gelesen",
  },
  enums: {
    type: {
      paymentRunApproval: "Zahlungslauf freigeben",
      taskComplete: "Aufgabe erledigt",
      taskFailed: "Aufgabe fehlgeschlagen",
      earning: "Verdienst",
      dreamerResult: "Dreamer-Ergebnis",
      creditLow: "Guthaben knapp",
      system: "System",
      contractNotice: "Kündigungsfrist läuft",
      contractEnding: "Vertrag endet",
      waitsForApproval: "Wartet auf Freigabe",
      paymentRunReturned: "Zahlungslauf zurückgegeben",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "Prüfe Beträge und Konten und gib ihn dann frei oder zurück.",
      title: "Zahlungslauf {{name}} wartet auf dich",
    },
    taskComplete: {
      title: "{{name}} ist fertig",
      body: "Deine Hintergrundaufgabe ist durch. Ergebnis öffnen.",
    },
    taskFailed: {
      title: "{{name}} ist fehlgeschlagen",
      body: "Deine Hintergrundaufgabe ist auf einen Fehler gelaufen. Öffnen, um die Ursache zu sehen.",
    },
    earning: {
      title: "{{amount}} Credits verdient",
      body: "Provision für die Zahlung deiner Empfehlung vom {{date}}. Jetzt nutzbar.",
    },
    dreamerResult: {
      title: "{{name}} hat ein Ergebnis",
      body: "Dein Dreamer-Lauf ist abgeschlossen.",
    },
    creditLow: {
      title: "Guthaben wird knapp",
      body: "Noch {{amount}} Credits. Lade auf, bevor dein nächster Lauf stehen bleibt.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: Kündigungsfrist läuft ab",
      body: "Noch {{amount}} Tage, um zu kündigen, nachzuverhandeln oder die Verlängerung laufen zu lassen.",
    },
    contractEnding: {
      title: "{{name}} endet bald",
      body: "Die Kündigungsfrist ist vorbei. Der Vertrag endet in {{amount}} Tagen.",
    },
    waitsForApproval: {
      title: "{{name}} wartet auf dein OK",
      body: "Ein Lauf im Hintergrund will ein Werkzeug benutzen. Öffne den Chat und erlaube es oder lehne ab.",
    },
    fallbackTaskName: "Hintergrundaufgabe",
    paymentRunReturned: {
      title: "Zahlungslauf {{name}} kam zurück",
      body: "Ändere, was nötig ist, und gib ihn wieder zur Freigabe. {{note}}",
    },
  },
  list: {
    get: {
      title: "Benachrichtigungen",
      titleShort: "Benachrichtigungen",
      description:
        "Hinweise zu deiner Arbeit und deinem Konto. Die neuesten ungelesenen stehen oben.",
      emptyTitle: "Keine Benachrichtigungen",
      emptyHint: "Neue Hinweise findest du hier.",
      markAllRead: "Alle als gelesen markieren",
      unread: "Ungelesen",
      search: "Benachrichtigungen suchen",
      status: "Lesestatus",
      inboxUnread: "Ungelesen im ganzen Posteingang",
      group: "Art der Benachrichtigung",
      teamUnread: "Ungelesene Teamarbeit",
      team: "Teamarbeit",
      technical: "Technische Meldungen",
      markAllConfirm:
        "Willst du alle Benachrichtigungen in deinem Posteingang als gelesen markieren, auch außerhalb dieser Ansicht?",
      cancel: "Abbrechen",
      markedAll: "Alle Benachrichtigungen sind als gelesen markiert",
      response: {
        notifications: {
          id: "ID",
          type: "Typ",
          title: "Titel",
          body: "Nachricht",
          link: "Link",
          read: "Lesestatus",
          readState: "Gelesen",
          createdAt: "Eingegangen",
        },
        unreadCount: "Ungelesen",
      },
    },
  },
  record: {
    title: "Benachrichtigung",
    description: "Lies den Hinweis und öffne den verknüpften Eintrag.",
    openResult: "Verknüpften Eintrag öffnen",
    openContract: "Vertrag öffnen",
  },
  unreadCount: {
    get: {
      title: "Anzahl ungelesener Benachrichtigungen",
      titleShort: "Ungelesen",
      description: "Wie viele Benachrichtigungen du noch nicht geöffnet hast.",
      response: {
        unreadCount: "Ungelesene Benachrichtigungen",
      },
    },
  },
  read: {
    post: {
      title: "Benachrichtigungen als gelesen markieren",
      titleShort: "Als gelesen markieren",
      description:
        "Eine oder alle Benachrichtigungen als gelesen markieren. Sende eine ID oder all=true.",
      id: {
        label: "Benachrichtigungs-ID",
        description: "Die Benachrichtigung, die als gelesen gelten soll",
      },
      all: {
        label: "Alles als gelesen markieren",
        description: "Die ganze Ungelesen-Liste leeren",
      },
      response: {
        updatedCount: "Als gelesen markiert",
      },
      submit: {
        label: "Als gelesen markieren",
        loading: "Wird aktualisiert...",
      },
    },
  },
  bell: {
    label: "Benachrichtigungen",
    empty: "Alles erledigt. Nichts offen.",
    markAllRead: "Alle gelesen",
    viewAll: "Alle anzeigen",
    loading: "Lädt...",
    unreadBadge: "{{count}} ungelesene Benachrichtigungen",
  },
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Sende eine Benachrichtigungs-ID oder all=true",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkverbindung fehlgeschlagen",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Melde dich an, um deine Benachrichtigungen zu sehen",
    },
    forbidden: {
      title: "Verboten",
      description: "Zugriff verweigert",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Benachrichtigung nicht gefunden",
    },
    serverError: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
      detail: "Bei uns ist etwas schiefgelaufen: {{error}}",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Du hast ungespeicherte Änderungen",
    },
    conflict: {
      title: "Konflikt",
      description: "Konflikt beim Benachrichtigungsstatus",
    },
    idOrAllRequired: "Sende eine Benachrichtigungs-ID oder all=true.",
  },
  success: {
    title: "Erfolg",
    description: "Vorgang erfolgreich abgeschlossen",
  },
};
