import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    messages: "Wiadomości",
  },
  threadVote: {
    cast: "Zagłosuj na wątek",
    read: "Sprawdź głosy na wątek",
    up: "Zagłosuj za wątkiem",
    down: "Zagłosuj przeciw wątkowi",
    score: "Głosy na wątek",
    combinedScore: "Głosy na wątek + głosy na wiadomości",
    signIn: "Zaloguj się, aby głosować na wątki",
    notFound: "Nie znaleziono wątku",
  },
  post: {
    threadId: {
      label: "ID wątku",
    },
    vote: {
      label: "Głos",
      description: "Twój głos: za, przeciw lub usuń",
      options: {
        upvote: "Za",
        downvote: "Przeciw",
        remove: "Usuń głos",
      },
    },
    response: {
      upvotes: {
        content: "Głosy za",
      },
      downvotes: {
        content: "Głosy przeciw",
      },
      userVote: {
        content: "Twój głos",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podano nieprawidłowe dane głosowania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Brak autoryzacji",
      },
      forbidden: {
        title: "Brak dostępu",
        incognitoNotAllowed: "Wątki incognito nie są zapisywane na serwerze",
      },
      notFound: {
        title: "Nie znaleziono",
      },
      server: {
        title: "Błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Głosy właśnie się zmieniły. Odśwież i spróbuj ponownie.",
      },
    },
    success: {
      title: "Głos zapisany",
      description: "Twój głos jest zapisany",
    },
  },
};
