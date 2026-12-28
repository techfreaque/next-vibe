import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Zobacz",
      count: "Policz",
      fill: "Dodaj",
      stop: "Zatrzymaj",
    },
  },
  post: {
    title: "Uzupełnij wyszukiwarkę",
    titleShort: "Uzupełnij",
    description:
      "Znajduje czaty, pliki, wyszukiwania i skille, których wyszukiwarka Cortex jeszcze nie zna, podaje koszt i je dodaje.",
    status: { loading: "W toku...", done: "Gotowe" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Najpierw policz. W tle przybywa około 100 wpisów na minutę, a postęp widać tutaj. Zatrzymany proces rusza od miejsca, w którym stanął.",
    },
    fields: {
      action: {
        label: "Co zrobić",
        description:
          "Zobacz ostatni przebieg, policz braki, dodaj je albo zatrzymaj proces.",
      },
      maxCostUsd: {
        label: "Limit kosztów w USD",
        description:
          "Proces zatrzyma się, zanim wyda więcej. Liczy się też to, co już wydał.",
      },
      force: {
        label: "Zbuduj wszystko od nowa",
        description:
          "Najpierw usuwa wszystkie wektory, potem liczy je od nowa. Tylko po zmianie modelu embeddingów.",
      },
    },
    submitButton: { label: "Start", loadingText: "W toku..." },
    state: {
      none: "Nic jeszcze nie uruchomiono",
      running: "W toku",
      done: "Zakończono",
      stopped: "Zatrzymano. Uruchom ponownie, aby kontynuować.",
      costLimit: "Zatrzymano na limicie kosztów. Podnieś go, aby kontynuować.",
    },
    response: {
      state: "Gotowe",
      filled: "Dodano do wyszukiwarki",
      counted: "Policzono, nic nie zmieniono",
      accounts: "Sprawdzone konta",
      accountsTotal: "Sprawdzone konta",
      chats: "Czaty",
      uploads: "Przesłane pliki",
      searches: "Wyszukiwania w sieci",
      gens: "Wygenerowane media",
      skills: "Skille",
      tasks: "Zadania",
      vectors: "Wpisy bez wektora",
      copiedText: "Wpisy ze skopiowanym tekstem",
      failed: "Nieudane",
      costUsd: "Wydano",
      estimatedUsd: "Szacowany koszt",
      limitUsd: "Limit",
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
        description: "Backfill jest już w trakcie",
      },
    },
    success: { title: "Gotowe", description: "Zakończono" },
  },
};
