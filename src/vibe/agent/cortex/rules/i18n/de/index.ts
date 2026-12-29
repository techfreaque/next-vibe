import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Aktive Regeln",
    titleShort: "Aktive Regeln",
    description:
      "Welche angehefteten Dateien ein Gespräch wirklich geladen hat, laut Aufzeichnung der letzten Nachricht. Ohne Gespräch: was die nächste Nachricht lädt.",
    tags: { cortex: "Cortex" },
    status: { loading: "Regeln werden geprüft...", done: "Regeln geprüft" },
    fields: {
      threadId: {
        label: "Gespräch",
        description:
          "ID des Gesprächs. Leer lassen, um zu sehen, was ein neues Gespräch lädt.",
      },
    },
    state: {
      sent: "Diese Regeln waren in der Anfrage enthalten.",
      next: "Für dieses Gespräch ist noch nichts aufgezeichnet. Das lädt die nächste Nachricht.",
      upcoming: "Das lädt die nächste Nachricht.",
      changed:
        "Deine angehefteten Dateien haben sich seitdem geändert. Ab der nächsten Nachricht gilt der neue Stand.",
      none: "Keine Regeln. Hefte in Cortex eine Datei an, damit jedes Gespräch sie lädt.",
      ruleChanged: "Seitdem geändert",
    },
    response: {
      recordedAt: { content: "Aufgezeichnet" },
      fromRecord: { text: "Aus der Aufzeichnung" },
      changed: { text: "Seitdem geändert" },
      note: { content: "Hinweis" },
      path: { content: "Datei" },
      fits: { text: "Vollständig geladen" },
      chars: { content: "Zeichen" },
    },
    submitButton: {
      label: "Anzeigen",
      loadingText: "Regeln werden geprüft...",
    },
    errors: {
      validation: {
        title: "Ungültiges Gespräch",
        description: "Das ist keine Gesprächs-ID",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Verbindung und versuch es noch einmal",
      },
      unauthorized: {
        title: "Bitte anmelden",
        description: "Melde dich an, um deine Regeln zu sehen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Du kannst diese Regeln nicht sehen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Dieses Gespräch gibt es nicht",
      },
      server: {
        title: "Nicht geladen",
        description: "Der Server konnte die Regeln nicht laden",
      },
      unknown: {
        title: "Nicht geladen",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Speichere oder verwirf zuerst deine Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Versuch es noch einmal",
      },
    },
    success: {
      title: "Regeln geladen",
      description: "Das sind die Regeln dieses Gesprächs",
    },
  },
};
