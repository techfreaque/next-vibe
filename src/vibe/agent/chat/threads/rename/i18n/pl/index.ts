import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Wątki",
  },
  patch: {
    title: "Zmień nazwę wątku",
    titleShort: "Zmień nazwę",
    description: "Zaktualizuj tytuł i podgląd wątku czatu",
    container: {
      title: "Zmień nazwę wątku",
      description: "Ustaw nowy tytuł lub tekst podglądu dla wątku",
    },
    threadId: {
      label: "ID wątku",
      description: "ID wątku do zmiany nazwy",
    },
    threadTitle: {
      label: "Tytuł",
      description: "Nowy tytuł wątku",
      placeholder: "Wpisz tytuł wątku...",
    },
    preview: {
      label: "Podgląd",
      description: "Krótki opis lub tekst podglądu wątku",
      placeholder: "Wpisz tekst podglądu...",
    },
    userRequested: {
      label: "Tytuł na prośbę użytkownika",
      description:
        "Ustaw true, jeśli użytkownik poprosił o ten tytuł lub podał stałą regułę, która ma teraz zastosowanie. Pomiń to pole, jeśli tytuł wybierasz samodzielnie.",
    },
    response: {
      threadId: {
        content: "ID wątku",
      },
      title: {
        content: "Tytuł",
      },
      preview: {
        content: "Podgląd",
      },
      updatedAt: {
        content: "Zaktualizowano",
      },
      note: {
        content: "Uwaga",
      },
    },
    errors: {
      validation: {
        title: "Nieprawidłowe dane",
        description:
          "Sprawdź, czy ID wątku jest poprawnym UUID i czy podano co najmniej jedno pole",
        noActiveThread: "Brak aktywnego wątku w kontekście strumienia",
        folderUnresolved: "Nie udało się ustalić folderu wątku",
        titleRequired: "Ta rozmowa nie ma jeszcze tytułu. Podaj tytuł.",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby zmieniać nazwy wątków",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do zmiany nazwy tego wątku",
      },
      notFound: {
        title: "Wątek nie znaleziony",
        description: "Nie istnieje wątek o tym ID",
        detail: "Nie znaleziono wątku: {{threadId}}",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zmienić nazwy wątku",
        detail: "Błąd serwera: {{error}}",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Coś poszło nie tak",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wątek został zmodyfikowany przez kogoś innego",
        titleSetByUser:
          "Ten tytuł wybrał użytkownik. Zmień go tylko na jego prośbę lub zgodnie z jego stałą regułą. Wtedy ustaw userRequested na true.",
      },
    },
    unchanged: {
      kept: "Nic się nie zmieniło: nie przyszedł nowy tytuł ani nowy tekst podglądu. Tytuł zostaje: „{{title}}”.",
      untitled:
        "Nic się nie zmieniło: nie przyszedł żaden tytuł, a ta rozmowa jeszcze go nie ma.",
    },
    success: {
      title: "Wątek przemianowany",
      description: "Tytuł i podgląd wątku zostały zaktualizowane",
    },
    backButton: {
      label: "Anuluj",
    },
    submitButton: {
      label: "Zapisz",
      loadingText: "Zapisywanie...",
    },
    dynamicTitle: "Zmień nazwę wątku: {{title}}",
  },
};
