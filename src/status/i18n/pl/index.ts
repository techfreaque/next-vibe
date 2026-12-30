import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "Status systemu",
  },
  enums: {
    component: {
      platform: "Strona i API",
      database: "Baza danych",
      aiChat: "Czat AI",
    },
    state: {
      operational: "Działa",
      degraded: "Ograniczone działanie",
      down: "Awaria",
      maintenance: "Prace serwisowe",
      noData: "Brak danych",
    },
    impact: {
      minor: "Niewielki",
      major: "Poważny",
      maintenance: "Prace serwisowe",
    },
    incidentState: {
      scheduled: "Zaplanowane",
      investigating: "Sprawdzamy",
      identified: "Przyczyna znaleziona",
      monitoring: "Obserwujemy",
      resolved: "Rozwiązane",
    },
  },
  get: {
    title: "Status systemu",
    titleShort: "Status",
    description:
      "Czy wszystko działa? Bieżący stan strony, bazy danych i czatu AI, dostępność z 90 dni i każdy incydent z przebiegiem.",
    success: "Status wczytany",
  },
  page: {
    metaTitle: "Status AI: awaria ChatGPT, Claude, Gemini lub Grok?",
    metaDescription:
      "Co OpenAI, Anthropic, Google i xAI mówią teraz o swoich AI, odświeżane co minutę. Do tego status {{appName}} z dostępnością z 90 dni.",
    aiMetaTitle: "{{name}} nie działa? Sprawdź, czy to awaria",
    aiMetaDescription:
      "Co {{maker}} mówi teraz o {{name}}, każda awaria z ostatnich {{days}} dni, jak sprawdzić, czy problem jest tylko u Ciebie, i model, który w tym czasie odpowiada.",
    aiHeading: "Czy {{name}} ma awarię?",
    keywords: "status ai",
    aiKeywords: "{{name}} nie działa, awaria {{name}}, status {{name}}",
    otherAis: "Szukasz innej AI?",
  },
  ai: {
    title: "Twoja AI nie działa?",
    titleShort: "Status AI",
    description:
      "Co twórcy ChatGPT, Claude, Gemini, Grok, DeepSeek i Perplexity mówią teraz o własnych usługach, ostatnie dni i model, który w tym czasie odpowiada tutaj.",
    service: "AI",
    serviceHint: "Którą AI pokazać. Zostaw puste, aby zobaczyć wszystkie.",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "Brak zgłoszonych problemów",
      problem: "Zgłoszony problem",
      outage: "Zgłoszona awaria",
      unknown: "Teraz nie do odczytania",
      noData: "Brak danych",
    },
    verdict: {
      ok: "{{maker}} mówi, że nie.",
      problem: "Tak, częściowo.",
      outage: "Tak.",
      unknown: "Nie wiemy.",
    },
    answer: {
      ok: "Oficjalna strona statusu nie pokazuje problemów z {{name}}.",
      problem: "{{maker}} zgłasza problem z {{name}}.",
      outage: "{{maker}} zgłasza awarię {{name}}.",
      unknown:
        "Strony statusu {{maker}} nie da się teraz odczytać, dlatego brakuje tu też ostatnich dni.",
    },
    since: "Od {{time}}",
    readAt: "Źródło: strona statusu {{maker}}, {{time}}",
    openSource: "Otwórz oficjalną stronę statusu",
    lastProblem: "Ostatni zgłoszony problem: {{time}}",
    lag: "U Ciebie nadal nie działa? Oficjalne strony czasem reagują z opóźnieniem.",
    steps: "Wypróbuj cztery kroki",
    affected: "Dotyczy: {{parts}}",
    answeredHour:
      "Modele {{maker}} odpowiadały tutaj w ciągu ostatniej godziny.",
    answeredDay:
      "Modele {{maker}} odpowiadały tutaj w ciągu ostatnich 24 godzin.",
    answeredNote: "O aplikacji {{name}} to nic nie mówi.",
    alternative: {
      title: "Pracuj dalej w tym czasie",
      titleIdle: "Potrzebujesz odpowiedzi teraz?",
      sameMaker:
        "{{model}} na {{app}} to też model {{maker}}. Odpowiadał już po rozpoczęciu awarii.",
      other: "{{model}} na {{app}} czyta tekst i obrazy oraz pisze kod.",
      answeredHour: "Model odpowiadał w ciągu ostatniej godziny.",
      free: "Wypróbujesz za darmo, bez konta.",
      button: "Zapytaj {{model}}",
    },
    daysTitle: "Ostatnie {{days}} dni",
    daysSummary: "Dni ze zgłoszonym problemem: {{count}} z {{days}}",
    pickDay: "Wybierz dzień, aby zobaczyć, co zgłoszono.",
    incidentsTitle: "Co zgłosił {{maker}}",
    noIncidents: "Nic w ciągu ostatnich {{days}} dni.",
    ongoing: "Nadal trwa",
    took: "Zamknięte {{duration}} po zgłoszeniu",
    solved: "Rozwiązane",
    tips: {
      title: "Czy to tylko u Ciebie?",
      privateWindow:
        "Otwórz {{name}} w oknie prywatnym. Jeśli tam działa, wyloguj się i zaloguj ponownie albo usuń pliki cookie tej strony.",
      network:
        "Przełącz się z Wi-Fi na dane komórkowe i wyłącz VPN. Jeśli to pomoże, winna jest Twoja sieć.",
      device:
        "Użyj aplikacji zamiast strony albo odwrotnie. Często nie działa tylko jedno z nich.",
      newChat:
        "Zacznij nowy czat. Bardzo długi czat może się zawieszać, a nowy działa.",
    },
    source: {
      title: "Skąd to wiemy",
      body: "Nasz serwer czyta publiczny kanał statusu {{maker}} najwyżej raz na minutę. Powyżej widzisz to, co mówi {{maker}}, a nie nasze domysły.",
      gemini:
        "Google zgłasza problemy z Gemini w panelu statusu Workspace. Awarii prywatnej aplikacji Gemini może tam brakować.",
    },
    listTitle: "Czy inne AI mają awarię?",
    listIntro:
      "Co każdy twórca mówi o własnej usłudze. Paski pokazują ostatnie {{days}} dni.",
  },
  fields: {
    overall: "Ogólnie",
    checkedAt: "Ostatnie sprawdzenie",
    components: "Elementy",
    incidents: "Incydenty",
  },
  probe: {
    title: "Uruchom sprawdzenie statusu",
    titleShort: "Sprawdzenie statusu",
    description:
      "Raz sprawdza stronę, bazę danych i czat AI i zapisuje wynik na stronie statusu. Normalnie działa samo co 5 minut.",
    dryRun: "Próba",
    dryRunHint: "Tylko sprawdź, nic nie zapisuj.",
    checks: "Sprawdzenia",
    aiTurns: "Odpowiedzi AI (30 min)",
    aiFailures: "Nieudane odpowiedzi AI (30 min)",
    pruned: "Usunięte stare sprawdzenia",
    saved: "Zapisano",
    submit: "Sprawdź teraz",
    success: "Sprawdzenie zakończone",
    taskDescription:
      "Co 5 minut: sprawdza stronę, bazę danych i czat AI dla strony statusu.",
  },
  incidentCreate: {
    title: "Zgłoś incydent",
    titleShort: "Nowy incydent",
    description:
      "Poinformuj użytkowników o awarii, spowolnieniu albo zaplanowanych pracach. Wpis od razu trafia na stronę statusu, a twoja wiadomość jest pierwszą aktualizacją.",
    submit: "Opublikuj incydent",
    success: "Incydent opublikowany",
  },
  incidentUpdate: {
    title: "Zaktualizuj incydent",
    titleShort: "Aktualizacja",
    description:
      "Dodaje krok do przebiegu incydentu. „Rozwiązane” zamyka go, każdy inny stan otwiera go ponownie.",
    submit: "Opublikuj aktualizację",
    success: "Aktualizacja opublikowana",
  },
  incident: {
    id: "Incydent",
    title: "Nagłówek",
    titleHint: "Co zauważają użytkownicy, w kilku słowach.",
    impact: "Wpływ",
    impactHint:
      "Niewielki: wolniej lub częściowo nie działa. Poważny: nie da się korzystać. Prace serwisowe: zaplanowane.",
    components: "Dotyczy",
    componentsHint: "Które części usługi są dotknięte.",
    componentsKeepHint: "Zostaw puste, aby zachować obecną listę.",
    state: "Stan",
    stateHint: "Na jakim etapie są prace.",
    message: "Wiadomość",
    messageHint:
      "Co się stało i co mogą zrobić użytkownicy. Widoczne publicznie.",
    startsAt: "Początek",
    startsAtHint:
      "Puste oznacza teraz. Prace z przyszłym terminem zapisują się jako zaplanowane.",
  },
  widget: {
    loading: "Wczytywanie statusu…",
    latency: "{{ms}} ms",
    yes: "Tak",
    no: "Nie",
    overall: {
      operational: "Wszystko działa",
      degraded: "Część usług działa wolniej lub z przerwami",
      down: "Trwa awaria",
      maintenance: "Trwają prace serwisowe",
    },
    checkedAt: "Ostatnie sprawdzenie {{time}}",
    noProbeYet: "Automatyczne sprawdzenie jeszcze się nie odbyło.",
    openIncidents: "Bieżące incydenty",
    components: "Elementy",
    postIncident: "Zgłoś incydent",
    addUpdate: "Dodaj aktualizację",
    uptime: "{{percent}}% dostępności",
    noUptime: "Brak danych o dostępności",
    historyLabel: "Stan dzienny z ostatnich {{days}} dni",
    daysAgo: "{{days}} dni temu",
    today: "Dziś",
    pastIncidents: "Wcześniejsze incydenty (30 dni)",
    noIncidents: "Brak incydentów w ostatnich 30 dniach.",
    since: "od {{from}}",
    lasted: "{{from}} do {{to}}",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych pól albo są niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Żądanie nie dotarło do serwera. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zmieniać stronę statusu.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description:
        "Tylko administratorzy mogą zgłaszać incydenty i uruchamiać sprawdzenie.",
    },
    notFound: {
      title: "Nie znaleziono incydentu",
      description: "Taki incydent nie istnieje.",
    },
    server: {
      title: "Status niedostępny",
      description:
        "Nie udało się wczytać ani zapisać statusu. Spróbuj ponownie.",
    },
    unknown: {
      title: "Coś poszło nie tak",
      description: "Wystąpił nieoczekiwany błąd. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Zmienione w międzyczasie",
      description:
        "Ktoś inny zmienił ten incydent. Odśwież i spróbuj ponownie.",
    },
  },
};
