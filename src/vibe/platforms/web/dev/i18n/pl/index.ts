import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Serwer systemowy",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Tytuł",
    titleShort: "Serwer dev",
    description:
      "Uruchamia serwer deweloperski. Każdy folder ma dla każdej witryny jeden serwer Atlas i jeden Hermes: ponowny start go zastępuje. Domyślny port to 3000 dla Atlas i 3002 dla Hermes. Gdy zajmuje go inna instancja lub program, port jest o 10 wyższy: 3010, 3020.",
    form: {
      title: "Konfiguracja",
      description: "Skonfiguruj parametry",
    },
    response: {
      title: "Odpowiedź",
      description: "Dane odpowiedzi",
    },
    fields: {
      debug: {
        title: "Tryb debugowania",
        description: "Włącz tryb debugowania dla szczegółowych komunikatów",
      },
      skipDbSetup: {
        title: "Pomiń konfigurację bazy",
        description:
          "Pomija konfigurację bazy, połączenia z instancjami pozostają zamknięte",
      },
      skipNextCommand: {
        title: "Pomiń polecenie Next",
        description: "Pomiń uruchamianie serwera deweloperskiego Next.js",
      },
      skipDbReset: {
        title: "Pomiń reset bazy",
        description: "Pomiń operację resetu bazy danych",
      },

      port: {
        title: "Port",
        description:
          "Port dla tego startu. Jeśli jest zajęty, serwer użyje portu o 10 wyższego.",
      },
      skipGeneratorWatcher: {
        title: "Pomiń obserwator generatora",
        description: "Pomiń automatyczny obserwator generatora kodu",
      },
      watch: {
        title: "Obserwuj pliki źródłowe",
        description:
          "Przeładowuje zmienione pliki źródłowe. Ustaw false dla instancji, która obsługuje narzędzia z katalogu edytowanego przez inne agenty; zmiany w kodzie wejdą dopiero po restarcie.",
      },
      generatorWatcherInterval: {
        title: "Interwał generatora",
        description: "Interwał dla obserwatora generatora w milisekundach",
      },
      skipTaskRunner: {
        title: "Pomiń runner zadań",
        description:
          "Bez zaplanowanych zadań (połączenia z instancjami i tak się otworzą: skipDbSetup)",
      },
      skipMigrations: {
        title: "Pomiń migracje",
        description: "Pomiń migracje bazy danych",
      },
      skipMigrationGeneration: {
        title: "Pomiń generowanie migracji",
        description: "Pomiń automatyczne generowanie migracji",
      },
      skipSeeding: {
        title: "Pomiń seeding",
        description: "Pomiń seedowanie bazy danych z danymi początkowymi",
      },
      framework: {
        title: "Framework",
        description: "Frontend framework/bundler",
      },
      profile: {
        title: "Profilowanie",
        description:
          "Włącz profilowanie: ustawia NEXT_TURBOPACK_TRACING=1 (plik trace pod .next/dev/trace-turbopack) i NEXT_CPU_PROF=1 (zapisuje .cpuprofile przy wyjściu)",
      },
      success: {
        title: "Sukces",
      },
      output: {
        title: "Wyjście",
      },
      duration: {
        title: "Czas trwania",
      },
      serverUrl: {
        title: "URL serwera",
      },
      databaseStatus: {
        title: "Status bazy danych",
      },
      processes: {
        title: "Procesy",
      },
      errors: {
        title: "Błędy",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasób nie został znaleziony",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt danych",
      },
    },
    success: {
      title: "Sukces",
      description: "Operacja zakończona pomyślnie",
    },
  },
};
