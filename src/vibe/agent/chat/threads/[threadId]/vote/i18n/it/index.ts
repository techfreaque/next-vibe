import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Messaggi",
  },
  threadVote: {
    cast: "Vota la discussione",
    read: "Visualizza i voti della discussione",
    up: "Vota a favore della discussione",
    down: "Vota contro la discussione",
    score: "Voti della discussione",
    combinedScore: "Voti della discussione + voti dei messaggi",
    signIn: "Accedi per votare le discussioni",
    notFound: "Discussione non trovata",
  },
  post: {
    threadId: {
      label: "File ID",
    },
    vote: {
      label: "Votazioni",
      description: "Votazione: revoca, revoca o rimozione",
      options: {
        upvote: "Votazioni",
        downvote: "Votazioni",
        remove: "Rimuovere Vote",
      },
    },
    response: {
      upvotes: {
        content: "Votazioni",
      },
      downvotes: {
        content: "Giù",
      },
      userVote: {
        content: "Votazioni",
      },
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Dati di voto non validi forniti",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
      },
      forbidden: {
        title: "Accesso negato",
        incognitoNotAllowed:
          "I filetti incisivi non possono essere accessibili sul server",
      },
      notFound: {
        title: "Non trovato",
      },
      server: {
        title: "Errore del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto di voti",
      },
    },
    success: {
      title: "Voto registrato",
      description: "Il vostro voto è stato registrato con successo",
    },
  },
};
