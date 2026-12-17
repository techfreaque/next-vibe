import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Nachrichten",
  },
  threadVote: {
    cast: "Über den Thread abstimmen",
    read: "Thread-Stimmen anzeigen",
    up: "Thread positiv bewerten",
    down: "Thread negativ bewerten",
    score: "Thread-Stimmen",
    combinedScore: "Thread-Stimmen + Stimmen für Nachrichten",
    signIn: "Melde dich an, um über Threads abzustimmen",
    notFound: "Thread nicht gefunden",
  },
  post: {
    threadId: {
      label: "Thread-ID",
    },
    vote: {
      label: "Bewertung",
      description:
        "Deine Bewertung: hochbewerten, runterbewerten oder entfernen",
      options: {
        upvote: "Hochbewerten",
        downvote: "Runterbewerten",
        remove: "Bewertung entfernen",
      },
    },
    response: {
      upvotes: {
        content: "Hochbewertungen",
      },
      downvotes: {
        content: "Runterbewertungen",
      },
      userVote: {
        content: "Deine Bewertung",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Die Bewertung ist ungültig",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unauthorized: {
        title: "Nicht angemeldet",
      },
      forbidden: {
        title: "Kein Zugriff",
        incognitoNotAllowed: "Inkognito-Threads liegen nicht auf dem Server",
      },
      notFound: {
        title: "Nicht gefunden",
      },
      server: {
        title: "Serverfehler",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description:
          "Die Bewertung hat sich gerade geändert. Lade neu und versuch es noch einmal.",
      },
    },
    success: {
      title: "Bewertung gespeichert",
      description: "Deine Bewertung ist gespeichert",
    },
  },
};
