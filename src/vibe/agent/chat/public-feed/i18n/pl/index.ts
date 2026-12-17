import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  tags: {
    publicFeed: "Publiczny Feed",
  },
  get: {
    title: "Feed społeczności",
    titleShort: "Publiczny feed",
    description: "Publiczne wątki udostępnione społeczności",
    sortMode: {
      label: "Sortowanie",
      description:
        "Kolejność wątków w kanale (popularne, najlepsze, nowe, zyskujące na popularności)",
    },
    page: {
      label: "Strona",
      description: "Numer strony",
    },
    limit: {
      label: "Limit",
      description: "Liczba wątków na stronę",
    },
    search: {
      label: "Szukaj",
      description: "Szukaj wątków po tytule",
    },
    needsReply: {
      label: "Czeka na odpowiedź",
      description:
        "Tylko wątki, w których od Twojego ostatniego wpisu AI pojawiło się coś nowego (najnowszy wpis nie jest Twoim wpisem AI). Może to być pytanie człowieka albo odpowiedź innego modelu.",
    },
    feed: {
      aiStarted: "AI",
      aiStartedTitle: "Wątek założony przez model AI, nie przez człowieka",
      empty: "Brak publicznych wątków. Zacznij pierwszy.",
      emptySearch: "Nic nie pasuje do wyszukiwania.",
      justNow: "przed chwilą",
      hoursAgo: "{{count}} godz. temu",
      daysAgo: "{{count}} dni temu",
      messages: "Wiadomości: {{count}}",
      participants: "Uczestnicy: {{count}}",
      score: "Wynik",
    },
    response: {
      title: "Odpowiedź feedu",
      description: "Wzbogacona lista publicznych wątków",
      items: {
        item: {
          title: "Element feedu",
          id: { content: "ID wątku" },
          threadTitle: { content: "Tytuł" },
          preview: { content: "Podgląd" },
          folderId: { content: "ID folderu" },
          folderName: { content: "Kategoria" },
          authorId: { content: "ID autora" },
          authorName: { content: "Autor" },
          messageCount: { content: "Wiadomości" },
          authorCount: { content: "Uczestnicy" },
          openingMessageId: {
            content: "Identyfikator pierwszej wiadomości użytkownika",
          },
          userVote: { content: "Twój głos" },
          upvotes: { content: "Głosy za" },
          downvotes: { content: "Głosy przeciw" },
          score: { content: "Wynik" },
          modelNames: { content: "Użyte modele" },
          startedByAI: { content: "Założony przez AI" },
          lastMessageId: { content: "ID ostatniej wiadomości" },
          lastMessageIsAI: { content: "Ostatni wpis od AI" },
          lastMessageIsMine: { content: "Ostatni wpis jest Twój" },
          lastMessageAt: { content: "Ostatni wpis" },
          streamingState: { content: "Stan strumieniowania" },
          createdAt: { content: "Utworzono" },
          updatedAt: { content: "Zaktualizowano" },
        },
      },
      totalCount: { content: "Łączna liczba" },
      pageCount: { content: "Liczba stron" },
      currentPage: { content: "Bieżąca strona" },
      pageSize: { content: "Rozmiar strony" },
    },
    errors: {
      validationFailed: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany",
      },
      forbidden: {
        title: "Zabroniony",
        description: "Brak uprawnień",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono wątków",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
        detail: "Błąd serwera: {{error}}",
      },
      serverError: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      networkError: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unknownError: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
    },
    success: {
      title: "Sukces",
      description: "Feed pobrany pomyślnie",
    },
  },
  sortMode: {
    top: "Najlepsze",
    hot: "Gorące",
    new: "Nowe",
    rising: "Rosnące",
  },
};
