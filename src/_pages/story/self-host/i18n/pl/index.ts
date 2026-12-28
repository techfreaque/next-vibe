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
    badge: "Open source od {{sinceYear}} roku",
    title: "Twój własny czat AI.",
    titleHighlight: "Na abonamencie AI, za który już płacisz.",
    subtitle:
      "Czaty, agenci i zaplanowane zadania działają na twoim abonamencie ChatGPT, Claude lub Google bez opłat za tokeny. Do modeli bez cenzury wystarczy jedno logowanie.",
    ctaStart: "Pobierz",
    ctaGithub: "Zobacz na GitHubie",
    copyLink: "Skopiuj link na komputer",
    copied: "Skopiowano. Otwórz go na komputerze.",
    ctaMeta:
      "Za darmo na Windows, macOS i Linux. Gotowe w 5 do 15 minut, około 5 GB.",
    noPlan:
      "Nie masz abonamentu AI? Weź konto {{appName}} z modelami bez cenzury, od {{subPrice}} miesięcznie",
    receipt: {
      caption:
        "Przykładowe rozliczenie dla właściciela: {{cost}} dopłaty w abonamencie ChatGPT, {{value}} według cennika API.",
      question:
        "Codziennie rano o {{time}} {{timezone}} sprawdź moją skrzynkę. Wskaż maile, na które trzeba odpisać, i przygotuj odpowiedzi.",
      answer:
        "Zapisałem {{count}} odpowiedzi w folderze szkiców poczty. Sprawdzę skrzynkę ponownie jutro o {{time}} {{timezone}}.",
      taskName: "Poranny przegląd skrzynki",
      taskPrompt:
        "Przejrzyj nieprzeczytane wiadomości z ostatnich 24 godzin. Otwórz te, które wymagają więcej kontekstu. Zapisz odpowiedzi jako szkice w poczcie i podaj ich liczbę.",
      drafts: {
        dentist: {
          subject: "Wizyta u dentysty",
          snippet: "Musimy przełożyć wizytę. Czy pasowałby przyszły wtorek?",
          reply:
            "Dziękuję za wiadomość. Jakie godziny są wolne w przyszły wtorek?",
        },
        school: {
          subject: "Opiekunowie na wycieczkę szkolną",
          snippet:
            "Szukamy opiekunów na wycieczkę szkolną. Prosimy o odpowiedź do piątku.",
          reply: "Chętnie pomogę. W jakich godzinach potrzebujecie opiekunów?",
        },
      },
    },
  },
  proof: {
    same: "Ten sam kod, na którym działa {{appName}}",
    license: "MIT + GPL-3.0 (rdzeń frameworka)",
  },
  power: {
    eyebrow: "Wybierz AI",
    title: "Użyj abonamentu, który już masz. Dołóż to, czego mu brakuje.",
    intro:
      "Każda opcja działa samodzielnie. Połącz je na jednej instancji i wybieraj model w każdym czacie.",
    shot: {
      alt: "Kreator konfiguracji {{appName}}, krok 3: podłączenie dostawcy AI",
      caption:
        "Kreator konfiguracji, krok 3 z 3. Wykrył Claude Code na tym komputerze, więc klucz API nie jest potrzebny.",
    },
    plans: {
      title: "ChatGPT, Claude lub Google",
      body: "Aplikacja uruchamia CLI dostawcy na twoim komputerze. Logujesz się raz, a modele dostarcza CLI.",
      cli: "przez {{cli}}",
      rows: {
        chatgpt: { account: "Abonament ChatGPT", cli: "Codex CLI" },
        claude: { account: "Abonament Claude", cli: "Claude Code" },
        google: {
          account: "Konto Google",
          cli: "Antigravity",
        },
      },
      cost: "Bez opłat za tokeny przy tych wywołaniach. Liczy się limit twojego abonamentu.",
      admin:
        "Działa przez oficjalne CLI dostawcy, zalogowane jako ty. Korzysta z niego tylko twoje konto admina.",
    },
    account: {
      badge: "Bez cenzury",
      title: "Konto {{appName}}",
      body: "Jedno logowanie w kreatorze. Twoja instancja dostaje cały katalog, z modelami bez cenzury włącznie. Wywołania modeli schodzą z twoich kredytów.",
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
    },
  },
  control: {
    eyebrow: "Wszystko pod kontrolą",
    title: "Ustaw limity raz. Koszt widzisz przy każdej odpowiedzi.",
    intro:
      "Gdy agenci pracują nocą, tygodniowy limit znika szybko. Cztery ustawienia trzymają go w ryzach.",
    cards: {
      receipt: {
        title: "Każda odpowiedź pokazuje koszt",
        body: "Pod każdą odpowiedzią: który abonament lub klucz zapłacił, realny koszt i cena katalogowa.",
      },
      pace: {
        title: "Nocne zadania nie zjedzą ci tygodnia",
        body: "Zadania w tle dostają dzienny przydział z każdego abonamentu. Czego dziś nie zużyją, zostaje na później.",
      },
      reserve: {
        title: "Na twoje czaty zawsze jest miejsce",
        body: "Zostaw sobie część każdego abonamentu. Zadania w tle zatrzymują się, zanim ją ruszą.",
      },
      override: {
        title: "Potrzebujesz dziś więcej? Podnieś limit.",
        body: "Wstrzymaj abonament, podnieś jego dzienny przydział do północy albo zwolnij resztę przed resetem.",
      },
    },
    data: {
      title: "Twoje dane są na twojej instancji.",
      body: "Instancja trzyma dane we własnej bazie, na twoim dysku albo serwerze.",
      local: {
        label: "Zostaje u ciebie",
        points: {
          chats: "Czaty, wspomnienia i przesłane pliki",
          books: "Księgi, klienci i faktury",
          logs: "Logi, zadania i ustawienia",
        },
      },
      remote: {
        label: "Wychodzi poza twój komputer",
        points: {
          calls: "Polecenia i załączniki wysyłane do wybranego dostawcy modelu",
          sync: "Dane, które synchronizujesz z inną instancją {{appName}}",
        },
      },
    },
  },
  suite: {
    eyebrow: "Co instalujesz",
    title: "Czat, agent i zaplecze firmy w jednej instalacji.",
    intro:
      "Jedna baza kodu, jedna baza danych, jedno konto admina. Wszystko poniżej dostajesz w pobranym pakiecie.",
    link: "Zobacz pakiet dla firm",
    modules: { title: "W instalacji masz też" },
    chat: {
      title: "Czat AI",
      stat: "modeli z kontem {{appName}}",
      body: "Popularne, otwarte i bez cenzury. Model zmienisz w trakcie rozmowy, a historia zostaje.",
      rows: {
        memory: {
          label: "Pamięć i pliki",
          text: "Pamięta informacje z innych rozmów oraz odczytuje, tworzy i edytuje pliki.",
        },
        browserDesktop: {
          label: "Przeglądarka i pulpit",
          text: "Przeszukuje internet, obsługuje własną przeglądarkę i steruje pulpitem w Windowsie lub Linuksie z KDE Wayland.",
        },
        media: {
          label: "Media",
          text: "Obrazy, wideo i muzyka w tym samym czacie",
        },
      },
    },
    agent: {
      title: "Thea, wbudowany agent",
      body: "Opisz własnymi słowami zadanie, które ma się powtarzać. Thea korzysta z poczty i SSH oraz uruchamia agentów, którzy zmieniają kod i wykonują testy.",
      jobs: {
        inbox: {
          when: "Codziennie 07:00",
          task: "Posortuj skrzynkę, przygotuj odpowiedzi",
        },
        server: {
          when: "W nocy 03:30",
          task: "Sprawdź dysk i kopie zapasowe przez SSH",
        },
        prices: {
          when: "Pon 09:00",
          task: "Porównaj ceny konkurencji w przeglądarce",
        },
      },
      note: "Zadanie może działać na tej instancji lub innej, którą połączysz. Thea podaje wynik w czacie.",
    },
    cards: {
      books: {
        title: "Księgowość i ERP",
        body: "Księga główna, faktury sprzedaży i zakupu, magazyn i kasa.",
      },
      customers: {
        title: "Klienci",
        body: "CRM, newslettery, jedna skrzynka na e-mail, SMS i WhatsApp.",
      },
      payments: {
        title: "Płatności",
        body: "Opłaty przez Stripe i w kryptowalutach, razem ze zwrotami.",
      },
      build: {
        title: "Własne funkcje",
        body: "Z jednego pliku powstaje strona, polecenie CLI i narzędzie AI.",
      },
    },
  },
  downloadMobile:
    "Instalator to aplikacja na komputer. Otwórz tę stronę na komputerze, żeby zainstalować.",
  start: {
    eyebrow: "Dla programistów",
    title: "Trzy komendy, potem przeglądarka.",
    intro:
      "Klonujesz, instalujesz, uruchamiasz. Kreator konfiguracji sam otworzy się pod {{url}}. Żadnych plików konfiguracyjnych do edycji.",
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
        dev: "Uruchom. Baza danych i dane startowe skonfigurują się same.",
      },
    },
    prereqs: {
      summary: "Nowy komputer? Najpierw zainstaluj git i Bun",
      body: "Raz na komputer. Potrzebujesz git i Bun 1.4. Wybierz system.",
      newTerminal: "Potem otwórz nowy terminal, żeby git i bun były w PATH.",
    },
  },
  server: {
    title: "Na serwerze",
    terminalTitle: "Na twoim serwerze",
    rows: {
      start: "Pierwszy start: build produkcyjny",
      update: "Po pobraniu zmian: aktualizacja bez przestoju",
    },
    points: {
      proxy: "Ustaw Caddy albo nginx jako proxy HTTPS przed portem 3000.",
      env: "Przy pierwszym otwarciu ten sam kreator. Wolisz zmienne środowiskowe? Ustaw je we wdrożeniu i zrestartuj.",
      connect:
        "Konto {{appName}} łączysz na serwerze dokładnie tak jak na laptopie.",
      db: "Domyślnie wbudowany Postgres (PGlite). Na produkcji ustaw DATABASE_URL na własnego Postgresa.",
    },
  },
  faq: {
    eyebrow: "Pytania",
    title: "Zanim zainstalujesz",
    items: {
      tokens: {
        q: "Czy przy abonamencie ChatGPT lub Claude płacę jeszcze za tokeny?",
        a: "Nie. Wywołanie w ramach abonamentu zużywa jego limit, a realny koszt wynosi 0 USD. Paragon pod odpowiedzią pokazuje, ile tygodniowego limitu poszło, jeśli CLI to podaje.",
      },
      terms: {
        q: "Czy wolno mi tak korzystać z abonamentu ChatGPT lub Claude?",
        a: "Aplikacja uruchamia CLI dostawcy (Codex, Claude Code lub Antigravity) zalogowane na twoje konto, tak samo jak w terminalu. Obowiązują zwykłe warunki dostawcy. Dlatego z tych abonamentów korzysta tylko twój login administratora.",
      },
      gpu: {
        q: "Czy potrzebuję karty graficznej?",
        a: "Nie. Modele działają na serwerach dostawców: OpenAI, Anthropic, Google albo w katalogu {{appName}}. Wystarczy zwykły laptop.",
      },
      updates: {
        q: "Skąd brać aktualizacje?",
        a: "Na komputerze launcher ma przycisk aktualizacji, który pobiera najnowszy kod z GitHuba. Na serwerze uruchom `git pull`, a potem `vibe rebuild`, żeby zaktualizować bez przestoju.",
      },
      team: {
        q: "Czy inni użytkownicy mojej instancji mogą korzystać z mojego abonamentu?",
        a: "W czacie nie. Modele z abonamentu wymagają logowania administratora. Inni użytkownicy piszą z modelami {{appName}} albo na twoich kluczach API i płacą kredytami na twojej instancji.",
      },
      uncensored: {
        q: "Jak dostać modele bez cenzury?",
        a: "Połącz konto {{appName}} w kreatorze konfiguracji. Każda subskrypcja {{appName}} lub pakiet kredytów odblokowuje na twojej instancji cały katalog modeli do czatu ({{modelCount}}).",
      },
      requirements: {
        q: "Czego potrzebuje mój komputer?",
        a: "Windows 10 lub 11, macOS albo Linux i około 5 GB miejsca na dysku. Instalator sam pobierze git, Bun i aplikację. Postgres jest wbudowany.",
      },
    },
  },
  final: {
    title: "Własny czat AI w 15 minut.",
    subtitle:
      "Zainstaluj na komputerze, podłącz swoją AI w kreatorze, zadaj pierwsze pytanie.",
  },
  help: {
    title: "Coś nie działa albo wdrażasz to w zespole?",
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
