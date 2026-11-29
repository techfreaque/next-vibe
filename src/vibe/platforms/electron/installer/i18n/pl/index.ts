import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "zbudowane na next-vibe",
  },
  rail: {
    steps: {
      welcome: "Start",
      folder: "Folder",
      tools: "Narzędzia",
      source: "Pobieranie",
      configure: "Konfiguracja",
      launch: "Uruchomienie",
      finish: "Gotowe",
    },
    language: "Język",
    themeLight: "Tryb jasny",
    themeDark: "Tryb ciemny",
    version: "Wersja {{version}}",
  },
  common: {
    back: "Wstecz",
    continue: "Dalej",
    retry: "Spróbuj ponownie",
    showDetails: "Pokaż szczegóły",
    hideDetails: "Ukryj szczegóły",
    pending: "Czeka",
    working: "W toku",
    done: "Gotowe",
    failed: "Błąd",
    skipped: "Pominięte",
    copy: "Kopiuj",
    copied: "Skopiowano",
    recommended: "Polecane",
    whatNow: "Jak to naprawić",
    noOutput: "Na razie brak wyników.",
  },
  welcome: {
    title: "Twoja własna platforma AI. Na Twoim komputerze.",
    subtitle:
      "Ten instalator skonfiguruje unbottled.ai w kilku kliknięciach. Bez terminala, bez hasła systemowego.",
    points: {
      tools: {
        title: "Pobiera narzędzia",
        body: "Sprawdza git i Bun. Brakujące instaluje w Twoim folderze użytkownika.",
      },
      folder: {
        title: "Pobiera unbottled.ai",
        body: "Do wybranego przez Ciebie folderu. Standardowa kopia albo prywatna na Twoim GitHubie.",
      },
      run: {
        title: "Uruchamia i loguje",
        body: "Tworzy Twój login admina, łączy AI i otwiera unbottled.ai w przeglądarce.",
      },
    },
    duration:
      "Zajmuje od 5 do 15 minut, zależnie od łącza. Potrzebuje około 5 GB wolnego miejsca.",
    start: "Zacznij instalację",
  },
  launcher: {
    resetDone: "Nowe hasło zapisane. Zaloguj się nim.",
    resetSave: "Zapisz i uruchom ponownie",
    newPassword: "Nowe hasło administratora",
    resetPassword: "Zresetuj hasło administratora",
    updateFailed:
      "Aktualizacja nie powiodła się. Kopia ma lokalne zmiany albo brak połączenia.",
    updated: "Zaktualizowano i uruchomiono.",
    update: "Aktualizuj",
    title: "unbottled.ai",
    subtitle: "Twoja kopia na tym komputerze.",
    folder: "Folder",
    address: "Adres",
    running: "Działa",
    stopped: "Nie działa",
    start: "Uruchom unbottled.ai",
    starting: "Uruchamiam unbottled.ai",
    open: "Otwórz unbottled.ai",
    stop: "Zatrzymaj",
    failed: "unbottled.ai się nie uruchomiło.",
    another: "Zainstaluj kolejną kopię",
  },
  folder: {
    useInside: "Użyj nowego folderu w środku",
    title: "Gdzie ma zamieszkać unbottled.ai?",
    subtitle:
      "Wybierz nowy lub pusty folder. Istniejący folder unbottled.ai też się nada: instalacja pójdzie dalej z nim i niczego nie nadpisze.",
    label: "Folder instalacji",
    browse: "Przeglądaj",
    pickerTitle: "Wybierz folder unbottled.ai",
    status: {
      new: "Nowy folder. Utworzymy go za Ciebie.",
      empty: "Pusty folder. Wszystko gotowe.",
      checkout:
        "unbottled.ai już tu jest. Twoje pliki zostają bez zmian, instalacja leci dalej z tą kopią.",
      occupied: "W tym folderze są inne pliki. Wybierz pusty albo nowy folder.",
      file: "To plik, nie folder. Wybierz inne miejsce.",
      unwritable:
        "Nie masz tu uprawnień do zapisu. Wybierz folder w swoim katalogu domowym.",
    },
  },
  tools: {
    title: "Pobieramy narzędzia",
    subtitle:
      "unbottled.ai potrzebuje git i Bun. Czego brakuje, trafia do Twojego folderu użytkownika. Bez uprawnień admina.",
    git: {
      title: "git",
      body: "Pobiera unbottled.ai i jego aktualizacje.",
    },
    bun: {
      title: "Bun",
      body: "Uruchamia unbottled.ai. Szybkie środowisko JavaScript.",
    },
    ready: "Oba narzędzia są gotowe.",
  },
  source: {
    preparing: "Przygotowanie pobierania",
    subtitleRunning:
      "Pobieranie trwa. Możesz dalej pracować, to dzieje się samo.",
    title: "Pobierz unbottled.ai",
    subtitle: "Wybierz rodzaj kopii. Większości wystarczy standardowa.",
    public: {
      title: "Standardowa kopia",
      body: "Pobiera unbottled.ai z GitHuba. Aktualizacje pobierasz, kiedy chcesz.",
    },
    private: {
      title: "Prywatna kopia na Twoim GitHubie",
      body: "Dla tych, którzy zmieniają kod. Wymaga darmowego konta GitHub. Aktualizacje nadal docierają.",
      noAccount: "Nie masz konta GitHub? Załóż je",
    },
    summary: {
      public: "Standardowa kopia z GitHuba",
      private: "Prywatna kopia na Twoim GitHubie: {{repo}}",
    },
    existing: "Używam kopii unbottled.ai, która już jest w {{dir}}.",
    github: {
      checking: "Sprawdzam logowanie do GitHuba",
      missing:
        "GitHub CLI nie jest jeszcze zainstalowane. Instalator pobierze je do Twojego folderu użytkownika.",
      install: "Pobierz GitHub CLI",
      installing: "Pobieram GitHub CLI",
      installFailed: "Nie udało się pobrać GitHub CLI: {{error}}",
      signInTitle: "Zaloguj się do GitHuba",
      signInBody:
        "Zatwierdź ten instalator na github.com. unbottled.ai niczego nie zapisuje.",
      signIn: "Zaloguj przez GitHub",
      codeLabel: "Twój jednorazowy kod",
      openGithub: "Skopiuj kod i otwórz GitHub",
      waiting: "Czekam na Twoje zatwierdzenie na github.com",
      signInFailed:
        "Logowanie do GitHuba nie zostało dokończone. Spróbuj ponownie.",
      signedIn: "Zalogowano jako {{user}}",
      repoName: "Nazwa repozytorium",
      repoHint:
        "Zostanie utworzone jako prywatne repozytorium na Twoim koncie.",
      repoInvalid: "Używaj liter, cyfr, kropek, myślników lub podkreślników.",
      needSignIn: "Najpierw zaloguj się do GitHuba.",
    },
    progress:
      "{{received}} z około {{total}} MB, {{speed}} MB/s, jeszcze około {{minutes}} min",
    progressReceived: "{{received}} z około {{total}} MB",
    cancel: "Anuluj",
    cancelled:
      "Pobieranie anulowane. Częściowo pobrane pliki zostały usunięte.",
    start: "Pobierz",
    startPrivate: "Pobierz i utwórz prywatną kopię",
    tasks: {
      clone: {
        title: "Pobierz unbottled.ai",
        body: "Około 1 GB.",
      },
      github: {
        title: "Utwórz prywatną kopię",
        body: "Nowe prywatne repozytorium, potem wysyłka.",
      },
      dependencies: {
        title: "Zainstaluj pakiety",
        body: "Biblioteki, na których działa unbottled.ai.",
      },
    },
    ready: "unbottled.ai jest pobrane i gotowe do konfiguracji.",
  },
  configure: {
    title: "Zrób to po swojemu",
    subtitle:
      "Twoje AI i Twój login admina. Zapisane tylko w Twoim folderze unbottled.ai.",
    admin: {
      title: "Login admina do Twojej kopii",
      body: "Nowy login do unbottled.ai na tym komputerze. To nie jest Twoje konto unbottled.ai.",
      email: "E-mail",
      emailPlaceholder: "ty@przyklad.pl",
      password: "Hasło",
      passwordPlaceholder: "Co najmniej 8 znaków",
      show: "Pokaż hasło",
      hide: "Ukryj hasło",
      useAccountEmail: "Użyj mojego e-maila z unbottled.ai",
    },
    ai: {
      title: "Połączenie z AI",
      unbottled: {
        title: "Konto unbottled.ai",
        short: "Twoje kredyty, każdy model",
        body: "Konto, którego już używasz na unbottled.ai. Żadnych kluczy API do pilnowania.",
        email: "E-mail do unbottled.ai",
        password: "Hasło do unbottled.ai",
        signup: "Nie masz konta? Załóż je za darmo",
      },
      openrouter: {
        title: "Klucz OpenRouter",
        short: "Własny klucz",
        body: "Płacisz OpenRouter bezpośrednio za to, czego używasz.",
        key: "Klucz API",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "Zdobądź klucz na openrouter.ai",
      },
      later: {
        title: "Ustaw później",
        short: "Połącz w aplikacji",
        body: "Wystartuj bez AI. Dostawcę podłączysz w aplikacji w dowolnej chwili.",
      },
    },
    keep: {
      title: "Zostaw moje obecne ustawienia",
      body: "Ten folder jest już skonfigurowany. Login admina i klucze AI zostają bez zmian.",
    },
    checking: "Sprawdzam Twój login do unbottled.ai",
    errors: {
      email: "Wpisz poprawny adres e-mail.",
      password: "Użyj co najmniej 8 znaków.",
      unbottled: "Wpisz e-mail i hasło do unbottled.ai.",
      unbottledInvalid: "Zły e-mail lub hasło do unbottled.ai.",
      unbottledUnreachable:
        "Nie można teraz połączyć się z unbottled.ai. Przejdź dalej i połącz później w aplikacji albo spróbuj ponownie.",
      openrouter: "Wklej swój klucz API OpenRouter.",
    },
    submit: "Zapisz i uruchom",
  },
  launch: {
    title: "Uruchamiam unbottled.ai",
    subtitle:
      "Przy pierwszym starcie wszystko kompiluje się raz. Daj mu minutę lub dwie.",
    tasks: {
      config: {
        title: "Zapisz ustawienia",
        body: "Zapisane w Twoim folderze unbottled.ai.",
      },
      server: {
        title: "Uruchom unbottled.ai",
        body: "Działa tylko na tym komputerze.",
      },
      account: {
        title: "Połącz unbottled.ai",
        body: "Łączy Twoje konto z tą kopią.",
      },
    },
    accountFailed:
      "Nie udało się połączyć Twojego konta unbottled.ai. Sprawdź e-mail i hasło albo połącz je później w aplikacji.",
    skipAccount: "Połącz później",
    ready: "unbottled.ai działa.",
  },
  finish: {
    title: "unbottled.ai działa",
    subtitle: "Otwórz unbottled.ai i zaloguj się loginem admina.",
    address: "Adres",
    folder: "Folder",
    adminLogin: "Login admina",
    privateRepo: "Prywatne repozytorium",
    open: "Otwórz unbottled.ai",
    openFolder: "Otwórz folder",
    stop: "Zatrzymaj unbottled.ai",
    stopped:
      "unbottled.ai jest zatrzymane. Otwórz ten instalator ponownie, żeby je uruchomić.",
    close: "Zamknij instalator",
    background:
      'unbottled.ai działa dalej po zamknięciu tego okna. Z włączonym "Uruchamiaj po zalogowaniu" wróci też po restarcie.',
  },
  autostart: {
    title: "Uruchamiaj po zalogowaniu",
    body: "unbottled.ai startuje w tle, gdy zalogujesz się do komputera.",
  },
  errors: {
    generic: "Coś poszło nie tak.",
    unexpected: "Nieoczekiwany błąd: {{error}}",
  },
};
