import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "KI",
  tags: {
    files: "Dateien",
  },
  post: {
    title: "Signierte Dateilinks",
    description:
      "Kurzlebige Links zu Chat-Dateien für Mediaplayer und Downloads, die deine Anmeldung nicht mitsenden können.",
    container: {
      title: "Signierte Dateilinks",
      description:
        "Kurzlebige Links zu Chat-Dateien für Mediaplayer und Downloads, die deine Anmeldung nicht mitsenden können.",
    },
    paths: {
      label: "Dateipfade",
      description: "Speicherpfade der Chat-Dateien auf der Seite.",
    },
    response: {
      urls: "Signierte Links",
    },
    success: {
      title: "Links bereit",
      description: "Jeder Link gilt eine Stunde.",
    },
    errors: {
      validation: {
        title: "Ungültige Anfrage",
        description: "Sende 1 bis 50 Dateipfade.",
      },
      network: {
        title: "Verbindung verloren",
        description: "Prüfe deine Verbindung und versuche es erneut.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Lade die Seite neu und versuche es erneut.",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Diese Dateien darfst du nicht öffnen.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Diese Dateien gibt es nicht mehr.",
      },
      server: {
        title: "Serverfehler",
        description:
          "Die Links konnten nicht erstellt werden. Versuche es erneut.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Etwas ist schiefgelaufen. Versuche es erneut.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere zuerst deine Änderungen.",
      },
      conflict: {
        title: "Konflikt",
        description: "Lade die Seite neu und versuche es erneut.",
      },
    },
  },
};
