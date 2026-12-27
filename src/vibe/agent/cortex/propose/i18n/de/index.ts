import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Änderungen vorschlagen",
    titleShort: "Vorschlag",
    description:
      "Zeigt dem Nutzer, welche Dateien du ändern, verschieben oder löschen willst, bevor du es tust. Nötig, um Dateien zu löschen oder zu verschieben, die der Nutzer nicht genannt hat, oder um mehr als fünf davon zu ändern. Nach seiner Bestätigung machst du die Änderungen mit den üblichen Tools.",
    dynamicTitle: "Bestätigt: {{count}} Dateien",
    plannedTitle: "{{count}} Dateien ändern",
    status: { loading: "Wartet...", done: "Bestätigt" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Dateien",
        description:
          "Jede Datei, die du ändern, verschieben oder löschen willst, mit vollem Pfad und in wenigen Worten, was mit ihr passiert. Neue Dateien brauchen keine Bestätigung.",
      },
    },
    submitButton: { label: "Bestätigen", loadingText: "Wird gespeichert..." },
    response: {
      approved: { content: "Bestätigte Dateien" },
      note: {
        content: "Hinweis",
        text: "Der Nutzer hat diese Dateien bestätigt. Mach die Änderungen jetzt.",
      },
    },
    action: { change: "Ändern", delete: "Löschen", move: "Verschieben" },
    notConfirmed:
      "Nur der Nutzer kann diese Liste bestätigen. Es wurde nichts geändert. Hat dir ein anderer Assistent die Aufgabe gegeben, schließe mit der Liste der Dateien und Änderungen ab, damit er sie im Chat des Nutzers vorschlagen kann.",
    errors: {
      validation: {
        title: "Liste prüfen",
        description: "Die Dateiliste fehlt oder ist ungültig.",
      },
      network: {
        title: "Offline",
        description: "Der Server ist nicht erreichbar.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich zuerst an.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Das geht hier nicht.",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Die Datei gibt es nicht.",
      },
      server: {
        title: "Serverfehler",
        description: "Da ist etwas schiefgegangen. Versuch es noch einmal.",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgegangen." },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf sie zuerst.",
      },
      conflict: {
        title: "Konflikt",
        description: "Die Dateien haben sich inzwischen geändert.",
      },
    },
    success: {
      title: "Bestätigt",
      description: "Der Assistent darf diese Änderungen machen.",
    },
  },
};
