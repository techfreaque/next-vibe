import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Pięciogodzinne limity planów AI",
    weeklyQuotas: "Tygodniowe limity planów AI",
  },
  tags: { providers: "Dostawcy AI" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Usuń klucz",
    models: "Modele: {{count}}.",
    more: "Inni dostawcy: {{group}}",
    connected: "Połączeni",
    title: "Dostawcy AI",
    description:
      "Wszyscy dostawcy AI w jednym miejscu: logowania, limity, klucze API i salda. Na górze to, czym trzeba się zająć.",
    refresh: "Sprawdź ponownie",
    refreshDescription:
      "Zapytaj wszystkich dostawców jeszcze raz, zamiast pokazywać dane z ostatniej minuty.",
    subscriptions: "Subskrypcje programistyczne na tym serwerze",
    subscriptionsHint:
      "Konta Claude, Codex i Antigravity, na których działają agenci administratora.",
    servers: "Własne serwery AI",
    facts: "Lokalizacja i umowa",
    editFacts: "Lokalizacja i umowa",
    quotas: "Limity",
    keys: "Klucze API",
    writable: "Tutaj można zapisywać klucze",
    attention: "Wymaga uwagi",
    rules: "Zasady użycia",
    back: "Wstecz",
    signedOut: "Wylogowano",
    signedIn: "Zalogowano",
    signIn: "Zaloguj się",
    signInAgain: "Zaloguj się ponownie",
    addAccount: "Dodaj konto",
    addKey: "Dodaj klucz",
    replaceKey: "Zmień klucz",
    topUp: "Doładuj konto",
    moreActions: "Więcej: {{name}}",
    openAccount: "Otwórz konto",
    readOnly: "Ten serwer bierze klucze ze swojego środowiska. Zmień je tam.",
    balance: "Saldo {{amount}}",
    credits: "Kredyty: {{amount}}",
    lowBelow: "Niskie przy {{amount}} lub mniej",
    pausedUntil: "Wstrzymano do {{time}}",
    asOf: "Stan na {{time}}",
    search: "Szukaj po dostawcy lub ofercie",
    noMatch: "Żaden dostawca nie pasuje do wyszukiwania.",
    states: {
      removed: "Usunięty, używany do restartu",
      rejected: "Klucz odrzucony",
      empty: "Saldo wyczerpane",
      paused: "Dostawca odmawia",
      low: "Niskie saldo",
      unreachable: "Brak odpowiedzi",
      restart: "Zapisany, zadziała po restarcie",
      working: "Działa",
      saved: "Zapisany, niesprawdzony",
      missing: "Brak klucza",
    },
  },
  key: {
    remove: {
      done: "Klucz usunięty. Uruchom serwer ponownie, żeby przestał go używać.",
      submit: "Usuń klucz",
      description:
        "Klucz zostanie tu usunięty. Po następnym restarcie modele, które działają tylko u tego dostawcy, przestaną odpowiadać. U dostawcy klucz pozostaje ważny, dopóki go tam nie usuniesz.",
      title: "Usuń klucz dostawcy",
    },
    bringsSome: "Modele z tym kluczem: {{count}}, w tym {{models}}.",
    brings: "Ten klucz daje: {{models}}.",
    title: "Klucz dostawcy",
    description:
      "Sprawdza klucz API u dostawcy i go zapisuje. Odrzucony klucz nie zostaje zapisany.",
    envKey: "Ustawienie",
    envKeyDescription:
      "Nazwa ustawienia klucza, na przykład OPENROUTER_API_KEY.",
    apiKey: "Klucz API",
    apiKeyDescription: "Przed zapisaniem sprawdzamy go darmowym zapytaniem.",
    provider: "Dostawca",
    checked: "Sprawdzony u dostawcy",
    balance: "Saldo",
    submit: "Sprawdź i zapisz",
    checking: "Sprawdzam klucz…",
    saved: "Klucz zapisany.",
    savedWorks: "{{provider}} przyjął klucz. Jest zapisany.",
    savedUnchecked:
      "Klucz {{provider}} jest zapisany. Tu nie ma darmowego testu, więc dopiero pierwsze zapytanie pokaże, czy działa.",
    restart: "Uruchom serwer ponownie, żeby go użyć.",
    restartInSetup:
      "Na końcu konfiguracji serwer uruchomi się ponownie i zacznie go używać. Teraz nie musisz nic więcej robić.",
    getKey: "Zdobądź klucz w {{provider}}",
    errors: {
      unknownProvider: "Żaden dostawca nie używa tego ustawienia.",
      rejected:
        "{{provider}} odrzucił ten klucz. Nic się nie zmieniło. Sprawdź, czy skopiowano go w całości.",
    },
  },
  accounts: {
    title: "Konta Claude",
    description:
      "Pokazuje konta Claude dostępne dla agentów, ich limity i konto, z którego skorzysta następne zadanie.",
    intro:
      "Każde zadanie trafia na konto, które trzeba zużywać najszybciej, żeby do tygodniowego resetu doszło do 100%. Trwająca rozmowa zostaje na swoim koncie, dopóki jej pamięć podręczna jest aktywna.",
    refresh: "Zmierz ponownie",
    refreshDescription:
      "Sprawdza konta, których ostatni pomiar ma co najmniej godzinę. Kosztuje jedną krótką odpowiedź na konto. Odczyt sprzed resetu jest sprawdzany od razu.",
    account: "Konto",
    email: "E-mail",
    main: "Konto główne",
    numbered: "Konto {{number}}",
    add: "Dodaj konto",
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
      "Sprawdza Antigravity od razu. Claude Code i Codex tylko wtedy, gdy ich ostatni odczyt ma co najmniej godzinę. Odczyt sprzed resetu jest sprawdzany od razu.",
    weekly: "Tydzień",
    fiveHour: "Pięć godzin",
    capturedAt: "Czas zapisu",
    snapshotAgeHours: "Wiek odczytu w godzinach",
    stale: "Nieaktualny odczyt",
    probeError: "Ostatni odczyt limitu się nie udał",
    recommend: "Polecany dostawca",
    unavailable: "Brak danych",
    windowSummary:
      "{{title}} · zużyto {{used}}% · cel {{target}} · odnowienie {{reset}}",
    windowReset: "{{title}} · zresetowany, jeszcze bez pomiaru",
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
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje wartości albo jest nieprawidłowa.",
    },
    network: {
      title: "Brak połączenia",
      description: "Serwer nie odpowiada.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, żeby zarządzać dostawcami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Dostawcami zarządzają tylko administratorzy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Taki dostawca nie istnieje.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wczytać lub zapisać dostawców.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ustawienia zmieniły się w międzyczasie. Odśwież i spróbuj ponownie.",
    },
  },
};
