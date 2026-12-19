import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Threads",
  },
  patch: {
    title: "Thread umbenennen",
    titleShort: "Umbenennen",
    description: "Titel und Vorschau eines Chat-Threads ändern",
    container: {
      title: "Thread umbenennen",
      description: "Neuen Titel oder Vorschautext für den Thread festlegen",
    },
    threadId: {
      label: "Thread-ID",
      description: "ID des umzubenennenden Threads",
    },
    threadTitle: {
      label: "Titel",
      description: "Neuer Titel für den Thread",
      placeholder: "Thread-Titel eingeben...",
    },
    preview: {
      label: "Vorschau",
      description: "Kurze Beschreibung oder Vorschautext für den Thread",
      placeholder: "Vorschautext eingeben...",
    },
    userRequested: {
      label: "Titel vom Nutzer gewünscht",
      description:
        "Nur auf true setzen, wenn der Nutzer in diesem Chat ausdrücklich diesen Titel verlangt oder den Thread so benannt hat. Der Titel bleibt dann, bis der Nutzer etwas anderes sagt. Bei selbst gewählten Titeln weglassen.",
    },
    response: {
      threadId: {
        content: "Thread-ID",
      },
      title: {
        content: "Titel",
      },
      preview: {
        content: "Vorschau",
      },
      updatedAt: {
        content: "Aktualisiert am",
      },
      note: {
        content: "Hinweis",
      },
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description:
          "Prüfen Sie, ob die Thread-ID eine gültige UUID ist und mindestens ein Feld angegeben wurde",
        noActiveThread: "Kein aktiver Thread im Stream-Kontext",
        folderUnresolved: "Ordner des Threads konnte nicht ermittelt werden",
        titleRequired:
          "Diese Unterhaltung hat noch keinen Titel. Gib einen Titel an.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melden Sie sich an, um Threads umzubenennen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Sie haben keine Berechtigung, diesen Thread umzubenennen",
      },
      notFound: {
        title: "Thread nicht gefunden",
        description: "Kein Thread mit dieser ID vorhanden",
        detail: "Thread nicht gefunden: {{threadId}}",
      },
      server: {
        title: "Serverfehler",
        description: "Thread konnte nicht umbenannt werden",
        detail: "Serverfehler: {{error}}",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es gibt ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Der Thread wurde von jemand anderem geändert",
        titleSetByUser:
          "Diesen Titel hat der Nutzer festgelegt. Behalte ihn. Umbenennen nur, wenn der Nutzer einen neuen Titel verlangt, dann userRequested auf true setzen.",
      },
    },
    unchanged: {
      kept: "Nichts geändert: Es kam weder ein neuer Titel noch ein neuer Vorschautext. Der Titel bleibt „{{title}}“.",
      untitled:
        "Nichts geändert: Es kam kein Titel, und diese Unterhaltung hat noch keinen.",
    },
    success: {
      title: "Thread umbenannt",
      description: "Titel und Vorschau des Threads wurden aktualisiert",
    },
    backButton: {
      label: "Abbrechen",
    },
    submitButton: {
      label: "Speichern",
      loadingText: "Wird gespeichert...",
    },
    dynamicTitle: "Thread umbenennen: {{title}}",
  },
};
