import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Własny czat AI z ChatGPT, Claude i Gemini",
    description:
      "Korzystaj z konta ChatGPT, Claude lub Google we własnym czacie AI, także w zadaniach cyklicznych. Konto {{appName}} daje dostęp do modeli bez cenzury.",
    category: "Self-Host",
    imageAlt: "{{appName}} na własnym komputerze",
    keywords:
      "self-host, własny serwer, czat AI na własnym serwerze, next-vibe, {{appName}}, open source, prywatna AI, lokalna AI, AI bez cenzury, księgowość na własnym serwerze, ERP open source, CRM na własnym serwerze",
  },
  hero: {
    badge: "Darmowe i open source",
    title: "Za AI już płacisz.",
    titleHighlight: "Korzystaj z niej we własnym czacie.",
    subtitle:
      "{{appName}} jest darmowy, otwarty i działa na twoim laptopie lub serwerze. Czaty, agenci i zadania cykliczne lecą na twoim abonamencie ChatGPT, Claude lub Google, za 0 USD za token. Modele bez cenzury dostajesz z kontem {{appName}}.",
    ctaStart: "Pobierz instalator",
    ctaGithub: "Zobacz na GitHubie",
    ctaMeta: "Windows, macOS i Linux. Wersja {{version}}.",
    facts: {
      free: "Instalacja za darmo",
      uncensored: "Bez cenzury od {{subPrice}} miesięcznie",
      license: "MIT + GPL-3.0 (rdzeń frameworka)",
      data: "Czaty zostają w twojej bazie danych",
    },
    receipt: {
      caption:
        "Szara linijka to twój paragon: 0 USD realnego kosztu na abonamencie ChatGPT. Widzi ją tylko właściciel.",
      question:
        "Mój kontener z Postgresem restartuje się co noc o 3:00, a w logu jest out of memory. Maszyna ma 4 GB. Od czego zacząć?",
      answer:
        "3:00 wskazuje na zaplanowane zadanie, a nie na zwykły ruch. Sprawdź po kolei:\n\n1. **Co startuje o 3:00.** `crontab -l` i `systemctl list-timers`. Zwykle winne są kopie zapasowe i zadania `VACUUM`.\n2. **Ustawienia pamięci Postgresa.** Przy 4 GB trzymaj `shared_buffers` w okolicach 1 GB, a `maintenance_work_mem` najwyżej na 256 MB.\n3. **Limit kontenera.** Bez `mem_limit` jądro samo wybiera ofiarę. Ustaw limit, żeby padało zadanie, a nie baza.\n\nWyślij mi crontab, a znajdę to zadanie.",
    },
  },
  proof: {
    since: "Open source od {{sinceYear}} roku (next-vibe)",
    same: "Ten sam kod, na którym działa {{appName}}",
    license: "MIT + GPL-3.0 (rdzeń frameworka)",
  },
  power: {
    ctaNote: "Najpierw instalacja, potem wybór AI w kreatorze",
    eyebrow: "Wybierz AI",
    title: "Weź abonament, który masz. Dołóż to, czego mu brakuje.",
    intro:
      "Każda opcja działa samodzielnie. Połącz je na jednej instancji i wybieraj model w każdym czacie.",
    plans: {
      label: "Twój abonament AI",
      title: "ChatGPT, Claude lub Google",
      body: "Aplikacja uruchamia CLI dostawcy na twoim komputerze. Logujesz się raz, a modele dostarcza CLI.",
      cli: "przez {{cli}}",
      modelCount: "Modele: {{count}}",
      signIn: "Zaloguj się na hoście",
      rows: {
        chatgpt: { account: "Abonament ChatGPT", cli: "Codex CLI" },
        claude: { account: "Abonament Claude", cli: "Claude Code" },
        google: {
          account: "Konto Google",
          cli: "Antigravity",
          note: "Antigravity uruchamia też modele Claude w ramach twojego limitu Google.",
        },
      },
      cost: "0 USD za token przy tych wywołaniach. Liczy się limit twojego abonamentu.",
      admin: "Wymaga logowania administratora. Obowiązują warunki dostawcy.",
    },
    account: {
      badge: "Bez cenzury",
      title: "Konto {{appName}}",
      body: "Jedno logowanie w kreatorze. Twoja instancja dostaje cały katalog, z modelami bez cenzury włącznie. Wywołania modeli schodzą z twoich kredytów.",
      points: {
        models: "Modele: {{modelCount}}. Mainstreamowe, otwarte i bez cenzury",
        local:
          "Wątki zostają w twojej bazie. Synchronizacja wątków jest domyślnie wyłączona.",
        sync: "Wspomnienia, dokumenty, skille i ulubione się synchronizują. Każde ma swój przełącznik.",
        paid: "Odblokowuje je każdy plan lub pakiet kredytów. Do {{maxConnections}} instancji na konto.",
      },
      cta: "Modele bez cenzury od {{subPrice}}",
    },
    keys: {
      title: "Własne klucze API",
      body: "Bez konta u nas. Wklej klucz w kreatorze i płać dostawcy bezpośrednio.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Zdobądź klucz OpenRouter",
    },
  },
  control: {
    ctaNote: "Instalacja za darmo. Bez karty kredytowej.",
    eyebrow: "Wszystko pod kontrolą",
    title: "Ustaw limity raz. Koszt widzisz przy każdej odpowiedzi.",
    intro:
      "Gdy agenci pracują nocą, tygodniowy limit znika szybko. Tak trzymasz go w ryzach.",
    cards: {
      receipt: {
        title: "Każda odpowiedź pokazuje swój koszt",
        body: "Źródło, realny koszt, wartość cennikowa i część tygodniowego limitu zużyta przez wywołanie, jeśli CLI ją podaje.",
      },
      pace: {
        title: "Nocne zadania nie zjedzą jutrzejszego limitu",
        body: "Ustaw tempo dla każdego abonamentu. Niewykorzystana pula przechodzi dalej w tym samym oknie.",
      },
      reserve: {
        title: "Na twoje czaty zawsze jest miejsce",
        body: "Zadania w tle zatrzymują się na twojej rezerwie. Twoje własne czaty mogą z niej dalej korzystać.",
      },
      override: {
        title: "Dziś potrzebujesz więcej? Znieś limit.",
        body: "Wstrzymaj źródło, znieś tempo do północy albo wykorzystaj resztę przed resetem.",
      },
    },
    data: {
      title: "Co opuszcza twój komputer",
      local: {
        label: "Zostaje u ciebie",
        points: {
          chats: "Czaty, wspomnienia i przesłane pliki",
          books: "Księgi, klienci i faktury",
          logs: "Logi, zadania i ustawienia",
        },
      },
      remote: {
        label: "Wychodzi na zewnątrz",
        points: {
          calls:
            "Prompt każdego wywołania modelu, do wybranego przez ciebie dostawcy",
          sync: "Synchronizowane elementy, jeśli połączysz konto {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Co instalujesz",
    title: "Czat, agent i ERP w jednej instalacji.",
    intro:
      "Jeden kod, jedna baza danych, jeden panel. Każdy moduł poniżej masz w pobranym pakiecie.",
    link: "Zobacz cały pakiet dla firm",
    framework: "Zobacz, jak działa next-vibe",
    cards: {
      ai: {
        title: "Czat AI",
        body: "{{modelCount}} modeli, pamięć, wyszukiwanie w sieci i czaty incognito. Do tego obrazy, wideo, muzyka i mowa.",
      },
      agents: {
        title: "Thea, wbudowany agent",
        body: "Wykonuje zadania według harmonogramu i używa SSH, przeglądarki i twojej poczty jako narzędzi.",
      },
      books: {
        title: "Księgowość i ERP",
        body: "Księga główna z podwójnym zapisem, faktury sprzedaży i zakupu, zamówienia, magazyn i kasa.",
      },
      customers: {
        title: "Klienci",
        body: "CRM z importem CSV, newslettery z podwójną zgodą, jedna skrzynka na e-mail, SMS, Telegram i WhatsApp.",
      },
      payments: {
        title: "Płatności",
        body: "Płatności przez Stripe i kryptowaluty za plany subskrypcyjne, z webhookami i zwrotami.",
      },
      build: {
        title: "Własne funkcje",
        body: "Jeden plik definicji staje się stroną, poleceniem CLI, narzędziem MCP i narzędziem AI.",
      },
    },
  },
  downloadMobile:
    "Instalator to aplikacja na komputer. Otwórz tę stronę na komputerze, żeby zainstalować.",
  start: {
    eyebrow: "Dla programistów",
    title: "Trzy komendy, potem przeglądarka.",
    intro:
      "Sklonuj, zainstaluj, uruchom. Kreator konfiguracji otworzy się sam. Zero plików konfiguracyjnych do edycji. Na serwerze ostatnią komendę zamieniasz na build produkcyjny.",
    local: "Na laptopie",
    terminal: {
      eyebrow: "W terminalu",
      title: "Uruchom instancję",
      copyAll: "Kopiuj wszystko",
      copy: "Kopiuj",
      copied: "Skopiowano",
      rows: {
        clone: "Pobierz kod",
        install: "Otwórz folder next-vibe w terminalu i zainstaluj zależności",
        dev: "Start. Baza danych i dane startowe ustawiają się same.",
      },
    },
    prereqs: {
      summary: "Nowy komputer? Najpierw zainstaluj git i Bun",
      body: "Raz na komputer. Potrzebujesz git i Bun 1.4. Wybierz system.",
      newTerminal: "Potem otwórz nowy terminal, żeby git i bun były w PATH.",
    },
    browser: {
      eyebrow: "W przeglądarce",
      title: "Resztę zrobi kreator",
      recommended: "Polecane",
      steps: {
        open: {
          title: "Otwórz {{url}}",
          body: "Świeża instancja sama otwiera kreator konfiguracji. Kliknij „Zacznij konfigurację”.",
        },
        admin: {
          title: "Załóż login admina",
          body: "Twój e-mail, twoje hasło. Zastępuje wbudowany domyślny login. Klucze bezpieczeństwa są już wygenerowane.",
        },
        ai: {
          title: "Podłącz AI",
          body: "Korzystasz z abonamentu przez CLI? Zaloguj się na hoście i pomiń ten krok. Po modele bez cenzury zaloguj się tutaj na swoje konto {{appName}}.",
        },
        extras: {
          title: "Dodatki, gdy będą potrzebne",
          body: "E-mail, płatności Stripe, magazyn S3. Wszystko opcjonalne. Pomiń i wróć później.",
        },
      },
      done: "Zakończ konfigurację. Pisz.",
    },
  },
  server: {
    title: "Wrzuć to na serwer",
    terminalTitle: "Na twoim serwerze",
    rows: {
      start: "Pierwszy start: build produkcyjny",
      update: "Po pobraniu zmian: aktualizacja bez przestoju",
    },
    points: {
      proxy: "Skieruj Caddy albo nginx na port 3000 dla HTTPS.",
      env: "Przy pierwszej wizycie ten sam kreator. Wolisz zmienne środowiskowe? Ustaw je we wdrożeniu i zrestartuj.",
      connect:
        "Konto {{appName}} łączysz na serwerze dokładnie tak jak na laptopie.",
      db: "Domyślnie wbudowany Postgres (PGlite). Na produkcji ustaw DATABASE_URL na własnego Postgresa.",
    },
  },
  faq: {
    eyebrow: "Pytania",
    title: "Zanim zainstalujesz",
    items: {
      free: {
        q: "Czy to naprawdę za darmo?",
        a: "Tak. Kod jest publiczny na GitHubie: MIT, a rdzeń frameworka na GPL-3.0. Płacisz tylko za AI, z której korzystasz: własny abonament, własne klucze API albo kredyty {{appName}}.",
      },
      tokens: {
        q: "Czy przy abonamencie ChatGPT lub Claude płacę jeszcze za tokeny?",
        a: "Nie. Wywołanie w ramach abonamentu zużywa jego limit, a realny koszt wynosi 0 USD. Paragon pod odpowiedzią pokazuje, ile tygodniowego limitu poszło, jeśli CLI to podaje.",
      },
      team: {
        q: "Czy inni użytkownicy mojej instancji mogą korzystać z mojego abonamentu?",
        a: "W czacie nie. Modele z abonamentu wymagają logowania administratora. Inni użytkownicy piszą z modelami {{appName}} albo na twoich kluczach API i płacą kredytami na twojej instancji.",
      },
      uncensored: {
        q: "Jak dostać modele bez cenzury?",
        a: "Połącz konto {{appName}} w kreatorze konfiguracji. Każdy plan lub pakiet kredytów odblokowuje na twojej instancji cały katalog: {{modelCount}} modeli.",
      },
      requirements: {
        q: "Czego potrzebuje mój komputer?",
        a: "Windows 10 lub 11, macOS albo Linux i około 5 GB miejsca na dysku. Instalator sam pobierze git, Bun i aplikację. Postgres jest wbudowany.",
      },
    },
  },
  final: {
    title: "Od własnego czatu AI dzieli cię jedno pobranie.",
    subtitle:
      "Pobierz, zaloguj się w CLI, zadaj pierwsze pytanie. Twoje czaty zostają w twojej własnej bazie danych.",
  },
  help: {
    title: "Utknąłeś albo stawiasz to dla zespołu?",
    description:
      "Pomoc przy instalacji, wdrożenia dla zespołów, własne integracje. Każdą wiadomość czyta człowiek.",
    cta: "Napisz do nas",
  },
  subscriptionGuide: {
    meta: {
      title: "ChatGPT, Claude lub Gemini we własnej aplikacji do czatu",
      description:
        "Podłącz abonament ChatGPT, Claude lub konto Google do własnego czatu AI. Sprawdź logowanie przez CLI, zasady limitów i dostęp do modeli.",
    },
    title: "Twój abonament AI we własnym czacie",
    intro:
      "Masz konto ChatGPT, Claude lub Google? Zaloguj się przez odpowiednie CLI i wybierz model we własnej instancji.",
    link: "Przeczytaj instrukcję podłączenia abonamentu",
    cta: "Porównaj konta i skonfiguruj czat",
    faqTitle: "Jak używać własnego abonamentu",
    framework: "Zobacz, jak działa pętla agentów",
    faq: {
      chatgpt: {
        q: "Czy mogę używać abonamentu ChatGPT we własnym czacie?",
        a: "Tak. Zainstaluj Codex CLI na komputerze, na którym działa aplikacja. Wpisz `codex login`, zaloguj się do ChatGPT i jako administrator wybierz w prywatnym czacie {{models}}.",
      },
      claude: {
        q: "Jak korzystać z abonamentu Claude?",
        a: "Zainstaluj Claude Code na hoście i zaloguj się. Kreator sprawdza, czy Claude Code jest zainstalowany. Po konfiguracji wybierz na liście modeli {{models}}.",
      },
      google: {
        q: "Jak używać konta Google z Antigravity?",
        a: "Zainstaluj CLI Antigravity na hoście i wpisz `agy acp --login`. Zaloguj się przez Google, po czym wybierz na liście modeli {{models}}.",
      },
      charges: {
        q: "Czy za tokeny płacę drugi raz?",
        a: "Wywołanie zużywa limit dostawcy. Nie obciąża lokalnego salda właściciela, a koszt pod odpowiedzią to 0 USD. Jeśli da się to zmierzyć, czat pokazuje zmianę wykorzystania tygodniowego limitu.",
      },
      access: {
        q: "Czy pozostali użytkownicy mogą korzystać z tych modeli?",
        a: "Lista modeli i wywołania w czacie wymagają konta administratora. Zasady zużycia zapisują uprawnienia poszczególnych użytkowników. Nawet przy przyznanym uprawnieniu te modele wymagają konta administratora.",
      },
      models: {
        q: "Czy w tym samym czacie są modele bez cenzury?",
        a: "Tak. Połącz konto {{appName}} i wybierz model bez cenzury z katalogu. Codex, Claude i Gemini mają własne zasady działania i obowiązują je warunki odpowiednich dostawców.",
      },
    },
  },
};
