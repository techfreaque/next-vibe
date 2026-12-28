import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  post: {
    title: "Sucheinträge aufräumen",
    titleShort: "Aufräumen",
    description:
      "Cortex-Sucheinträge zählen oder entfernen, deren Chat, Datei, Skill oder Aufgabe es nicht mehr gibt.",
    status: { loading: "Läuft...", done: "Fertig" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Nur zählen",
        description:
          "Zeigt, was wegfallen würde, und ändert nichts. Zum Entfernen ausschalten.",
      },
    },
    submitButton: { label: "Starten", loadingText: "Läuft..." },
    response: {
      done: "Entfernt",
      counted: "Gezählt, nichts entfernt",
      chats: "Gelöschte Chats",
      uploads: "Gelöschte Dateien",
      results: "Gelöschte Such- und Generierungsnachrichten",
      skills: "Gelöschte Skills",
      tasks: "Gelöschte Aufgaben",
      renamed: "Auf den heutigen Chatnamen umgestellt",
      earlierNames: "Doppelte unter früherem Namen",
      unsure: "Bleiben: unklar oder noch gebraucht",
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Ungültige Anfrage",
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
        title: "Nur für Admins",
        description: "Adminrechte nötig",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Ressource nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Embedding-Dienst fehlgeschlagen",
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
        title: "Läuft bereits",
        description: "Es läuft bereits ein Aufräumen",
      },
    },
    success: {
      title: "Fertig",
      description:
        "Cortex-Sucheinträge zählen oder entfernen, deren Chat, Datei, Skill oder Aufgabe es nicht mehr gibt.",
    },
  },
};
