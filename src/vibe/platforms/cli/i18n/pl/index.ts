import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  setup: {
    install: {
      post: {
        title: "Tytuł",
        description: "Opis endpointu",
        form: {
          title: "Konfiguracja",
          description: "Skonfiguruj parametry",
        },
        response: {
          title: "Odpowiedź",
          description: "Dane odpowiedzi",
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
    },
    status: {
      post: {
        title: "Tytuł",
        description: "Opis endpointu",
        form: {
          title: "Konfiguracja",
          description: "Skonfiguruj parametry",
        },
        response: {
          title: "Odpowiedź",
          description: "Dane odpowiedzi",
          fields: {
            success: "Status operacji",
            installed: "Zainstalowane",
            version: "Wersja CLI",
            path: "Ścieżka instalacji",
            message: "Komunikat statusu",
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
    },
    uninstall: {
      post: {
        title: "Tytuł",
        description: "Opis endpointu",
        form: {
          title: "Konfiguracja",
          description: "Skonfiguruj parametry",
        },
        response: {
          title: "Odpowiedź",
          description: "Dane odpowiedzi",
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
    },
    update: {
      post: {
        title: "Aktualizuj",
        description: "Punkt końcowy aktualizacji",
        form: {
          title: "Konfiguracja aktualizacji",
          description: "Skonfiguruj parametry aktualizacji",
        },
        response: {
          title: "Odpowiedź",
          description: "Dane odpowiedzi aktualizacji",
        },
        errors: {
          unauthorized: {
            title: "Nieautoryzowany",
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
    },
  },
  request: "Żądanie",
  response: {
    success: "Odpowiedź",
    error: "Błąd",
  },
  auth: {
    errors: {
      userNotFound:
        "Nie znaleziono użytkownika CLI {{email}}. Uruchom skonfigurowaną instancję, aby zainicjować jej bazę danych.",
      databaseError:
        "Błąd bazy danych podczas pobierania użytkownika CLI: {{error}}",
      authNotAvailable: "Uwierzytelnianie nie jest dostępne",
    },
  },
  vibe: {
    noFields: "Brak pól do wyświetlenia",
    startingUp: "Uruchamianie Vibe CLI...",
    executeCommand: "Wykonywanie polecenia",
    executing: "Wykonywanie",
    listCommands: "Lista wszystkich dostępnych poleceń",
    output: "Format wyjściowy",
    utils: {
      debug: {
        executionSummary:
          "Wykonanie: {{executionSeconds}}s | Narzut: {{overheadSeconds}}s | Całkowity: {{totalSeconds}}s",
      },
    },
    confirmation: {
      prompt:
        "{{toolName}} prosi o potwierdzenie przed uruchomieniem na {{instanceId}}. Uruchomić teraz? [y/N] ",
    },
    help: {
      title: "Pomoc Vibe CLI",
      description: "Vibe CLI - Narzędzie do wykonywania API nowej generacji",
      usage: "Użycie: vibe <polecenie> [opcje]",
      commands: "Dostępne polecenia",
      options: "Opcje",
      examples: "Przykłady",
      locale: "Określ lokalizację (en-GLOBAL, de-DE, pl-PL)",
      verbose: "Włącz szczegółowe wyjście",
      target:
        "Cel wykonania: dev (domyślny) lub local (podglądowa baza z --hermes)",
      thea: "Skrót od --remote (celuje w instancję 'thea')",
      remote:
        "Wykonaj na zdalnej instancji po ID (domyślnie: thea). Połączenie pobierane z aktywnej bazy.",
      site: "Pracuj na innej witrynie (folder w src/_pages), obok tej z pliku .env",
      interactive: "Włącz tryb interaktywny",
      yes: "Zatwierdza narzędzia, które proszą o potwierdzenie. Na zdalnej instancji wymagane, gdy terminal nie może zapytać",
    },
    errors: {
      routeNotFound: "Narzędzie nie znalezione: {{toolName}}",
      executionFailed: "Wykonanie nie powiodło się",
      executionFailedDetail: "Wykonanie nie powiodło się: {{error}}",
      unreadableData:
        "--data jest puste albo nie jest obiektem JSON. Nic nie zostało wysłane. Sprawdź polecenie, które tworzy tę wartość.",
      unknownArgs:
        "Nieznane opcje: {{args}}. Nic nie zostało wysłane. Nazwy pól znajdziesz w pomocy narzędzia.",
      confirmationRequired:
        "{{toolName}} czeka na Twoje potwierdzenie, zanim ruszy na {{instanceId}}. Nic nie zostało wysłane. Uruchom polecenie ponownie z --yes, żeby je zatwierdzić.",
      unknownError: "Wystąpił nieznany błąd",
      publicPayloadNotSupported: "Publiczny ładunek nie jest obsługiwany",
      invalidTokenPayload: "Nieprawidłowy ładunek tokenu",
      invalidToken: "Nieprawidłowy token",
      signingFailed: "Podpisywanie tokenu nie powiodło się",
      userNotFound: "Użytkownik nie znaleziony",
      authenticationFailed: "Uwierzytelnianie nie powiodło się",
      invalidFormat: "Nieprawidłowy format sesji",
      sessionExpired: "Sesja wygasła",
      notFound: "Sesja nie znaleziona",
      readFailed: "Nie udało się odczytać sesji",
      invalidData: "Nieprawidłowe dane sesji",
      writeFailed: "Nie udało się zapisać sesji: {{error}}",
      deleteFailed: "Nie udało się usunąć sesji: {{error}}",
      storeFailed: "Nie udało się przechować sesji: {{error}}",
      clearFailed: "Nie udało się wyczyścić sesji: {{error}}",
      setLeadIdCookieFailed: "Nie udało się ustawić ciasteczka ID leada",
      remoteNoToken: "Zdalna sesja nie ma aktywnego tokenu",
      remoteExpired: "Zdalna sesja wygasła",
      remoteNotFound:
        "Nie znaleziono zdalnej sesji. Uruchom: vibe login --target remote",
      remoteReadFailed: "Nie udało się odczytać zdalnej sesji",
      remoteWriteFailed: "Nie udało się zapisać zdalnej sesji",
      remoteClearFailed: "Nie udało się wyczyścić zdalnej sesji",
      remoteNoConnection:
        "Brak aktywnego połączenia dla instancji '{{instanceId}}'. Uruchom: vibe connect <url>",
      remoteNotLoggedIn:
        "Nie zalogowano na zdalnym hoście. Uruchom: vibe --remote login",
      remoteNoLeadId: "Nie udało się uzyskać tożsamości ze zdalnego hosta",
      remoteServerError: "Błąd zdalnego serwera",
      remoteNotAvailable: "Ta wersja nie obsługuje zdalnego wykonywania",
    },
    endpoints: {
      endpointHandler: {
        error: {
          form_validation_failed: "Walidacja formularza nie powiodła się",
          unauthorized: "Nieautoryzowany dostęp",
          errors: {
            unknown_validation_error: "Nieznany błąd walidacji",
            invalid_request_data: "Nieprawidłowe dane żądania",
            invalid_url_parameters: "Nieprawidłowe parametry URL",
          },
          general: {
            internal_server_error: "Wewnętrzny błąd serwera",
          },
        },
      },
      renderers: {
        cliUi: {
          noEndpoint:
            "Ta funkcja nie jest jeszcze dostępna. Proszę spróbować ponownie później",
          helpHandler: {
            noDescription: "Brak dostępnego opisu",
            flagDataDesc: "Podaj dane żądania jako JSON",
            flagUserTypeDesc:
              "Określ typ użytkownika (admin, customer, public)",
            flagLocaleDesc: "Określ locale (en-GLOBAL, de-DE, pl-PL)",
            flagOutputDesc: "Format wyjścia (pretty, json)",
            flagVerboseDesc: "Włącz szczegółowe wyjście",
            flagDryRunDesc: "Wykonaj próbne uruchomienie bez wykonywania",
            usageLabel: "Użycie",
            availableCommandsLabel: "Dostępne polecenia",
            globalOptionsLabel: "Opcje globalne",
            examplesLabel: "Przykłady",
          },
          widgets: {
            common: {
              noDataAvailable: "Brak dostępnych danych",
              noIssuesFound: "Nie znaleziono problemów",
              invalidDataFormat: "Nieprawidłowy format danych",
              invalidFormType:
                "Kontekst formularza nie jest stanem formularza Ink. Nie można wyrenderować interaktywnego pola.",
              info: "Info",
              items: "elementy",
              andMoreItems: "i {{count}} więcej elementów",
              affectedFiles: "Pliki, których dotyczy problem",
              summary: "Podsumowanie",
              files: "Pliki",
              issues: "Problemy",
              other: "Inne",
              error: "Błąd",
              errors: "Błędy",
              warning: "Ostrzeżenie",
              warnings: "Ostrzeżenia",
              hints: {
                spaceToToggle: "(spacja aby przełączyć)",
                arrowsToChange: "(←/→ aby zmienić)",
                dollarPrompt: "$ ",
                executing: "Wykonywanie...",
                tabNextField:
                  "Tab: następne pole | Enter: wyślij | q/Esc: wyjdź",
                ctrlCExitHint: "Naciśnij Ctrl+C ponownie, aby wyjść",
                escExitHint: "Naciśnij Esc ponownie, aby wyjść",
              },
            },
            pagination: {
              notImplemented:
                "Paginacja nie jest zaimplementowana dla CLI. Użyj filtrów, aby zawęzić wyniki.",
            },
          },
        },
      },
    },
    interactive: {
      welcome: "Witamy w trybie interaktywnym Vibe",
      goodbye: "Do widzenia!",
      help: {
        selectCategory: "Wybierz kategorię aby przeglądać narzędzia",
        selectTool: "Wybierz narzędzie aby zobaczyć szczegóły",
        category: "Kategoria  ",
        method: "Metoda  ",
        credits: "Kredyty  ",
        callAs: "Wywołaj  ",
        fields: "Pola",
        hintsNavSelect: "strzałki: nawiguj | Enter: wybierz | q: wyjdź",
        hintsNavSelectBack:
          "strzałki: nawiguj | Enter: wybierz | Esc: wróć | q: wyjdź",
        hintsExecuteBack: "Enter: wykonaj | Esc: wróć | q: wyjdź",
        hintsBack: "Enter/Esc: wróć | q: wyjdź",
        success: "Sukces",
        error: "Błąd",
        result: "Wynik",
      },
      navigation: {
        rootName: "Katalog główny",
        directoryIcon: "📁",
        upIcon: "⬆️",
        goUp: "Przejdź w górę",
        routeIcon: "🔗",
        routes: "Trasy",
        settingsIcon: "⚙️",
        settings: "Ustawienia",
        exitIcon: "🚪",
        exit: "Wyjście",
        navigate: "Nawiguj",
        route: "Trasa",
        method: "Metoda",
        description: "Opis",
        noDefinition: "Nie znaleziono definicji",
        executionFailed: "Wykonanie nie powiodło się",
        executeAnother: "Wykonaj kolejne",
        selectLocale: "Wybierz lokalizację",
        englishGlobal: "Angielski (Globalny)",
        requestData: "Dane żądania",
        urlParameters: "Parametry URL",
        preview: "Podgląd",
        executeWithParams: "Wykonaj z parametrami",
        navigationError: "Błąd nawigacji",
        chooseSettingToModify: "Wybierz ustawienie do modyfikacji",
        outputFormatCurrent: "Format wyjścia (obecny",
        verboseModeCurrent: "Tryb szczegółowy (obecny",
        localeCurrent: "Lokalizacja (obecna",
        backToMainMenu: "Powrót do menu głównego",
        chooseOutputFormat: "Wybierz format wyjścia",
        prettyFormatted: "Sformatowany",
        jsonRaw: "JSON (Surowy)",
        enableVerboseOutput: "Włącz szczegółowe wyjście",
        chooseLocale: "Wybierz lokalizację",
        german: "Niemiecki",
        polish: "Polski",
        settingUpdated: "Ustawienie zostało pomyślnie zaktualizowane",
        viewAllRoutes: "Pokaż wszystkie trasy",
        selectRoute: "Wybierz trasę do wykonania",
        backToNavigation: "Wróć do nawigacji",
      },
    },
  },
};
