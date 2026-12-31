import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Was der letzte Gedächtnislauf getan hat",
    titleShort: "Letzter Gedächtnislauf",
    description:
      "Was die KI zuletzt gelesen und an deinen Erinnerungen geändert hat. Alles lässt sich zurücknehmen.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wird geladen...", done: "Geladen" },
    response: { last: { content: "Letzter Lauf" } },
    none: "Noch kein Gedächtnislauf hat etwas gelesen.",
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      forbidden: {
        title: "Verboten",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      server: {
        title: "Serverfehler",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
      conflict: {
        title: "Konflikt",
        description: "Der letzte Gedächtnislauf ließ sich nicht laden.",
      },
    },
    success: {
      title: "Geladen",
      description:
        "Was die KI zuletzt gelesen und an deinen Erinnerungen geändert hat. Alles lässt sich zurücknehmen.",
    },
  },
  post: {
    title: "Erinnerungen aufräumen",
    titleShort: "Gedächtnislauf",
    description:
      "Liest, was in den Chats und Dateien der Person neu ist, und bringt ihre Erinnerungen auf den neuesten Stand. Läuft als ihre nächtliche Aufgabe.",
    favoriteId: "Favorit mit dem Modell",
    subFolderId: "Ordner für die Chats des Laufs",
    text: "Was der Lauf berichtet",
    creditCost: "Verbrauchte Credits",
    memoryRun: "Was gelesen und geändert wurde",
    failed: "Der Gedächtnislauf wurde nicht fertig.",
    taskOnly:
      "Ein Gedächtnislauf startet nur über seine Aufgabe: nach Zeitplan oder wenn du die Aufgabe selbst ausführst.",
    done: "Gedächtnislauf fertig",
  },
};
