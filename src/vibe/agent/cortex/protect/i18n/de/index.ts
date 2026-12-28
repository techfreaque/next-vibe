import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cortex-Pfad schützen",
    titleShort: "Schützen",
    dynamicTitle: "Schützen: {{path}}",
    description:
      "KI-Schreibschutz für eine Cortex-Datei oder einen Ordner festlegen. Geschützte Pfade blockieren KI-Änderungen oder erfordern eine Bestätigung im Chat.",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "Schutz wird aktualisiert...",
      done: "Schutz aktualisiert",
    },
    fields: {
      path: {
        label: "Pfad",
        description:
          "Cortex-Datei- oder Ordnerpfad (unter /memories oder /documents)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "Schutzmodus",
        description:
          "„Ungeschützt“ erlaubt KI-Änderungen. Bei „Bestätigen“ muss jede Änderung im Chat freigegeben werden. „Gesperrt“ verhindert KI-Änderungen.",
      },
    },
    response: {
      path: {
        content: "Pfad",
      },
      protectionMode: {
        text: "Schutz",
      },
    },
    modes: {
      none: "Ungeschützt",
      confirm: "Bestätigen",
      block: "Gesperrt",
    },
    submitButton: {
      label: "Schutz speichern",
      loadingText: "Wird gespeichert...",
    },
    errors: {
      invalidPath:
        "Nur Dateien und Ordner unter /memories oder /documents können geschützt werden.",
      validation: {
        title: "Validierungsfehler",
        description: "Ungültiger Pfad oder Schutzmodus",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler beim Aktualisieren des Schutzes",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Bitte anmelden, um den Cortex-Schutz zu ändern",
      },
      forbidden: {
        title: "Verboten",
        description: "Du kannst den Schutz für diesen Pfad nicht ändern",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Pfad nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Schutz konnte nicht aktualisiert werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Du hast ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt beim Aktualisieren des Schutzes",
      },
    },
    success: {
      title: "Schutz aktualisiert",
      description: "Der KI-Schreibschutz für diesen Pfad wurde aktualisiert",
    },
  },
};
