import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "Przetwarzanie importu",
      post: {
        title: "Przetwarzaj zadania importu",
        titleShort: "Przetwórz import",
        description: "Przetwarzaj oczekujące zadania importu CSV",
        container: {
          title: "Konfiguracja przetwarzania importu",
          description: "Skonfiguruj parametry przetwarzania importu",
        },
        fields: {
          maxJobsPerRun: {
            label: "Maks. zadań na przebieg",
            description: "Maksymalna liczba zadań do przetworzenia na przebieg",
          },
          maxRetriesPerJob: {
            label: "Maks. ponowień na zadanie",
            description: "Maksymalna liczba ponowień na zadanie",
          },
          dryRun: {
            label: "Próbny przebieg",
            description: "Uruchom bez wprowadzania zmian",
          },
          selfTaskId: {
            label: "Własne ID zadania",
            description:
              "Wewnętrzne ID zadania do samoczyszczenia po przetworzeniu",
          },
        },
        response: {
          jobsProcessed: "Przetworzone zadania",
          totalRowsProcessed: "Łącznie przetworzone wiersze",
          successfulImports: "Udane importy",
          failedImports: "Nieudane importy",
        },
        errors: {
          unauthorized: {
            title: "Nieautoryzowany",
            description: "Wymagane uwierzytelnienie",
          },
          forbidden: {
            title: "Zabroniony",
            description: "Dostęp zabroniony",
          },
          server: {
            title: "Błąd serwera",
            description: "Wystąpił błąd podczas przetwarzania importów",
          },
          unknown: {
            title: "Nieznany błąd",
            description: "Wystąpił nieznany błąd",
          },
          validation: {
            title: "Błąd walidacji",
            description: "Nieprawidłowe parametry żądania",
          },
        },
        success: {
          title: "Przetwarzanie importu zakończone",
          description: "Zadania importu zostały pomyślnie przetworzone",
        },
      },
    },
  },
};
