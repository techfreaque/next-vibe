/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Cortex-Dateien prüfen",
    description:
      "Prüfe, welche Dateien du über die angegebenen Cortex-Pfade öffnen kannst.",
    paths: "Dateipfade",
    submit: "Dateien prüfen",
    available: "Verfügbar",
    unavailable: "Datei nicht verfügbar",
    success: {
      title: "Dateiprüfung abgeschlossen",
      description: "Cortex hat alle Pfade geprüft.",
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Pfad prüfen",
      },
      network: {
        title: "Offline",
        description: "Server nicht erreichbar",
      },
      unauthorized: {
        title: "Nicht eingeloggt",
        description: "Erst anmelden",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Darfst du nicht lesen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Nichts unter diesem Pfad",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen",
      },
      unknown: {
        title: "Fehler",
        description: "Etwas ist schiefgelaufen",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Konflikt",
        description: "Versionen stimmen nicht überein",
      },
    },
  },
};
