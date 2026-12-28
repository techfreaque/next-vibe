import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zarządzanie serwerem",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    start: "Start",
  },
  post: {
    title: "Tytuł",
    titleShort: "Uruchom serwer",
    description: "Opis endpointu",
    form: {
      title: "Konfiguracja",
      description: "Skonfiguruj parametry",
    },
    response: {
      title: "Odpowiedź",
      description: "Dane odpowiedzi",
    },
    fields: {
      skipPre: {
        title: "Pomiń zadania wstępne",
        description: "Pomiń uruchamianie zadań wstępnych przed startem serwera",
      },
      skipNextCommand: {
        title: "Pomiń polecenie Next.js",
        description: "Pomiń uruchamianie polecenia start Next.js",
      },
      mode: {
        title: "Tryb serwera",
        description:
          "Które podsystemy uruchomić: all (domyślnie), web (tylko Next.js + WS), tasks (tylko Task Runner)",
        options: {
          all: "Wszystkie (domyślnie)",
          web: "Tylko Web (Next.js + WebSocket)",
          tasks: "Tylko Tasks (Cron Runner)",
        },
      },
      seed: {
        title: "Uruchom seeding",
        description: "Uruchom seeding bazy danych przy starcie",
      },
      dbSetup: {
        title: "Konfiguracja bazy danych",
        description: "Uruchom konfigurację bazy danych i migracje przy starcie",
      },
      taskStandby: {
        title: "Rezerwa dla zadań",
        description:
          "Przejmuje zaplanowane zadania, z którymi zalega inny serwer. Nie działa, gdy task runner jest włączony",
      },
      taskRunner: {
        title: "Task Runner",
        description: "Uruchom system Task Runner",
      },
      nextServer: {
        title: "Serwer Next.js",
        description: "Uruchom serwer Next.js",
      },
      port: {
        title: "Port",
        description: "Numer portu dla serwera",
      },
      profile: {
        title: "Profilowanie",
        description:
          "Włącz profilowanie: uruchamia produkcyjny serwer Next.js z --cpu-prof Buna (zapisuje .cpuprofile przy wyjściu)",
      },
      framework: {
        title: "Framework",
        description: "Frontend framework/bundler",
      },
      vibeMode: {
        title: "Tryb instancji",
        description:
          "Nadpisuje tryb instancji w czasie wykonania. Patchuje zbudowany bundle. 'agent' = osobista lokalna instancja. 'cloud' = SaaS. 'dev' = instancja deweloperska.",
        options: {
          agent: "Agent (osobista lokalna instancja)",
          cloud: "Cloud (wdrożenie SaaS)",
          dev: "Dev (instancja deweloperska)",
        },
      },
      skipTaskRunner: {
        title: "Pomiń Task Runner",
        description: "Pomiń Task Runner",
      },
      success: {
        title: "Sukces",
      },
      serverStarted: {
        title: "Serwer uruchomiony",
      },
      output: {
        title: "Wyjście",
      },
      serverInfo: {
        title: "Informacje o serwerze",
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
      tanstackBuildNotFound:
        "Nie znaleziono buildu TanStack Start - czy uruchomiono 'vibe build --tanstack'?",
      tanstackServerExited:
        "Serwer TanStack Start zakończył działanie natychmiast",
      nextBuildNotFound:
        "Nie znaleziono buildu .next-prod - czy uruchomiono 'vibe build'?",
      startFailed: "Nie udało się uruchomić serwera",
    },
    success: {
      title: "Sukces",
      description: "Operacja zakończona pomyślnie",
    },
    repository: {
      messages: {
        startingServer: "🚀 Uruchamianie serwera produkcyjnego...",
        environment: "✅ Środowisko:",
        runningPreTasks: "Uruchamianie zadań wstępnych...",
        runningMigrations: "Uruchamianie migracji bazy danych...",
        migrationsCompleted: "✅ Migracje bazy danych zakończone",
        failedMigrations: "Migracje nie powiodły się",
        seedingDatabase: "Wypełnianie bazy danych...",
        seedingCompleted: "✅ Wypełnianie bazy danych zakończone",
        failedSeeding: "Wypełnianie bazy danych nie powiodło się:",
        startingTaskRunner: "Uruchamianie systemu Task Runner produkcyjnego...",
        taskRunnerStarted: "✅ Task Runner produkcyjny uruchomiony z",
        taskRunnerStartedSuffix: " zadań",
        failedTaskRunner: "Nie udało się uruchomić Task Runner",
        taskRunnerSkipped:
          "Task Runner produkcyjny pominięty (użyto flagi --skip-task-runner)",
        skipNextStart:
          "Pomijanie startu Next.js (będzie obsługiwane przez package.json)",
        serverWillStart:
          "Serwer produkcyjny zostanie uruchomiony przez package.json",
        serverAvailable: "Serwer będzie dostępny pod adresem http://localhost:",
        startupPrepared:
          "✅ Start serwera produkcyjnego przygotowany pomyślnie",
        failedStart: "❌ Start serwera produkcyjnego nie powiódł się:",
        gracefulShutdown:
          "Żądanie graceful shutdown dla Task Runner produkcyjnego",
      },
    },
  },
};
