import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cortex-Pfad schuetzen",
    titleShort: "Schuetzen",
    dynamicTitle: "Schuetzen: {{path}}",
    description:
      "KI-Schreibschutz fuer eine Cortex-Datei oder einen Ordner festlegen. Geschuetzte Pfade blockieren KI-Aenderungen oder erfordern eine Bestaetigung im Chat.",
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
          "Kein Schutz erlaubt KI-Bearbeitungen. Bestaetigen verlangt Freigabe im Chat. Blockiert verhindert alle KI-Bearbeitungen.",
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
      none: "Ungeschuetzt",
      confirm: "Im Chat bestaetigen",
      block: "Fuer KI gesperrt",
    },
    submitButton: {
      label: "Schutz speichern",
      loadingText: "Wird gespeichert...",
    },
    errors: {
      aiForbidden:
        "KI-Tools duerfen den Cortex-Schutz nicht aendern. Nur die nutzende Person kann den Schutz anpassen.",
      invalidPath:
        "Nur Dateien und Ordner unter /memories oder /documents koennen geschuetzt werden.",
      validation: {
        title: "Validierungsfehler",
        description: "Ungueltiger Pfad oder Schutzmodus",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkfehler beim Aktualisieren des Schutzes",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Bitte anmelden, um den Cortex-Schutz zu aendern",
      },
      forbidden: {
        title: "Verboten",
        description: "Du kannst den Schutz fuer diesen Pfad nicht aendern",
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
        title: "Ungespeicherte Aenderungen",
        description: "Du hast ungespeicherte Aenderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt beim Aktualisieren des Schutzes",
      },
    },
    success: {
      title: "Schutz aktualisiert",
      description: "Der KI-Schreibschutz fuer diesen Pfad wurde aktualisiert",
    },
  },
};
