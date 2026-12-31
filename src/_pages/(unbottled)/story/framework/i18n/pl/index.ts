import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Framework AI bez cenzury: API, MCP i self-host | next-vibe",
    description:
      "Otwarty stack AI bez cenzury do własnego hostingu: API zgodne z OpenAI i Anthropic, natywny serwer MCP i jeden endpoint TypeScript na web, CLI, mobile i AI.",
    category: "Dla programistów",
    imageAlt: "unbottled.ai dla programistów: API, MCP i self-hosting",
    keywords:
      "API AI bez cenzury, API zgodne z OpenAI, API zgodne z Anthropic, API modeli abliterowanych, abliterated models API, UncensoredLM API, serwer MCP, AI na własnym serwerze, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, open source od 2023 roku",
    title: "Jeden plik definition.ts.",
    titleAccent: "Na każdą platformę.",
    subtitle:
      "next-vibe to framework TypeScript, na którym działa {{appName}}. Współdziel pola, walidację i uprawnienia między webem, CLI, MCP i AI. Logikę umieść w handlerze.",
    stats: {
      endpoints: "typowanych endpointów w całym repo",
      languages: "wbudowanych języków",
    },
    ctaSource: "Zobacz endpoint",
    ctaGithub: "Sklonuj z GitHuba",
    ctaApi: "Użyj hostowanego API",
    meta: "MIT + GPL-3.0 dla rdzenia frameworka. TypeScript, Bun, Drizzle, Zod.",
    fanout: {
      gen: "rejestruje go na {{count}} platformach",
      native: "Ekran Expo, beta",
      more: "Do tego:",
    },
  },
  modules: {
    eyebrow: "Zbudowane na next-vibe",
    title: "Całe produkty, ten sam wzorzec.",
    intro:
      "Księgowość, faktury, CRM i wiadomości działają według tego samego wzorca co formularz kontaktowy powyżej. Każdy endpoint to polecenie CLI, narzędzie MCP i narzędzie AI, chyba że jego definicja to wyłącza. Otwórz dowolny folder: definition, repository, route.",
    source: "Przeglądaj moduły na GitHubie",
    items: {
      accounting: "Pełna księgowość",
      documents: "Faktury, rachunki, oferty",
      purchasing: "Zakupy",
      pos: "Kasa",
      inventory: "Magazyn",
      crm: "CRM i leady",
      newsletter: "Newsletter",
      messaging: "Skrzynka i wiadomości",
    },
    total:
      "z {{total}} endpointów działa w tych {{count}} modułach biznesowych",
  },
  quickstart: {
    eyebrow: "Hostowane API",
    title: "{{modelCount}} publicznych modeli czatu w API",
    intro:
      "Modele mainstreamowe i bez cenzury przez jedno API. Obsługuje OpenAI Chat Completions i Responses oraz Anthropic Messages. W kodzie zmieniasz tylko trzy rzeczy: adres bazowy, klucz i ID modelu.",
    step1: {
      title: "Wykup plan i utwórz klucz",
      description:
        "API jest w każdym planie od {{subPrice}} miesięcznie. Potem otwórz klucze API, nazwij klucz i skopiuj go. Zobaczysz go tylko raz.",
      catalog: "Lista modeli w aplikacji zawiera też opcje spoza katalogu API.",
      ctaPlans: "Zobacz plany",
      ctaKeys: "Otwórz klucze API",
    },
    step2: {
      title: "Skieruj klienta do nas",
      description:
        "Narzędzia pod OpenAI używają pierwszego adresu. Claude Code i SDK Anthropic używają drugiego.",
      baseUrl: "Adres bazowy OpenAI",
      baseUrlNote:
        "W ścieżce zadziała dowolny kod języka (pl-PL, en-US). Zmienia tylko język komunikatów o błędach.",
      anthropicBaseUrl: "Adres bazowy Anthropic",
      anthropicNote:
        "Bez `/v1` na końcu: narzędzia Anthropic same dopisują `/v1/messages`.",
    },
    step3: {
      title: "Wyślij zapytanie",
      description:
        "Wstaw swój klucz i uruchom. `{{model}}` to ID modelu. `GET /v1/models` zwraca wszystkie ID dostępne dla twojego klucza.",
    },
    agents: {
      title: "Agenci do kodowania działają od ręki",
      link: "Konfiguracje agentów do kodowania",
    },
    reference: "Pełna dokumentacja API",
  },
  pricing: {
    title: "Ile to kosztuje",
    unlockPlan: "Odblokowuje je każdy plan, od {{subPrice}} miesięcznie",
    unlockGrant:
      "Albo kredyty, które dopiszemy do twojego konta, np. jako testerowi",
    never:
      "Darmowy plan go nie obejmuje. Bez planu lub przyznanych kredytów `/v1` zwraca 402 `paid_plan_required`.",
    bill: "Koszt dostawcy plus nasza marża, rozliczane w kredytach za każde wywołanie. `GET /v1/models` pokazuje cenę każdego modelu.",
    topup:
      "Potrzebujesz więcej? Subskrybenci doładowują pakietami kredytów od {{packPrice}}. Kredyty z pakietów nigdy nie wygasają.",
    facts: {
      credit: "1 kredyt = {{creditValue}}",
      rate: "Brak sztywnego limitu (płatność za zapytanie)",
      keys: "Do {{maxKeys}} kluczy na konto",
      preflight: "Za mało kredytów: 402, zanim cokolwiek się uruchomi",
    },
  },
  uncensored: {
    title: "Dwa rodzaje modeli bez cenzury. Oba w API.",
    intro:
      "Większość AI bez cenzury to mainstreamowe modele, którym wycięto odmowy albo oduczono ich odmawiania. Mamy takie modele i jeden trenowany inaczej od samego początku. Model wybierasz w każdym zapytaniu przez jego ID.",
    abliterated: {
      label: "Abliteracja i fine-tuning",
      title: "Mainstreamowe modele, które przestają się wykręcać",
      body: "Odmowy wycięte z wag albo oduczone treningiem. Ta sama wiedza, odpowiedzi wprost.",
    },
    worldview: {
      label: "Naprawdę bez cenzury",
      title: "Model z własnym światopoglądem",
      body: "{{model}} jest trenowany na książkach i dokumentach zakazanych w mainstreamowym internecie. Efekt: model o przeciwnych poglądach politycznych.",
    },
    more: "+{{count}} kolejnych",
    consent:
      "Potwierdź raz na stronie kluczy API, że masz ukończone 18 lat. Do tego czasu modele bez cenzury zwracają 403 `uncensored_consent_required` i nic nie jest pobierane.",
    allModels: "Wszystkie modele bez cenzury",
    titleOne: "Modele bez cenzury na tym samym kluczu.",
  },
  agentSubscriptions: {
    title: "Uruchamiaj agentów na swoim abonamencie",
    intro:
      "Na własnej instancji pętla agentów next-vibe obsługuje Claude Code, Codex CLI i Gemini w Antigravity. Czat i podagenci działają na twoich kontach.",
    cta: "Skonfiguruj abonament na własnej instancji",
  },
  mcp: {
    title: "Endpointy jako narzędzia dla agenta programistycznego",
    intro:
      "`bun i` zapisuje konfigurację MCP dla Claude Code, Cursor, VS Code, OpenCode i Codex. Otwórz repozytorium w swoim agencie, a narzędzia już tam są.",
    points: {
      stdio: "MCP przez stdio. Bez dodatkowego serwera, bez portu.",
      roles:
        "Te same role i walidacja co w interfejsie web. Modele sięgają tylko tam, gdzie pozwala twoja rola.",
      connect:
        "Połącz instalację z kontem {{appName}}, a jej agenci pracują na naszych modelach.",
      help: "Każde polecenie samo się dokumentuje: `vibe <command> --help`.",
    },
    configNote:
      "Wpis `atlas`, który zapisuje `bun i`, w skrócie. Prawdziwy plik ma też serwer `hermes` i używa ścieżki twojego klona.",
  },
  selfHost: {
    eyebrow: "Uruchom u siebie",
    title: "Trzy polecenia. Bez Dockera.",
    intro:
      "Cała platforma, na której stoi {{appName}}, na twoim komputerze. Sklonuj, zainstaluj, uruchom. Konfigurację kończysz w przeglądarce.",
    terminal: "Terminal",
    db: "Domyślnie wbudowany Postgres (PGlite). Gdy z niego wyrośniesz, ustaw `DATABASE_URL` na własnego Postgresa.",
    guide: "Pełny poradnik self-hostingu",
  },
  framework: {
    eyebrow: "Jak to działa",
    title: "Prześledź jeden endpoint.",
    intro:
      "Formularz kontaktowy {{appName}}, przycięty, ale prawdziwy. Trzy pliki i działa na każdej platformie.",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "Narzędzie AI",
      cron: "Cron",
    },
    source: "Pełny kod na GitHubie",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "Zdarzenia WebSocket",
      adminPanel: "Panel admina",
      vibeFrame: "Widget do osadzenia",
    },
    surfaces: {
      web: {
        title: "Interfejs web",
        body: "Formularz na dole tej strony. Pola, walidacja i komunikat sukcesu pochodzą z definicji.",
      },
      cli: {
        title: "Polecenie CLI",
        body: "`vibe contact-form`, osobna flaga dla każdego pola, wbudowana pomoc.",
      },
      mcp: {
        title: "Narzędzie MCP",
        body: "Agenci sięgają po nie przez `vibe mcp` za pomocą narzędzia `execute-tool`. Schemat wejścia prosto z Zod.",
      },
      ai: {
        title: "Narzędzie AI",
        body: "Modele mogą je wywołać. `requiresConfirmation` każe najpierw zapytać użytkownika o zgodę.",
      },
      native: {
        title: "Ekran natywny",
        body: "Aplikacja Expo renderuje ten sam widget z natywnymi polami. Beta.",
      },
      cron: {
        title: "Zadanie cron",
        body: "Każdy endpoint może działać według harmonogramu. Ten sam handler, bez drugiej ścieżki kodu.",
      },
    },
    maturity: {
      stable: {
        title: "Na produkcji",
        body: "{{appName}} używa TanStack Start do pracy lokalnej i Next.js w środowisku produkcyjnym. Strona, polecenia CLI, MCP, narzędzia AI, zaplanowane zadania, funkcje czasu rzeczywistego i płatności korzystają z tego samego kodu.",
      },
      beta: {
        title: "Beta",
        body: "Ekrany React Native, synchronizacja między instancjami i zdalne umiejętności są w fazie beta.",
      },
      fork: {
        title: "Dostosuj kod do siebie",
        body: "Utwórz fork next-vibe i zmieniaj kod według potrzeb. Aktualizacje frameworka trafiają do repozytorium jako commity Git. Samodzielnie wybierasz, które włączyć do swojego forka.",
        link: "Zaktualizuj swojego forka",
      },
      title: "Co jest stabilne, a co jeszcze nie",
    },
    steps: {
      define: {
        title: "Zdefiniuj raz",
        body: "Pola, schematy Zod, role, błędy i przykłady siedzą w `definition.ts`. Każda platforma czyta ten plik.",
      },
      implement: {
        title: "Napisz logikę",
        body: "Zwykły TypeScript w dwóch plikach. Repozytorium trzyma logikę, `route.ts` łączy ją z definicją.",
        points: {
          types: "Typy wejścia i wyjścia pochodzą z definicji.",
          noThrow:
            "Bez `throw`: każda ścieżka zwraca `success()` albo `fail()`.",
          db: "Zapytania idą przez Drizzle do tabeli z `db.ts`.",
          route:
            "`route.ts` przypisuje każdej metodzie HTTP handler. Nic więcej.",
        },
      },
      call: {
        title: "Wywołuj skądkolwiek",
        body: "`vibe gen` rejestruje endpoint. Ten sam handler, ta sama walidacja i te same role na każdej platformie.",
      },
      add: {
        title: "Dodaj własną funkcję",
        body: "Funkcja to folder. Dodaj folder, uruchom `vibe gen`, a funkcja pojawi się na każdej platformie. Usuń go, a zniknie ze wszystkich naraz.",
      },
    },
    webLive: {
      open: "Otwórz działający formularz kontaktowy",
      widget:
        "Ten sam plik widget.tsx renderuje formularz w przeglądarce, w aplikacji natywnej oraz w CLI, MCP i AI.",
      badge: "Na żywo",
      body: "Wyrenderowany prosto z definicji. Wyślij, a wiadomość trafi do naszego zespołu.",
    },
  },
  faq: {
    title: "Częste pytania",
    free: {
      q: "Czy jest darmowy dostęp do API?",
      a: "Nie. API odblokowuje każdy plan od {{subPrice}} miesięcznie albo kredyty przyznane przez nasz zespół. Darmowy przydział czatu go nie odblokowuje.",
    },
    sdks: {
      q: "Jakie SDK i narzędzia działają?",
      a: "Oficjalne SDK OpenAI i Anthropic, każda biblioteka zgodna z OpenAI oraz agenci kodujący jak Claude Code, Codex CLI, OpenCode, Aider, Cline i Continue. Zmieniasz adres bazowy i klucz.",
    },
    uncensored: {
      q: "Czy mogę wywoływać modele bez cenzury przez API?",
      a: "Tak. Potwierdź raz na stronie kluczy API, że masz ukończone 18 lat, i wywołuj je jak każdy inny model. Modele abliterowane i UncensoredLM korzystają z tych samych endpointów.",
    },
    media: {
      q: "Obrazy, głos, wideo i muzyka też?",
      a: "Ten sam klucz. `/v1/images`, `/v1/audio`, `/v1/videos` i `/v1/music` trzymają się formatów OpenAI tam, gdzie takie istnieją. Dokumentacja API opisuje każdy endpoint.",
    },
    limits: {
      q: "Jakie są limity zapytań?",
      a: "Nie ma sztywnego limitu zapytań. Każde zapytanie rozliczamy z twoich kredytów. Bezpieczniki na serie zapytań i równoległe streamy blokują nadużycia. Odpowiedzi 429 od dostawców przekazujemy dalej z nagłówkiem `Retry-After`. Planujesz bardzo duży ruch? Napisz przez formularz kontaktowy poniżej.",
    },
    selfHost: {
      q: "Czy self-hosting jest darmowy?",
      a: "Tak. Kod jest open source: MIT, z GPL-3.0 dla rdzenia frameworka. Użyj własnych kluczy dostawców albo połącz instalację z kontem {{appName}} i płać za to, czego używasz.",
    },
    eyebrow: "FAQ",
  },
  code: {
    copy: "Kopiuj",
    copied: "Skopiowano",
    wrap: "Zawijaj",
    anthropic: "Anthropic",
    show: "Pokaż kod: {{name}}",
  },
  finalCta: {
    title: "Zacznij od jednego endpointu.",
    subtitle:
      "Sklonuj repo, dodaj folder, uruchom `vibe gen`. Albo pomiń konfigurację i wywołuj hostowane API jednym kluczem.",
  },
};
