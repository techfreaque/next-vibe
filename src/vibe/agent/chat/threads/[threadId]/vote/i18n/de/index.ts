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
        "Ihre Bewertung: Hochbewerten, Runterbewerten oder Entfernen",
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
        content: "Ihre Bewertung",
      },
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Bewertungsdaten angegeben",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Verbindung zum Server nicht möglich",
      },
      unauthorized: {
        title: "Nicht autorisiert",
      },
      forbidden: {
        title: "Verboten",
        incognitoNotAllowed:
          "Inkognito-Threads können nicht auf dem Server aufgerufen werden",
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
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Bewertungskonflikt aufgetreten",
      },
    },
    success: {
      title: "Bewertung gespeichert",
      description: "Ihre Bewertung wurde erfolgreich gespeichert",
    },
  },
};
