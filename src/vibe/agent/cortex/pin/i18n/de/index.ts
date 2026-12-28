import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Eine Datei aus den Erinnerungen als Regel für alle Chats verwenden",
    titleShort: "Anheften",
    dynamicTitle: "{{path}} als Regel für alle Chats verwenden",
    unpinTitle: "{{path}} nicht mehr als Regel für alle Chats verwenden",
    description:
      "Lädt eine Datei aus den Erinnerungen als Regel in jedes Gespräch oder beendet das. Eine Kopfzeile in der Datei ist nicht nötig.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wird gespeichert...", done: "Gespeichert" },
    fields: {
      path: {
        label: "Datei",
        description: "Datei unter /memories",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "In jedes Gespräch laden",
        description:
          "An: Die Datei gilt als Regel in jedem Gespräch. Aus: Sie bleibt gespeichert, ist aber keine Regel mehr.",
      },
    },
    response: {
      path: { content: "Datei" },
      pinned: { text: "Angeheftet" },
      pinFits: { text: "Passt in den Prompt" },
      note: { content: "Hinweis zur Anheftung" },
    },
    submitButton: {
      label: "Speichern",
      loadingText: "Wird gespeichert...",
    },
    errors: {
      invalidPath: "Nur Dateien unter /memories lassen sich anheften.",
      validation: {
        title: "Ungültige Datei",
        description: "Dieser Pfad lässt sich nicht anheften",
      },
      network: {
        title: "Keine Verbindung",
        description:
          "Die Änderung wurde nicht gespeichert. Prüfe deine Verbindung.",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melde dich an, um deine Regeln zu ändern",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du kannst diese Datei nicht ändern",
      },
      notFound: {
        title: "Datei nicht gefunden",
        description: "Unter diesem Pfad gibt es keine Datei",
      },
      server: {
        title: "Nicht gespeichert",
        description: "Der Server konnte die Änderung nicht speichern",
      },
      unknown: {
        title: "Nicht gespeichert",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Die Datei wurde gleichzeitig geändert. Versuch es noch einmal.",
      },
    },
    success: {
      title: "Gespeichert",
      description: "Die Änderung gilt ab der nächsten Nachricht",
    },
  },
};
