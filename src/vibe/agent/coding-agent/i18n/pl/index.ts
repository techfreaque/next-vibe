import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Bezczynny",
  running: "W toku",
  completed: "Ukończono",
  interrupted: "Przerwano",
  failed: "Niepowodzenie",
  "read-only": "Tylko odczyt",
  "workspace-write": "Zapis w obszarze roboczym",
  "danger-full-access": "Pełny dostęp",
  start: "Start",
  message: "Wiadomość",
  tool: "Działanie narzędzia",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Śledź agentów programistycznych",
      description:
        "CLI przesyła zdarzenia w wierszach JSON. Każdy interfejs pozwala odczytać kolejne zdarzenia od kursora.",
      all: "Wszyscy agenci",
      since: "Po kursorze",
      sinceDescription:
        "Aby wznowić odczyt, podaj ostatni zwrócony kursor. Wpisz 0, aby zacząć od początku.",
      poll: "Odczytaj jedną stronę",
      pollDescription: "Zwróć jedną stronę i kursor do następnego odczytu.",
      events: "Zdarzenia",
      cursor: "Kursor",
      nextCursor: "Następny kursor",
      more: "Są kolejne zdarzenia",
      turnId: "ID tury",
      at: "Czas",
      type: "Zdarzenie",
      text: "Wiadomość lub działanie narzędzia",
      invalidFilter: "Wybierz agenta lub wszystkich agentów.",
      readFailed: "Nie udało się odczytać dziennika agentów.",
    },
    accounts: {
      title: "Konta Claude",
      description:
        "Pokazuje konta Claude dostępne dla agentów, ich limity i konto, z którego skorzysta następne zadanie.",
      intro:
        "Każde zadanie trafia na konto, które trzeba zużywać najszybciej, żeby do tygodniowego resetu doszło do 100%. Trwająca rozmowa zostaje na swoim koncie, dopóki jej pamięć podręczna jest aktywna.",
      refresh: "Zmierz ponownie",
      refreshDescription:
        "Sprawdza konta, których ostatni pomiar ma co najmniej godzinę. Kosztuje jedną krótką odpowiedź na konto.",
      account: "Konto",
      email: "E-mail",
      main: "Konto główne",
      numbered: "Konto {{number}}",
      add: "Dodaj konto",
      back: "Wstecz",
      next: "Następne w kolejce",
      signedOut: "Niezalogowane",
      signInAgain: "Zaloguj ponownie",
      unmeasured: "Brak pomiaru z ostatniej godziny.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Pobierz nowy link",
        titleFor: "Zaloguj się do {{provider}}",
        provider: "Subskrypcja",
        providerDescription:
          "Do której subskrypcji się zalogować. Puste pole oznacza Claude Code.",
        finish: "Dokończ logowanie",
        finishDescription: "Dla Codex: ustaw po wpisaniu kodu na stronie.",
        introSingle:
          "Dostaniesz link, przez który zalogujesz się na swoje konto. Jeśli konto jest już zalogowane, nowe logowanie je zastąpi.",
        stepOpenSingle: "1. Otwórz link i zaloguj się.",
        userCode: "Kod na stronę",
        stepUserCode: "2. Wpisz ten kod na stronie:",
        stepReturn: "3. Wróć tutaj, gdy strona potwierdzi, że to już wszystko.",
        signedInButton: "Logowanie gotowe",
        title: "Zaloguj się do subskrypcji",
        description:
          "Loguje do Claude, Codex lub Antigravity albo dodaje konto Claude. Bez kodu zwraca link. Potem wywołaj ponownie z kodem z przeglądarki, a dla Codex z finish.",
        accountDescription:
          "Numer konta do ponownego zalogowania. Zostaw puste, żeby dodać nowe.",
        intro:
          "Dostaniesz link, przez który zalogujesz się na nowe konto. Pozostałe konta zostają zalogowane.",
        getLink: "Pobierz link",
        gettingLink: "Pobieram link…",
        stepOpen: "1. Otwórz link i zaloguj się na konto, które chcesz dodać.",
        openLink: "Otwórz stronę logowania",
        stepCode: "2. Skopiuj kod ze strony i wklej go tutaj.",
        code: "Kod",
        codeDescription:
          "Kod z przeglądarki. Działa raz i tylko dla ostatniego linku.",
        done: "{{account}}: zalogowano. Następne zadania mogą korzystać z tego konta.",
      },
      remove: {
        title: "Usuń konto Claude",
        description:
          "Wylogowuje konto na tym komputerze i usuwa zapisane sesje agentów. Czaty zostają.",
        accountDescription: "Numer konta do usunięcia.",
        submit: "Usuń",
        done: "Konto usunięte.",
      },
      errors: {
        waiting:
          "Logowanie jeszcze trwa. Wpisz kod na stronie i spróbuj ponownie.",
        unsupported:
          "Logowanie tutaj nie działa w systemie Windows. Uruchom serwer na Linuksie lub macOS.",
        noCli:
          "{{provider}} nie jest zainstalowany na tym komputerze. Najpierw go zainstaluj.",
        mainAccount:
          "Konto główne jest już zalogowane. Aby je zmienić, uruchom w terminalu `claude auth login`.",
        unknownAccount: "Takie konto nie istnieje.",
        noLink: "{{provider}} nie zwrócił linku do logowania. {{detail}}",
        expired: "Ten link wygasł. Pobierz nowy.",
        rejected:
          "Logowanie nie powiodło się. {{detail}} Pobierz nowy link i spróbuj ponownie.",
        duplicate:
          "{{email}} jest już zalogowane. Najpierw przełącz się w przeglądarce na drugie konto Claude.",
      },
    },
    usage: {
      title: "Limity agentów programistycznych",
      description:
        "Sprawdź limity tygodniowe i pięciogodzinne, terminy odnowienia i plan zużycia. Zobacz, gdzie zostało najwięcej limitu tygodniowego.",
      refresh: "Odśwież limity dostawców",
      refreshDescription:
        "Sprawdza Antigravity od razu. Claude Code i Codex tylko wtedy, gdy ich ostatni odczyt ma co najmniej godzinę.",
      weekly: "Tydzień",
      fiveHour: "Pięć godzin",
      capturedAt: "Czas zapisu",
      snapshotAgeHours: "Wiek odczytu w godzinach",
      stale: "Nieaktualny odczyt",
      probeError: "Ostatni odczyt limitu się nie udał",
      probeErrorSummary: "Odczyt limitu nieudany: {{error}}",
      recommend: "Polecany dostawca",
      unavailable: "Brak danych",
      windowSummary:
        "{{title}} · zużyto {{used}}% · cel {{target}} · odnowienie {{reset}}",
      windowSummaryNoTarget:
        "{{title}} · zużyto {{used}}% · odnowienie {{reset}}",
      snapshot: "Zapisano {{at}}",
      recommended: "Najwięcej limitu tygodniowego ma {{provider}}",
      recommendOwner: "Zalecany dla właściciela",
      recommendedOwner: "Rekomendacja interaktywna właściciela: {{provider}}",
      evaluatedAt: "Oceniono o",
      policy: "Polityka tempa",
      reserve: "Rezerwa właściciela",
      reserveSummary: "{{percent}}% rezerwy",
      override: "Aktywne nadpisanie",
      overrideActive: "{{mode}} do {{expiresAt}}",
      overrideNone: "Brak",
      status: "Status",
      ceiling: "Limit autonomiczny {{ceiling}}%",
      manageProviders: "Dostawcy AI",
      managePolicy: "Ustawienia polityki",
      overrideModes: {
        "free-today": "Bez limitu dziś",
        "burn-until-reset": "Zużyj do resetu",
        pause: "Wstrzymane",
      },
      reasons: {
        eligible: "Dostępne",
        paused: "Wstrzymane",
        unknown: "Nieznany limit",
        exhausted: "Wyczerpane",
        reserve: "Rezerwa właściciela",
        pace: "Powyżej tempa",
        source_weekly_budget: "Osiągnięto budżet tygodniowy",
      },
    },
    tags: {
      tasks: "Zadania",
    },
    run: {
      post: {
        standaloneNotice:
          "Agent działał samodzielnie. Aplikacja nie zapisała rozmowy ani danych o użyciu z tego uruchomienia.",
        title: "Uruchom agenta kodowania",
        titleShort: "Agent kodowania",
        dynamicTitle: "Agent kodowania: {{prompt}}",
        description:
          "Uruchom Claude Code, OpenCode, Codex lub Antigravity. Podaj tę samą nazwę, aby wznowić sesję Claude Code, Codex lub Antigravity. Flaga interactiveMode=true otwiera terminal.",
        fields: {
          name: {
            label: "Nazwa agenta",
            description:
              "Opcjonalna trwała nazwa agenta (od 1 do 40 liter, cyfr, myślników lub podkreśleń). Użycie tej samej nazwy wznawia rozmowę.",
          },
          prompt: {
            label: "Zadanie",
            description:
              "Zadanie lub pytanie dla agenta kodowania. Podaj ścieżki plików, kontekst i oczekiwany sposób weryfikacji.",
          },
          promptFile: {
            label: "Plik z zadaniem",
            description:
              "Ścieżka do pliku z zadaniem względem bieżącego katalogu roboczego. Alternatywa dla promptu w treści.",
          },
          provider: {
            label: "Dostawca",
            description:
              "Wybierz CLI: claude-code, open-code, codex lub antigravity. Domyślnie codex dla nowych nazwanych agentów i claude-code dla uruchomień bez nazwy.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Model",
            description:
              "Identyfikator modelu u dostawcy. Pozostaw puste dla domyślnego (Antigravity używa Gemini 4 Neon High, Codex używa gpt-6.2-sol).",
          },
          effort: {
            label: "Poziom rozumowania",
            description:
              "Poziom rozumowania dla Codex lub Antigravity (np. low, medium, high).",
          },
          sandbox: {
            label: "Piaskownica Codex",
            description:
              "Izolacja plików dla Codex (read-only, workspace-write lub danger-full-access).",
          },
          cwd: {
            label: "Katalog roboczy",
            description:
              "Katalog, w którym działa agent. Domyślnie bieżący katalog roboczy.",
          },
          fresh: {
            label: "Nowa rozmowa",
            description:
              "Rozpocznij nową rozmowę zamiast wznawiać zapisany wątek dla tej nazwy.",
          },
          taskTitle: {
            label: "Tytuł zadania",
            description:
              "Krótki tytuł do archiwizacji. Generowany automatycznie z promptu, jeśli pominięty.",
          },
          interactiveMode: {
            label: "Tryb interaktywny",
            description:
              "false (DOMYŚLNY): działa w tle i zwraca wynik. true: otwiera okno terminala dla sesji na żywo.",
          },
          output: {
            label: "Wyjście",
            description:
              "Końcowa odpowiedź lub stdout procesu agenta. Puste przy eskalacji do tła.",
          },
          durationMs: {
            label: "Czas trwania (ms)",
            description: "Łączny czas działania procesu.",
          },
          threadId: {
            label: "ID rozmowy",
            description:
              "Zapisany identyfikator wątku lub sesji do wznowienia nazwanego agenta.",
          },
          status: {
            label: "Stan",
            description: "Wynik tury trwałego agenta.",
          },
          taskId: {
            label: "ID zadania",
            description:
              "W trybie interaktywnym: identyfikator zadania śledzącego. Wynik wraca automatycznie.",
          },
          hint: {
            label: "Wskazówka",
            description:
              "Wskazówka dla AI dotycząca sposobu dostarczenia wyniku.",
          },
        },
        errors: {
          validation: {
            title: "Błąd walidacji",
            description:
              "Nieprawidłowe parametry żądania. Sprawdź nazwę agenta, zadanie i opcje.",
          },
          unauthorized: {
            title: "Brak autoryzacji",
            description:
              "Wymagane logowanie. Sprawdź rolę administratora lub logowanie w CLI dostawcy.",
          },
          internal: {
            title: "Wykonanie nie powiodło się",
            description:
              "Proces agenta kodowania nie uruchomił się lub uległ awarii.",
          },
          binaryMissing: {
            title:
              "{{bin}} nie jest zainstalowany na tej instancji. Zainstaluj go albo wybierz innego dostawcę.",
            description:
              "Nie znaleziono CLI agenta kodowania w PATH tego serwera.",
          },
          internalExitCode: {
            title: "Wykonanie nie powiodło się (exit {{exitCode}})",
            description:
              "Proces agenta kodowania zakończył się z niezerowym kodem wyjścia.",
          },
          forbidden: {
            title: "Zabronione",
            description:
              "Odmowa dostępu. Sprawdź uprawnienia u wybranego dostawcy.",
          },
          notFound: {
            title: "Nie znaleziono",
            description:
              "Nie znaleziono agenta, pliku z zadaniem ani katalogu roboczego.",
          },
          vibeCoderRedirect: {
            title: "Użyj ai-run z vibe-coder zamiast tego",
            description:
              "Agent kodowania jest ustawiony na vibe-coder. Użyj narzędzia ai-run ze skillem vibe-coder.",
          },
          network: {
            title: "Błąd sieci",
            description:
              "Dostawca lub agent kodowania jest chwilowo niedostępny.",
          },
          unknown: {
            title: "Nieznany błąd",
            description: "Nieoczekiwany błąd podczas wykonania.",
          },
          unsaved: {
            title: "Niezapisane zmiany",
            description: "Wykryto konflikt niezapisanych zmian.",
          },
          conflict: {
            title: "Konflikt",
            description:
              "Inna sesja już działa pod tą nazwą albo zapisany wątek należy do innego dostawcy.",
          },
          detail: "Operacja agenta nie powiodła się: {{detail}}",
        },
        backButton: {
          label: "Wstecz",
        },
        submitButton: {
          label: "Uruchom",
          loadingText: "Działa...",
        },
        success: {
          title: "Agent kodowania zakończony",
          description:
            "Agent kodowania zakończył pracę. Jeśli wyjście jest puste, wynik zostanie dostarczony do wątku.",
        },
        widget: {
          runningBatch: "Działa...",
          runningInteractive: "Uruchamianie interaktywnej sesji terminala...",
          escalated: "Działa w tle. Wynik zostanie dostarczony po zakończeniu.",
          taskIdLabel: "ID zadania",
          outputLabel: "Wyjście",
          interactiveSessionLaunched:
            "Interaktywna sesja uruchomiona w terminalu.",
          copyOutput: "Kopiuj",
          copied: "Skopiowano!",
          interactive: "Interaktywny",
          emptyPromptHint:
            "Wpisz zadanie poniżej, aby uruchomić agenta kodowania",
          agentNamePlaceholder: "Nazwa agenta (opcjonalnie)",
        },
      },
    },
    say: {
      post: {
        title: "Pokieruj agentem kodowania",
        titleShort: "Pokieruj agentem",
        description:
          "Przekaż wskazówki działającemu agentowi. Codex i Antigravity dostaną je w trakcie tury. Gdy żadna tura nie może ich przyjąć, a w Claude Code zawsze, poczekają na następne uruchomienie pod tą nazwą.",
        success: {
          title: "Wiadomość dostarczona",
          description: "Wiadomość została przekazana do uruchomionego agenta.",
        },
        fields: {
          message: {
            label: "Wiadomość",
            description: "Wskazówka do wstrzyknięcia w bieżącą turę.",
          },
          messageFile: {
            label: "Plik z wiadomością",
            description:
              "Ścieżka do pliku z wiadomością względem bieżącego katalogu roboczego.",
          },
          queued: { label: "Zapisano na następną turę" },
          delivered: {
            label: "Dostarczono",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Przerwij pracę agenta kodowania",
        titleShort: "Przerwij agenta",
        description:
          "Przerwij turę w Codex, Antigravity lub Claude Code. Aby wznowić rozmowę, użyj tej samej nazwy agenta.",
        success: {
          title: "Zlecono przerwanie",
          description: "Wysłano sygnał przerwania do agenta kodowania.",
        },
        fields: {
          interrupted: {
            label: "Wysłano przerwanie",
          },
          noInterrupt: {
            label: "Brak aktywnej tury",
          },
        },
      },
    },
    list: {
      post: {
        title: "Pokaż agentów kodowania",
        titleShort: "Lista agentów",
        description:
          "Wyświetl aktywnych i zapisanych agentów. Podaj --name=<name> --lines=0, aby pobrać ostatnią odpowiedź końcową bez dziennika.",
        success: {
          title: "Lista agentów gotowa",
          description: "Wczytano aktywnych i zapisanych agentów kodowania.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agenci",
          },
          noAgents: {
            label: "Brak trwałych agentów kodowania.",
          },
          lines: {
            label: "Wiersze dziennika",
            description:
              "Ustaw 0 i podaj nazwę agenta, aby pobrać ostatnią odpowiedź końcową bez dziennika.",
          },
          tail: {
            label: "Ostatnie wpisy",
          },
          emptyTail: {
            label: "Dziennik jest pusty.",
          },
          lastMessage: {
            label: "Ostatnia odpowiedź",
          },
          lastError: {
            label: "Ostatni błąd",
          },
          startedAt: {
            label: "Rozpoczęto",
          },
          finishedAt: {
            label: "Zakończono",
          },
        },
      },
    },
  },
};
