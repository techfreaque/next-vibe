import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    policy: "Polityka zużycia",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Bez limitu dziś (do północy)",
    "burn-until-reset": "Zużyj do resetu",
    pause: "Wstrzymaj źródło",
    clear: "Usuń nadpisanie",
    none: "Brak",
  },
  reasons: {
    eligible: "Dostępne",
    paused: "Wstrzymane",
    unknown: "Nieznany limit",
    exhausted: "Wyczerpane",
    reserve: "Rezerwa właściciela",
    pace: "Powyżej tempa",
    source_weekly_budget: "Osiągnięto tygodniowy budżet źródła",
    source_run_budget: "Przekroczono limit wartości na uruchomienie",
    grant_required: "Wymagane uprawnienie użytkownika",
    grant_denied: "Uprawnienie użytkownika wyłączone",
    grant_weekly_budget: "Osiągnięto tygodniowy budżet użytkownika",
    raw_host_tools_forbidden: "Narzędzia hosta wymagają uprawnień właściciela",
  },
  windows: {
    weekly: "Tygodniowe",
    fiveHour: "Pięciogodzinne",
  },
  settings: {
    get: {
      title: "Polityki zużycia źródeł",
      titleShort: "Polityka zużycia",
      description:
        "Przeglądaj tempo limitów dla źródeł, rezerwę właściciela, aktywne nadpisania, budżety oraz uprawnienia użytkowników.",
      success: {
        title: "Polityki załadowane",
        description: "Załadowano polityki źródeł i uprawnienia użytkowników.",
      },
      fields: {
        refresh: {
          label: "Odśwież limity dostawców",
          description:
            "Pobierz bieżące odczyty Codex i Antigravity przed oceną tempa.",
        },
        policies: { label: "Polityki źródeł" },
        grants: { label: "Uprawnienia użytkowników" },
        recommend: { label: "Zalecane źródło autonomiczne" },
        recommendOwnerInteractive: { label: "Zalecane źródło właściciela" },
        evaluatedAt: { label: "Czas oceny" },
      },
      widget: {
        back: "Wróć",
        refreshButton: "Odśwież",
        editPolicy: "Edytuj politykę",
        setOverride: "Nadpisanie",
        manageGrants: "Uprawnienia",
        configuredSources: "Skonfigurowane źródła",
        activeOverrides: "Aktywne nadpisania",
        grantedUsers: "Aktywne uprawnienia",
        recommendedLabel: "Rekomendacja autonomiczna",
        ownerRecommendedLabel: "Rekomendacja właściciela",
        unavailable: "Niedostępne",
        usedTargetSummary: "{{used}}% zużyto / cel {{target}}%",
        usedNoTargetSummary: "{{used}}% zużyto",
        ceilingSummary: "Limit autonomiczny {{ceiling}}%",
        reserveValue: "{{percent}}% rezerwy",
        resetDayReserveValue: "{{percent}}% rezerwy w dniu resetu",
        burnHoursValue: "{{hours}} godz. spalania",
        overrideActive: "{{mode}} do {{expiresAt}}",
        overrideNone: "Brak aktywnego nadpisania",
        budgetsSummary: "Tydzień {{weekly}} · Na uruchomienie {{perRun}}",
        noLimit: "Bez limitu",
        hostToolsNotice:
          "Uprawnienia użytkowników dotyczą wyłącznie dostępu do modeli i nigdy nie odblokowują narzędzi hosta ani opcji repozytorium.",
        emptyGrants: "Brak skonfigurowanych uprawnień użytkowników.",
        grantAllowed: "Dozwolone",
        grantDenied: "Zablokowane",
        grantBudget: "Tygodniowy limit wartości: {{budget}}",
        noGrantsYet:
          "Dopóki nie dodasz uprawnienia, tylko właściciel instancji może korzystać z subskrypcji.",
        pausedLabel: "Wstrzymane",
        enabledLabel: "Tempo włączone",
        disabledLabel: "Tempo wyłączone",
        timezoneLabel: "Strefa czasowa",
        resetsAtLabel: "Reset o",
        statusLabel: "Status",
        reserveLabel: "Efektywna rezerwa",
        overrideLabel: "Aktywne nadpisanie",
        budgetsLabel: "Budżety",
      },
    },
    put: {
      title: "Zaktualizuj politykę źródła",
      titleShort: "Edytuj politykę",
      description:
        "Skonfiguruj tempo, rezerwę właściciela, rezerwę dnia resetu, godziny spalania, strefę czasową i opcjonalne budżety USD.",
      success: {
        title: "Polityka zapisana",
        description: "Zaktualizowano politykę tempa i budżetu źródła.",
      },
      submit: "Zapisz politykę",
      fields: {
        source: {
          label: "Źródło",
          description:
            "Identyfikator źródła (np. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Tempo włączone",
          description:
            "Równomiernie rozkładaj autonomiczne zużycie w oknach tygodniowym i pięciogodzinnym.",
        },
        reservePercent: {
          label: "Rezerwa właściciela (%)",
          description:
            "Procent zachowany dla bezpośrednich interaktywnych zapytań właściciela (1-100).",
        },
        resetDayReservePercent: {
          label: "Rezerwa dnia resetu (%)",
          description:
            "Opcjonalna niższa rezerwa po lokalnej północy w dniu tygodniowego resetu.",
        },
        burnHours: {
          label: "Godziny spalania końcowego",
          description:
            "Godziny przed tygodniowym resetem, gdy tempo liniowe podnosi się do rezerwy (0-168).",
        },
        timezone: {
          label: "Strefa czasowa właściciela",
          description:
            "Strefa IANA używana dla wygasania o lokalnej północy i dnia resetu (np. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Maks. wartość na uruchomienie (USD)",
          description:
            "Opcjonalny limit wartości jednego uruchomienia według cennika, w USD.",
        },
        weeklyBudgetUsd: {
          label: "Tygodniowy budżet wartości (USD)",
          description: "Opcjonalny tygodniowy budżet w USD dla tego źródła.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Ustaw nadpisanie źródła",
      titleShort: "Nadpisanie źródła",
      description:
        "Tymczasowo nadpisz tempo przez free-today, burn-until-reset, pause lub usuń aktywne nadpisanie.",
      success: {
        title: "Nadpisanie zaktualizowane",
        description: "Zaktualizowano nadpisanie polityki źródła.",
      },
      submit: "Zastosuj nadpisanie",
      cleared: "Usunięto nadpisanie dla {{source}}.",
      applied: "Nadpisanie {{mode}} aktywne dla {{source}} do {{expiresAt}}.",
      fields: {
        source: {
          label: "Źródło",
          description: "Źródło, którego dotyczy nadpisanie.",
        },
        mode: {
          label: "Tryb nadpisania",
          description:
            "free-today wygasa o lokalnej północy lub przy resecie; burn-until-reset przy resecie tygodniowym; pause blokuje wszystko; clear usuwa.",
        },
        override: { label: "Aktywne nadpisanie" },
        timezone: { label: "Strefa czasowa" },
      },
      errors: {
        burnRequiresReset:
          "Nie można ustawić burn-until-reset dla {{source}}: brak przyszłego czasu tygodniowego resetu. Najpierw odśwież limity.",
      },
    },
  },
  grants: {
    get: {
      title: "Uprawnienia źródeł użytkowników",
      titleShort: "Uprawnienia",
      description:
        "Wyświetl uprawnienia dostępu do źródeł dla użytkowników i opcjonalne budżety tygodniowe.",
      success: {
        title: "Uprawnienia załadowane",
        description: "Załadowano uprawnienia użytkowników.",
      },
      fields: {
        userId: {
          label: "ID użytkownika",
          description: "Opcjonalny filtr UUID użytkownika.",
        },
        source: {
          label: "Źródło",
          description: "Opcjonalny filtr źródła.",
        },
        grants: { label: "Uprawnienia" },
      },
      widget: {
        back: "Wróć",
        addGrant: "Ustaw uprawnienie",
        revoke: "Cofnij",
        empty: "Nie znaleziono pasujących uprawnień.",
        hostToolsNotice:
          "Uprawnienia dotyczą tylko dostępu do modeli; narzędzia hosta i opcje repozytorium pozostają dla właściciela.",
      },
    },
    put: {
      title: "Ustaw uprawnienie użytkownika",
      titleShort: "Ustaw uprawnienie",
      description:
        "Przyznaj lub odbierz użytkownikowi dostęp do źródła z opcjonalnym tygodniowym budżetem USD. Nigdy nie odblokowuje narzędzi hosta.",
      success: {
        title: "Uprawnienie zapisane",
        description: "Zapisano uprawnienie użytkownika.",
      },
      submit: "Zapisz uprawnienie",
      fields: {
        userId: {
          label: "ID użytkownika",
          description: "UUID lokalnego użytkownika.",
        },
        source: {
          label: "Źródło",
          description: "Identyfikator źródła (np. claude-code lub codex).",
        },
        allowed: {
          label: "Dozwolone",
          description: "Zezwól lub zablokuj dostęp tego użytkownika do źródła.",
        },
        weeklyValueBudgetUsd: {
          label: "Tygodniowy budżet wartości (USD)",
          description:
            "Opcjonalny tygodniowy budżet w USD dla tego użytkownika w tym źródle.",
        },
      },
      errors: {
        userNotFound: "Nie znaleziono użytkownika {{userId}}.",
      },
    },
    delete: {
      title: "Usuń uprawnienie użytkownika",
      titleShort: "Usuń uprawnienie",
      description: "Usuń uprawnienie źródła dla użytkownika.",
      success: {
        title: "Uprawnienie usunięte",
        description: "Usunięto uprawnienie użytkownika.",
      },
      submit: "Usuń uprawnienie",
      fields: {
        userId: {
          label: "ID użytkownika",
          description: "UUID użytkownika.",
        },
        source: {
          label: "Źródło",
          description: "Identyfikator źródła.",
        },
        deleted: { label: "Usunięto" },
      },
    },
  },
  errors: {
    unknownSource:
      "Nieznane źródło '{{source}}'. Prawidłowe źródła: {{validSources}}.",
    policyUnavailable:
      "Nie udało się odczytać zasad korzystania ze źródła. Spróbuj ponownie, gdy będą dostępne.",
    validation: {
      title: "Błąd walidacji",
      description:
        "Sprawdź źródło, wartości tempa, strefę czasową lub dane uprawnienia.",
    },
    unauthorized: {
      title: "Brak autoryzacji",
      description:
        "Zaloguj się jako właściciel instancji, aby zarządzać politykami.",
    },
    forbidden: {
      title: "Zabronione",
      description:
        "Tylko właściciel instancji może przeglądać lub edytować polityki zużycia.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono użytkownika ani rekordu polityki.",
    },
    internal: {
      title: "Błąd polityki",
      description: "Nie udało się odczytać lub zapisać polityki zużycia.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie można połączyć się z serwerem.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsaved: {
      title: "Niezapisane zmiany",
      description: "Wykryto konflikt niezapisanych zmian.",
    },
    conflict: {
      title: "Konflikt",
      description: "Wystąpiła sprzeczna aktualizacja.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) jest wstrzymany przez nadpisanie do {{overrideExpiry}}. {{details}}",
      exhausted:
        "Limit {{window}} dla {{model}} ({{source}}) został wyczerpany ({{used}}% zużyto, reset {{resetsAt}}). {{details}}",
      reserve:
        "Limit {{window}} dla {{model}} ({{source}}) osiągnął rezerwę właściciela ({{used}}% zużyto, {{reserve}}% rezerwy, cel {{target}}, reset {{resetsAt}}). Bezpośrednie interaktywne zapytania właściciela nadal mogą korzystać z rezerwy. {{details}}",
      pace: "Limit {{window}} dla {{model}} ({{source}}) wyprzedza tempo ({{used}}% zużyto vs {{target}} cel, {{reserve}}% rezerwy, reset {{resetsAt}}). Zadania autonomiczne będzie można uruchamiać ponownie od {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) nie ma aktualnego odczytu resetu limitu dla autonomicznego tempa ({{reserve}}% rezerwy). Odśwież zużycie lub uruchom interaktywnie jako właściciel. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) nie ma aktualnego pomiaru limitu dla autonomicznego tempa ({{reserve}}% rezerwy): odczyt na żywo zakończył się błędem {{error}}. Uruchom interaktywnie jako właściciel albo napraw CLI. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) osiągnął tygodniowy budżet ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) przekracza limit na uruchomienie ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) wymaga wyraźnego uprawnienia właściciela dla Twojego konta.",
      grantDenied:
        "Dostęp Twojego konta do {{model}} ({{source}}) jest wyłączony polityką właściciela.",
      grantWeeklyBudget:
        "Twój tygodniowy budżet wartości dla {{model}} ({{source}}) został wyczerpany ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) nie może odblokować narzędzi hosta dla kont niebędących właścicielem.",
      overrideDetail: "Aktywne nadpisanie: {{mode}} do {{expiresAt}}.",
      noOverrideDetail: "Aktywne nadpisanie: brak.",
      unavailable: "niedostępne",
    },
    noEligibleRoute: {
      header:
        "Żadna zainstalowana natywna subskrypcja nie jest obecnie dostępna: {{summary}}",
      notInstalled: "{{source}}: CLI nie jest zainstalowane",
      candidateDetail:
        "{{source}}: {{reason}} (zużyto {{used}}, cel {{target}}, rezerwa {{reserve}}%, nadpisanie {{override}})",
    },
  },
};
