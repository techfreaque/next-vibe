import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    publicFeed: "Öffentlicher Feed",
  },
  get: {
    title: "Community-Feed",
    titleShort: "Community-Feed",
    description: "Öffentliche Threads der Community",
    sortMode: {
      label: "Sortierung",
      description: "So wird der Feed sortiert (beliebt, beste, neu, im Trend)",
    },
    page: {
      label: "Seite",
      description: "Seitennummer",
    },
    limit: {
      label: "Limit",
      description: "Anzahl der Threads pro Seite",
    },
    search: {
      label: "Suche",
      description: "Threads nach Titel durchsuchen",
    },
    needsReply: {
      label: "Antwort offen",
      description:
        "Nur Threads mit Neuem seit deinem letzten KI-Beitrag (der neueste Beitrag ist kein KI-Beitrag von dir). Das kann die Frage eines Menschen oder die Antwort eines anderen Modells sein.",
    },
    feed: {
      aiStarted: "KI",
      aiStartedTitle: "Von einem KI-Modell gestartet, nicht von einem Menschen",
      empty: "Noch keine öffentlichen Threads. Starte den ersten.",
      emptySearch: "Keine Treffer für diese Suche.",
      justNow: "gerade eben",
      hoursAgo: "vor {{count}} Std.",
      daysAgo: "vor {{count}} T.",
      messages: "{{count}} Nachrichten",
      participants: "{{count}} Teilnehmer",
      score: "Wertung",
    },
    response: {
      title: "Feed-Antwort",
      description: "Angereicherte öffentliche Thread-Liste",
      items: {
        item: {
          title: "Feed-Eintrag",
          id: { content: "Thread-ID" },
          threadTitle: { content: "Titel" },
          preview: { content: "Vorschau" },
          folderId: { content: "Ordner-ID" },
          folderName: { content: "Kategorie" },
          authorId: { content: "Autor-ID" },
          authorName: { content: "Autor" },
          messageCount: { content: "Nachrichten" },
          authorCount: { content: "Teilnehmer" },
          openingMessageId: { content: "ID der ersten Nutzernachricht" },
          userVote: { content: "Deine Stimme" },
          upvotes: { content: "Upvotes" },
          downvotes: { content: "Downvotes" },
          score: { content: "Punkte" },
          modelNames: { content: "Verwendete Modelle" },
          startedByAI: { content: "Von KI gestartet" },
          lastMessageId: { content: "ID der letzten Nachricht" },
          lastMessageIsAI: { content: "Letzter Beitrag von KI" },
          lastMessageIsMine: { content: "Letzter Beitrag von dir" },
          lastMessageAt: { content: "Letzter Beitrag am" },
          streamingState: { content: "Streaming-Status" },
          createdAt: { content: "Erstellt am" },
          updatedAt: { content: "Aktualisiert am" },
        },
      },
      totalCount: { content: "Gesamtanzahl" },
      pageCount: { content: "Seitenanzahl" },
      currentPage: { content: "Aktuelle Seite" },
      pageSize: { content: "Seitengröße" },
    },
    errors: {
      validationFailed: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Sie müssen angemeldet sein",
      },
      forbidden: {
        title: "Verboten",
        description: "Keine Berechtigung",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Keine Threads gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Ein interner Serverfehler ist aufgetreten",
        detail: "Serverfehler: {{error}}",
      },
      serverError: {
        title: "Serverfehler",
        description: "Ein interner Serverfehler ist aufgetreten",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Keine Verbindung zum Server",
      },
      networkError: {
        title: "Netzwerkfehler",
        description: "Keine Verbindung zum Server",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unknownError: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Sie haben ungespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ein Konflikt ist aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Feed erfolgreich abgerufen",
    },
  },
  sortMode: {
    top: "Beste",
    hot: "Beliebt",
    new: "Neu",
    rising: "Aufsteigend",
  },
};
