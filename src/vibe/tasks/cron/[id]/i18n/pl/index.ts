import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "System",
  tags: {
    cron: "Cron",
    scheduling: "Planowanie",
  },
  get: {
    title: "Pobierz zadanie Cron",
    titleShort: "Zadanie cron",
    description: "Pobierz pojedyncze zadanie cron według ID",
    container: {
      title: "Szczegóły zadania Cron",
      description: "Wyświetl szczegóły konkretnego zadania cron",
    },
    fields: {
      id: {
        label: "ID zadania",
        description: "Unikalny identyfikator zadania",
      },
    },
    response: {
      task: {
        title: "Zadanie",
        id: "ID zadania",
        shortId: "Krótkie ID",
        routeId: "ID trasy",
        displayName: "Wyświetlana nazwa",
        taskDescription: "Opis",
        version: "Wersja",
        category: "Kategoria",
        schedule: "Harmonogram",
        timezone: "Strefa czasowa",
        enabled: "Włączone",
        hidden: "Ukryte",
        priority: "Priorytet",
        timeout: "Limit czasu (ms)",
        retries: "Ponowienia",
        retryDelay: "Opóźnienie ponowienia (ms)",
        taskInput: "Dane wejściowe zadania",
        runOnce: "Uruchom raz",
        outputMode: "Tryb wyjścia",
        notificationTargets: "Cele powiadomień",
        lastExecutedAt: "Ostatnio wykonane o",
        lastExecutionStatus: "Ostatni status wykonania",
        lastExecutionError: "Ostatni błąd wykonania",
        lastExecutionDuration: "Ostatni czas wykonania (ms)",
        nextExecutionAt: "Następne wykonanie o",
        executionCount: "Liczba wykonań",
        successCount: "Liczba sukcesów",
        errorCount: "Liczba błędów",
        averageExecutionTime: "Średni czas wykonania (ms)",
        consecutiveFailures: "Kolejne niepowodzenia",
        targetInstance: "Docelowa instancja",
        tags: "Tagi",
        owner: "Właściciel",
        createdAt: "Utworzono",
        updatedAt: "Zaktualizowano",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podane ID zadania jest nieprawidłowe",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie masz uprawnień do wyświetlenia tego zadania",
      },
      notFound: {
        title: "Zadanie nie znalezione",
        description: "Żądane zadanie nie zostało znalezione",
      },
      internal: {
        title: "Wewnętrzny błąd serwera",
        description: "Wystąpił błąd podczas pobierania zadania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do dostępu do tego zadania",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsaved: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
    },
    success: {
      retrieved: {
        title: "Zadanie pobrane",
        description: "Zadanie pobrane pomyślnie",
      },
    },
  },
  put: {
    title: "Aktualizuj zadanie Cron",
    titleShort: "Aktualizuj zadanie",
    description: "Zaktualizuj istniejące zadanie cron",
    container: {
      title: "Aktualizuj zadanie Cron",
      description: "Zmodyfikuj ustawienia zadania",
    },
    fields: {
      id: {
        label: "ID zadania",
        description: "Unikalny identyfikator zadania",
      },
      displayName: {
        label: "Wyświetlana nazwa",
        description: "Czytelna dla człowieka etykieta tego zadania",
        placeholder: "Wprowadź wyświetlaną nazwę",
      },
      outputMode: {
        label: "Tryb wyjścia",
        description: "Kiedy wysyłać powiadomienia po wykonaniu",
        placeholder: "Wybierz tryb wyjścia",
      },
      description: {
        label: "Opis",
        description: "Opis zadania",
        placeholder: "Wprowadź opis zadania",
      },
      schedule: {
        label: "Harmonogram",
        description:
          'Kiedy się uruchamia: linia cron w UTC albo angielskie słowa: "every 2 weeks on sunday at 02:17", "every 3 months on last monday at 09:00 until 2027-12-31", "every 2 hours on monday-friday between 08:00 and 18:00". Dopisz "in Europe/Vienna", żeby podać strefę czasową',
        placeholder: "*/5 * * * *",
      },
      enabled: {
        label: "Włączone",
        description: "Czy zadanie jest włączone",
      },
      priority: {
        label: "Priorytet",
        description: "Poziom priorytetu zadania",
        placeholder: "Wybierz priorytet",
      },
      category: {
        label: "Kategoria",
        description: "Kategoria zadania",
        placeholder: "Wybierz kategorię",
      },
      timeout: {
        label: "Limit czasu",
        description: "Maksymalny czas wykonania w sekundach",
        placeholder: "3600",
      },
      retries: {
        label: "Ponowienia",
        description: "Liczba prób ponowienia w przypadku niepowodzenia",
        placeholder: "3",
      },
      retryAttempts: {
        label: "Próby ponowienia",
        description: "Liczba prób ponowienia w przypadku niepowodzenia",
      },
      retryDelay: {
        label: "Opóźnienie ponowienia (ms)",
        description: "Opóźnienie między ponowieniami w milisekundach",
        placeholder: "5000",
      },
      taskInput: {
        label: "Dane wejściowe zadania",
        description: "Dane wejściowe JSON dla zadania",
        invalidJson:
          "To nie jest poprawny JSON. Sprawdź cudzysłowy, przecinki i nawiasy.",
        notObject:
          'Dane wejściowe muszą być obiektem JSON, np. { "key": "value" }.',
      },
      hidden: {
        label: "Ukryte",
        description:
          "Ukryj to zadanie w promptach systemowych AI i domyślnych listach zadań",
      },
      runOnce: {
        label: "Uruchom raz",
        description: "Uruchom to zadanie tylko raz, a następnie je wyłącz",
      },
      targetInstance: {
        label: "Docelowa instancja",
        description:
          "ID instancji, na której zadanie ma być uruchamiane. Pozostaw puste lub ustaw null dla wszystkich instancji.",
        placeholder: "np. hermes, thea-prod",
      },
      lastExecutionStatus: {
        label: "Status wykonania",
        description:
          "Nadpisz ostatni status wykonania. Użyj, aby zresetować zablokowane zadanie 'running'.",
        placeholder: "Wybierz status",
      },
    },
    response: {
      task: {
        title: "Zaktualizowane zadanie",
        id: "ID zadania",
        shortId: "Krótkie ID",
        routeId: "ID trasy",
        displayName: "Wyświetlana nazwa",
        taskDescription: "Opis",
        version: "Wersja",
        category: "Kategoria",
        schedule: "Harmonogram",
        timezone: "Strefa czasowa",
        enabled: "Włączone",
        hidden: "Ukryte",
        priority: "Priorytet",
        timeout: "Limit czasu (ms)",
        retries: "Ponowienia",
        retryDelay: "Opóźnienie ponowienia (ms)",
        taskInput: "Dane wejściowe zadania",
        runOnce: "Uruchom raz",
        outputMode: "Tryb wyjścia",
        notificationTargets: "Cele powiadomień",
        lastExecutedAt: "Ostatnio wykonane o",
        lastExecutionStatus: "Ostatni status wykonania",
        lastExecutionError: "Ostatni błąd wykonania",
        lastExecutionDuration: "Ostatni czas wykonania (ms)",
        nextExecutionAt: "Następne wykonanie o",
        executionCount: "Liczba wykonań",
        successCount: "Liczba sukcesów",
        errorCount: "Liczba błędów",
        averageExecutionTime: "Średni czas wykonania (ms)",
        consecutiveFailures: "Kolejne niepowodzenia",
        targetInstance: "Docelowa instancja",
        tags: "Tagi",
        owner: "Właściciel",
        createdAt: "Utworzono",
        updatedAt: "Zaktualizowano",
      },
      success: {
        title: "Sukces",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podane dane są nieprawidłowe",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie masz uprawnień do aktualizacji tego zadania",
      },
      notFound: {
        title: "Zadanie nie znalezione",
        description: "Zadanie do aktualizacji nie zostało znalezione",
      },
      internal: {
        title: "Wewnętrzny błąd serwera",
        description: "Wystąpił błąd podczas aktualizacji zadania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do aktualizacji tego zadania",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsaved: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt podczas aktualizacji zadania",
      },
    },
    submitButton: {
      label: "Zapisz zadanie",
      loadingText: "Zapisywanie...",
    },
    success: {
      updated: {
        title: "Zadanie zaktualizowane",
        description: "Zadanie zaktualizowane pomyślnie",
      },
    },
  },
  delete: {
    title: "Usuń zadanie Cron",
    titleShort: "Usuń zadanie",
    description: "Usuń zadanie cron",
    container: {
      title: "Usuń zadanie Cron",
      description: "Usuń zadanie z systemu",
    },
    fields: {
      id: {
        label: "Klucz zadania",
        description: "Unikalny identyfikator zadania do usunięcia",
      },
    },
    response: {
      success: {
        title: "Sukces",
      },
      message: {
        title: "Wiadomość",
      },
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Podane ID zadania jest nieprawidłowe",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Nie masz uprawnień do usunięcia tego zadania",
      },
      notFound: {
        title: "Zadanie nie znalezione",
        description: "Zadanie do usunięcia nie zostało znalezione",
      },
      internal: {
        title: "Wewnętrzny błąd serwera",
        description: "Wystąpił błąd podczas usuwania zadania",
      },
      forbidden: {
        title: "Zabronione",
        description: "Nie masz uprawnień do usunięcia tego zadania",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      unsaved: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Nie można usunąć zadania z powodu konfliktu",
      },
    },
    success: {
      deleted: {
        title: "Zadanie usunięte",
        description: "Zadanie usunięte pomyślnie",
      },
    },
  },
  priority: {
    critical: "Krytyczny",
    high: "Wysoki",
    medium: "Średni",
    low: "Niski",
    background: "Tło",
  },
  status: {
    pending: "Oczekujące",
    running: "Uruchomione",
    completed: "Ukończone",
    failed: "Nieudane",
    timeout: "Przekroczenie czasu",
    cancelled: "Anulowane",
    skipped: "Pominięte",
    blocked: "Zablokowane",
    scheduled: "Zaplanowane",
    stopped: "Zatrzymane",
    error: "Błąd",
  },
  taskCategory: {
    development: "Programowanie",
    build: "Budowanie",
    watch: "Obserwowanie",
    generator: "Generator",
    test: "Test",
    maintenance: "Konserwacja",
    database: "Baza danych",
    system: "System",
    monitoring: "Monitorowanie",
    leadManagement: "Zarządzanie leadami",
  },
  enabledFilter: {
    all: "Wszystkie",
    enabled: "Włączone",
    disabled: "Wyłączone",
  },
  hiddenFilter: {
    visible: "Widoczne",
    hidden: "Ukryte",
    all: "Wszystkie",
  },
  outputMode: {
    storeOnly: "Tylko zapisz",
    notifyOnFailure: "Powiadom przy błędzie",
    notifyAlways: "Zawsze powiadamiaj",
  },
  widget: {
    notFound: "Nie znaleziono zadania",
    never: "Nigdy",
    history: "Historia",
    edit: "Edytuj",
    delete: "Usuń",
    enabled: "Włączone",
    disabled: "Wyłączone",
    identity: "Tożsamość",
    id: "ID zadania",
    routeId: "ID trasy",
    displayName: "Wyświetlana nazwa",
    version: "Wersja",
    category: "Kategoria",
    priority: "Priorytet",
    annualSchedule: "Co roku {{date}} o {{time}}",
    schedule: "Harmonogram",
    timezone: "Strefa czasowa",
    createdAt: "Utworzono",
    updatedAt: "Zaktualizowano",
    owner: "Właściciel",
    ownerSystem: "System",
    ownerUser: "Użytkownik",
    outputMode: "Tryb wyjścia",
    outputModes: {
      storeOnly: "Tylko zapisz",
      notifyOnFailure: "Powiadom przy błędzie",
      notifyAlways: "Zawsze powiadamiaj",
    },
    stats: {
      totalExecutions: "Łączne wykonania",
      successful: "Pomyślne",
      errors: "Błędy",
      successRate: "Wskaźnik sukcesu",
    },
    timingSection: "Czas",
    timing: {
      avgDuration: "Śr. czas trwania",
      lastDuration: "Ostatni czas trwania",
      lastRun: "Ostatnie uruchomienie",
      nextRun: "Następne uruchomienie",
      timeout: "Limit czasu",
      retries: "Ponowienia",
      retryDelay: "Opóźnienie ponowienia",
    },
    lastExecutionError: "Ostatni błąd",
    schedulePaused: "Harmonogram wstrzymany",
    runManually: "Uruchom ręcznie",
    run: "Uruchom teraz",
    runSuccess: "Zadanie wykonane pomyślnie",
    running: "Uruchamianie...",
    refreshing: "Odświeżanie zadania…",
    refreshSucceeded: "Zadanie odświeżone.",
    refreshFailed: "Nie udało się odświeżyć zadania. Spróbuj ponownie.",
    refresh: "Odśwież",
    taskInput: {
      title: "Dane wejściowe zadania",
      loading: "Ładowanie definicji endpointu...",
      notFound: "Nie znaleziono definicji endpointu dla tego zadania",
      empty: "Brak skonfigurowanych parametrów wejściowych",
      editTitle: "Parametry wejściowe zadania",
      editDescription:
        "Skonfiguruj parametry wejściowe dla tego endpointu zadania",
    },
  },
};
