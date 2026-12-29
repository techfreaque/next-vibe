import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  post: {
    title: "Porządkowanie wpisów wyszukiwania",
    titleShort: "Porządki",
    description:
      "Liczy lub usuwa wpisy wyszukiwania Cortex, których czat, plik, skill albo zadanie już nie istnieje.",
    status: { loading: "W toku...", done: "Gotowe" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "Tylko policz",
        description:
          "Pokazuje, co zostałoby usunięte, i niczego nie zmienia. Wyłącz, aby usunąć.",
      },
    },
    submitButton: { label: "Start", loadingText: "W toku..." },
    response: {
      done: "Usunięto",
      counted: "Policzono, niczego nie usunięto",
      chats: "Usunięte czaty",
      uploads: "Usunięte pliki",
      results: "Usunięte wiadomości wyszukiwania i generowania",
      skills: "Usunięte skille",
      tasks: "Usunięte zadania",
      renamed: "Przeniesione pod obecną nazwę czatu",
      earlierNames: "Duplikaty pod dawną nazwą",
      unsure: "Pozostają: niepewne lub nadal potrzebne",
    },
    errors: {
      validation: {
        title: "Błędne dane",
        description: "Nieprawidłowe żądanie",
      },
      network: {
        title: "Offline",
        description: "Brak połączenia z serwerem",
      },
      unauthorized: {
        title: "Niezalogowany",
        description: "Najpierw się zaloguj",
      },
      forbidden: {
        title: "Tylko admin",
        description: "Wymagane uprawnienia admina",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasób nie istnieje",
      },
      server: {
        title: "Błąd serwera",
        description: "Usługa embeddingów zawiodła",
      },
      unknown: {
        title: "Błąd",
        description: "Coś poszło nie tak",
      },
      unsavedChanges: {
        title: "Niezapisane",
        description: "Najpierw zapisz lub odrzuć",
      },
      conflict: {
        title: "Już działa",
        description: "Porządkowanie już trwa",
      },
    },
    success: {
      title: "Gotowe",
      description:
        "Liczy lub usuwa wpisy wyszukiwania Cortex, których czat, plik, skill albo zadanie już nie istnieje.",
    },
  },
};
