import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  get: {
    title: "Suchen",
    titleShort: "Dateien suchen",
    description:
      "Die Suche findet Dateien nach Namen, Chats nach Titel und Dokumente, Erinnerungen und Skills nach ihrem Text. Bei Uploads durchsucht sie auch die zugehörige Nachricht und den Text in unterstützten Dateien.",
    dynamicTitle: "Suche: {{query}}",
    status: {
      loading: "Suchen...",
      done: "Gefunden",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      query: {
        label: "Suche",
        description: "Wonach suchen",
      },
      path: {
        label: "In Ordner",
        description: "Nur hier suchen (Standard: überall)",
      },
      maxResults: {
        label: "Limit",
        description: "Wie viele Ergebnisse (Standard: 20)",
      },
    },
    submitButton: {
      label: "Suchen",
      loadingText: "Suche läuft...",
    },
    noResults: "Keine Ergebnisse gefunden",
    response: {
      coverage: { content: "In diesem Gespräch gelesen" },
      query: { content: "Gesucht" },
      results: {
        path: { content: "Pfad" },
        name: { content: "Name" },
        nodeType: { text: "Typ" },
        excerpt: { content: "Treffer" },
        score: { text: "Relevanz" },
        match: { text: "Treffer" },
        updatedAt: { content: "Aktualisiert" },
      },
      total: { text: "Gefunden" },
      complete: {
        text: "Vollständig",
        partial: "Es gibt weitere Treffer",
      },
      searchMode: { text: "Modus" },
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Suchtext prüfen",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      forbidden: { title: "Kein Zugriff", description: "Hier nicht suchbar" },
      notFound: {
        title: "Nicht gefunden",
        description: "Ordner existiert nicht",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: { title: "Konflikt", description: "Nochmal versuchen" },
    },
    success: {
      title: "Fertig",
      description: "Suche abgeschlossen",
    },
  },
};
