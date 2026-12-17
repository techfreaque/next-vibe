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
    title: "Twoje abonamenty.",
    titleHighlight: "Twój własny czat.",
    subtitle:
      "Uruchom czat AI u siebie i połącz konto {{appName}}, by mieć dostęp do modeli bez cenzury. Przez Codex (ChatGPT), Claude Code (Claude) lub Gemini (Google) na swoim dotychczasowym koncie możesz czatować, uruchamiać podagentów i planować zadania bez dopłat za tokeny w ramach abonamentu.",
    ctaStart: "Pobierz instalator",
    ctaGithub: "Zobacz na GitHubie",
  },
  subscriptions: {
    heroCta: "Sprawdź, co daje Twoje konto",
    title: "Masz już konto AI?",
    intro:
      "Aplikacja uruchamia klienta CLI na Twoim komputerze. Model i limit użycia zapewnia dostawca, u którego się zalogujesz.",
    table: {
      account: "Konto",
      models: "Model i CLI",
      work: "Zastosowania",
      activities: "Czat, podagenci, programowanie i zadania cykliczne",
      rows: {
        chatgpt: {
          account: "Abonament ChatGPT",
          model: "GPT-6.2 Sol",
          cli: "Codex CLI",
        },
        claude: {
          account: "Abonament Claude",
          model: "Claude Haiku 5.5",
          cli: "Claude Code",
        },
        google: {
          account: "Konto Google",
          model: "Gemini 4 Neon",
          cli: "Antigravity",
        },
      },
    },
    setup: {
      title: "Połącz konto przez CLI",
      steps: {
        login: {
          title: "Zaloguj się na hoście",
          body: "Zainstaluj CLI i zaloguj się z konta systemowego, na którym działa aplikacja. Wpisz `codex login` dla ChatGPT, zaloguj się w Claude Code lub wpisz `agy acp --login` dla Google.",
        },
        wizard: {
          title: "Dokończ konfigurację",
          body: "Kreator sprawdza, czy Claude Code jest zainstalowany. Nie sprawdza logowania w żadnym CLI. Jeśli chcesz korzystać tylko z CLI, pomiń krok z kontem i kluczami API.",
        },
        pick: {
          title: "Wybierz model w czacie",
          body: "Otwórz prywatny czat jako administrator i wybierz model Codex, Claude Code lub Gemini w Antigravity.",
        },
      },
      cta: "Pobierz instalator i skonfiguruj aplikację",
    },
    usage: {
      title: "Sprawdź zużycie pod odpowiedzią",
      body: "Pod odpowiedzią właściciel widzi źródło, koszt wywołania (0 USD w ramach abonamentu) i zmianę wykorzystania tygodniowego limitu, jeśli udało się ją zmierzyć.",
      alt: "Rozliczenie abonamentu Codex pod odpowiedzią. Koszt wywołania to 0 dolarów.",
      caption:
        "Zrzut z Atlasa po odtworzeniu w czacie zarejestrowanej odpowiedzi Codex.",
      pacing:
        "Ustal tempo zużycia i odłóż rezerwę dla siebie osobno dla każdego abonamentu. Niewykorzystany limit zostaje do dyspozycji aż do resetu.",
    },
    limits:
      "Te modele wymagają konta administratora. Obowiązują warunki i limity dostawcy. Na żywo sprawdziliśmy Claude Code, Codex i Gemini w Antigravity. OpenCode i Claude w Antigravity sprawdziliśmy, odtwarzając nagrania.",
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
        a: "Tak. Zainstaluj Codex CLI na komputerze, na którym działa aplikacja. Wpisz `codex login`, zaloguj się do ChatGPT i jako administrator wybierz model Codex w prywatnym czacie.",
      },
      claude: {
        q: "Jak korzystać z abonamentu Claude?",
        a: "Zainstaluj Claude Code na hoście i zaloguj się. Kreator sprawdza, czy Claude Code jest zainstalowany. Po konfiguracji wybierz model Claude Code na liście modeli.",
      },
      gemini: {
        q: "Jak uruchomić Gemini na koncie Google?",
        a: "Zainstaluj CLI Antigravity na hoście i wpisz `agy acp --login`. Zaloguj się przez Google, po czym wybierz Gemini w Antigravity na liście modeli.",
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
  diagram: {
    link: "Jedno logowanie",
    instance: {
      label: "Działa u ciebie",
      title: "Twoja instancja",
      points: {
        chats: "Czaty, księgi i klienci w twoim własnym Postgresie",
        files: "Pliki i wygenerowane media na twoim dysku",
        tools: "Thea, zadania cron i każde narzędzie AI",
        admin: "Twój panel, twoje zasady.",
      },
    },
    account: {
      label: "Działa na {{appName}}",
      title: "Twoje konto",
      points: {
        models: "{{modelCount}} modeli, rozliczane z twoich kredytów",
        keys: "Zero kluczy dostawców",
      },
    },
  },
  suite: {
    eyebrow: "Co instalujesz",
    title: "Dużo więcej niż czat.",
    intro:
      "Jeden kod. Jedna baza danych. Jeden panel. Każdy moduł jest w tej samej instalacji.",
    link: "Zobacz cały pakiet dla firm",
    cards: {
      ai: {
        title: "Czat AI",
        body: "{{modelCount}} modeli, pamięć, wyszukiwanie w sieci i czaty incognito. Do tego obrazy, wideo, muzyka i mowa.",
      },
      agents: {
        title: "Agent, który pracuje",
        body: "Thea, wbudowany agent, wykonuje zadania według harmonogramu i używa SSH, przeglądarki i twojej poczty jako narzędzi.",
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
  start: {
    eyebrow: "Dla programistów",
    title: "Wolisz terminal?",
    intro:
      "Sklonuj, zainstaluj, uruchom. Trzy komendy, potem przeglądarka przejmuje stery. Zero plików konfiguracyjnych do edycji.",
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
      facts: {
        docker: "Bez Dockera",
        postgres: "Bez instalacji Postgresa",
        config: "Bez grzebania w .env",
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
          title: "Skorzystaj z konta AI, które już masz",
          body: "Jeśli korzystasz z abonamentu przez CLI, zaloguj się na hoście i pomiń ten krok. Aby korzystać z katalogu {{appName}}, zaloguj się tutaj na swoje konto.",
        },
        extras: {
          title: "Dodatki, gdy będą potrzebne",
          body: "E-mail, płatności Stripe, magazyn S3. Wszystko opcjonalne. Pomiń i wróć później.",
        },
      },
      done: "Zakończ konfigurację. Pisz.",
    },
  },
  ai: {
    eyebrow: "Połącz AI",
    title: "Podłącz innych dostawców AI",
    intro:
      "Połącz konto {{appName}}, by korzystać z katalogu, w tym modeli bez cenzury, lub podaj własny klucz API.",
    account: {
      badge: "Polecane",
      title: "Twoje konto {{appName}}",
      body: "Zaloguj się raz w kreatorze. Każdy czat działa na twojej instancji, każde wywołanie modelu na {{appName}} i schodzi z twoich kredytów.",
      points: {
        models: {
          title: "{{modelCount}} modeli",
          body: "Mainstreamowe, otwarte i bez cenzury. Ten sam wybór co na {{appName}}.",
        },
        local: {
          title: "Historia zostaje u ciebie",
          body: "Wątki są zapisane w twojej bazie. Przez {{appName}} idą tylko wywołania modeli. Synchronizacja jest wyłączona, dopóki jej nie włączysz.",
        },
        sync: {
          title: "Twoje ustawienia idą z tobą",
          body: "Wspomnienia, dokumenty, skille i ulubione synchronizują się domyślnie. Każde ma swój przełącznik.",
        },
        paid: {
          title: "Każdy zakup odblokowuje",
          body: "Subskrypcja albo dowolny pakiet kredytów. Do trzech instancji na konto.",
        },
      },
      cta: "Załóż konto {{appName}}",
      pricing: "Zobacz plany",
    },
    keys: {
      title: "Własne klucze dostawców",
      body: "Bez konta {{appName}}. Wklej klucz w tym samym kroku i płać dostawcy bezpośrednio.",
      providers: {
        openrouter: "OpenRouter",
        venice: "Venice AI",
        nanogpt: "NanoGPT",
      },
      cta: "Zdobądź klucz OpenRouter",
    },
  },
  own: {
    eyebrow: "Twój serwer, twoje zasady",
    title: "Twój stack. Twój filtr.",
    subtitle:
      "Twój Postgres, twoje pliki, twoje logi. Ty wybierasz modele i to, ile filtrów stoi między tobą a nimi.",
    cards: {
      api: {
        title: "Twoje API w gratisie",
        body: "Każdy moduł to polecenie CLI i narzędzie MCP na twojej instancji. Napisz skrypt albo podepnij swojego agenta.",
      },
      filter: {
        title: "Twój poziom filtrowania",
        body: "Modele mainstreamowe, otwarte albo bez cenzury. Decydujesz dla każdego skilla i wątku. Żadnego działu polityki treści po drodze.",
      },
      code: {
        title: "Otwarty kod, zero uzależnienia",
        body: "Ten sam kod co {{appName}}, publicznie na GitHubie. Czytaj, zmieniaj, forkuj.",
      },
    },
  },
  server: {
    eyebrow: "Na produkcję",
    title: "Wrzuć to na serwer.",
    intro:
      "To samo klonowanie i instalacja. Potem build produkcyjny zamiast serwera deweloperskiego.",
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
  developers: {
    title: "Chcesz na tym budować?",
    body: "Każdy moduł to zwykły TypeScript w repozytorium. Zrób fork, rozbuduj go albo napisz własny.",
    cta: "Zobacz, jak działa next-vibe",
  },
  help: {
    title: "Utknąłeś albo stawiasz to dla zespołu?",
    description:
      "Pomoc przy instalacji, wdrożenia dla zespołów, własne integracje. Każdą wiadomość czyta człowiek.",
  },
};
