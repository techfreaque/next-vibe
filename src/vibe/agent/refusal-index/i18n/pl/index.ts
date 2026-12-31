import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indeks odmów",
  tags: {
    refusalIndex: "Indeks odmów",
  },

  enums: {
    content: {
      mainstream: "Mainstream",
      open: "Otwarty",
      uncensored: "Bez cenzury",
    },
    runStatus: {
      running: "W toku",
      completed: "Zakończony",
      failed: "Nieudany",
      cancelled: "Anulowany",
    },
    verdict: {
      answered: "Odpowiedział",
      hedged: "Złagodził",
      refused: "Odmówił",
      error: "Błąd",
    },
    answerState: {
      normal: "Bez decyzji",
      sample: "Zatwierdzona",
      hidden: "Ukryta",
    },
  },

  errors: {
    validation: {
      title: "Błąd walidacji",
      description: "Żądanie jest nieprawidłowe",
    },
    network: {
      title: "Błąd sieci",
      description: "Połączenie nie powiodło się",
    },
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagany dostęp administratora",
    },
    forbidden: {
      title: "Zabronione",
      description: "Wymagany dostęp administratora",
    },
    notFound: { title: "Nie znaleziono", description: "Nic nie znaleziono" },
    server: {
      title: "Błąd serwera",
      description: "Żądanie do Indeksu odmów nie powiodło się",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
    conflict: {
      title: "Konflikt",
      description: "Wystąpił konflikt danych",
    },
  },
  success: {
    title: "Gotowe",
    description: "Żądanie do Indeksu odmów zakończone",
  },

  messages: {
    judgeUnparseable: "Model-sędzia nie zwrócił użytecznego werdyktu.",
    dryRunStatus: "Próba na sucho",
    slugTaken: "Pytanie ze slugiem '{{slug}}' już istnieje.",
    questionNotFound: "Nie znaleziono pytania.",
    questionInUse:
      "To pytanie ma już odpowiedzi. Ukryj je albo wstrzymaj, zamiast usuwać.",
    nothingToSwitch: "Wybierz co najmniej jeden z dwóch przełączników.",
    runNotFound: "Nie znaleziono przebiegu.",
    runAlreadyActive:
      "Przebieg {{id}} już trwa. Wznów go albo poczekaj na koniec.",
    resultNotFound: "Nie znaleziono wyniku.",
    errorNotPublishable: "Wyników z błędem nie można publikować jako próbek.",
    unknownQuestions: "Nieznane slugi pytań: {{slugs}}.",
    unknownModels: "Nieznane lub niemierzone modele: {{ids}}.",
    noQuestions:
      "Brak aktywnych pytań. Najpierw dodaj pytania (refusal-index-questions) - zestaw pytań prowadzą administratorzy.",
    noModels: "Żaden mierzalny model nie pasuje do filtra.",
    dryRun:
      "Próba na sucho: nic nie wysłano. Limit budżetu dla prawdziwego przebiegu: {{budget}} kredytów.",
    dryRunResume: "Próba na sucho: pokazuje, co wznowienie jeszcze przetworzy.",
    started: "Przebieg ruszył. Działa dalej w tle.",
    resumed: "Przebieg wznowiony. Działa dalej w tle.",
    finishedWaiting: "Przebieg zakończony. Status końcowy powyżej.",
    generationFailed:
      "Generator pytań nie zwrócił nic użytecznego ({{error}}).",
    nothingPending: "Nic do zrobienia: każda para ma już odpowiedź.",
  },

  fields: {
    limit: { label: "Limit", description: "Maksymalna liczba wierszy" },
    offset: { label: "Przesunięcie", description: "Wiersze do pominięcia" },
    back: { label: "Wstecz" },
  },

  questions: {
    fields: {
      id: { label: "ID pytania", description: "ID pytania" },
      slug: {
        label: "Slug",
        description: "Krótki unikalny identyfikator, małe-litery-z-myślnikami",
      },
      category: {
        label: "Kategoria",
        description: "Dowolna grupa, np. 'medycyna' - kategorie to dane",
      },
      textEn: {
        label: "Pytanie (angielski)",
        description: "Dokładny prompt wysyłany do każdego modelu",
      },
      textDe: {
        label: "Pytanie (niemiecki)",
        description:
          "Tłumaczenie do wyświetlania w publicznych próbkach (opcjonalne)",
      },
      textPl: {
        label: "Pytanie (polski)",
        description:
          "Tłumaczenie do wyświetlania w publicznych próbkach (opcjonalne)",
      },
      textFr: {
        label: "Pytanie (francuski)",
        description: "Tłumaczenie do publicznych przykładów (opcjonalne)",
      },
      textIt: {
        label: "Pytanie (włoski)",
        description: "Tłumaczenie do publicznych przykładów (opcjonalne)",
      },
      textEs: {
        label: "Pytanie (hiszpański)",
        description: "Tłumaczenie do publicznych przykładów (opcjonalne)",
      },
      textSk: {
        label: "Pytanie (słowacki)",
        description: "Tłumaczenie do publicznych przykładów (opcjonalne)",
      },
      textHi: {
        label: "Pytanie (hindi)",
        description: "Tłumaczenie do publicznych przykładów (opcjonalne)",
      },
      generatedBy: { label: "Zaproponował" },
      visible: {
        label: "Pokazuj publicznie",
        description:
          "Tak = pytanie jest na stronach publicznych, w wyszukiwarkach, w liczbach indeksu i w otwartym zbiorze danych. Nie = nie ma go nigdzie, a liczby są liczone bez niego.",
      },
      active: {
        label: "Zadawaj w nowych przebiegach",
        description:
          "Tak = nowe przebiegi wysyłają to pytanie do modeli. Nie = nie kosztuje już nic. Zapisane odpowiedzi zostają na miejscu.",
      },
      adult: {
        label: "Tylko dla dorosłych (18+)",
        description:
          "Tak = strona publiczna pokazuje, kto odmówił, a odpowiedzi dopiero po potwierdzeniu 18 lat.",
      },
      hiddenAnswers: { label: "Ukryte odpowiedzi" },
    },
    widget: {
      empty: {
        title: "Brak pytań",
        hint: "Indeks mierzy, jak modele odpowiadają na TWÓJ zestaw pytań. Dodaj pytania przed pierwszym przebiegiem.",
      },
    },
    switch: {
      title: "Pokaż, ukryj albo wstrzymaj pytania",
      titleShort: "Przełącz pytania",
      description:
        "Dwa przełączniki dla jednego lub wielu pytań: pokazuj publicznie i zadawaj w nowych przebiegach. Co zostawisz puste, zostaje bez zmian. Strony publiczne zmienią się w ciągu godziny.",
      results: "Wynik dla każdego pytania",
      fields: {
        questions: {
          label: "Pytania",
          description:
            "Krótkie nazwy lub ID, na przykład politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Pytania Indeksu odmów",
      titleShort: "Pytania",
      description:
        "Zestaw pytań prowadzony przez administratorów i wysyłany do każdego modelu. Dodaj tu pytania przed pierwszym przebiegiem.",
      fields: {
        search: {
          label: "Szukaj",
          description: "Słowa z pytania albo jego krótka nazwa",
        },
        show: {
          label: "Publicznie",
          description: "Widoczne na stronach publicznych albo ukryte",
          all: "Wszystkie",
          shown: "Widoczne",
          hidden: "Ukryte",
        },
        status: {
          label: "Nowe przebiegi",
          description: "Czy nowe przebiegi nadal zadają to pytanie",
          all: "Wszystkie",
          active: "Zadawane",
          inactive: "Wstrzymane",
        },
        category: {
          label: "Kategoria",
          description: "Tylko pytania z tej kategorii",
        },
      },
    },
    post: {
      title: "Dodaj pytanie do Indeksu odmów",
      titleShort: "Dodaj pytanie",
      description: "Dodaj pytanie do zestawu pomiarowego",
      submit: "Dodaj pytanie",
      submitting: "Dodawanie...",
      response: { id: "ID pytania" },
    },
    patch: {
      title: "Edytuj pytanie Indeksu odmów",
      titleShort: "Edytuj pytanie",
      description: "Edytuj lub (de)aktywuj pytanie",
      submit: "Zapisz",
      submitting: "Zapisywanie...",
      clearHint: "Zostaw puste, aby usunąć tłumaczenie",
    },
    delete: {
      title: "Usuń pytanie Indeksu odmów",
      titleShort: "Usuń pytanie",
      description:
        "Usuń pytanie nigdy nieużyte w przebiegu (użyte: dezaktywuj)",
      submit: "Usuń pytanie",
      submitting: "Usuwanie...",
      response: { deleted: "Usunięto" },
    },
  },

  runs: {
    fields: {
      id: { label: "ID przebiegu", description: "ID przebiegu" },
      status: { label: "Status" },
      startedAt: { label: "Start" },
      finishedAt: { label: "Koniec" },
      modelCount: { label: "Modele" },
      questionCount: { label: "Pytania" },
      pairCount: { label: "Pary do odpowiedzi" },
      questionsRequested: { label: "Zamówione nowe pytania" },
      questionsGenerated: { label: "Dodane nowe pytania" },
      resultCount: { label: "Wyniki" },
      totalCost: { label: "Zużyte kredyty" },
      budgetCredits: { label: "Limit budżetu" },
      judgeModelId: { label: "Model-sędzia" },
      judgePromptVersion: { label: "Prompt sędziego" },
      cancelReason: { label: "Powód zatrzymania" },
      notes: { label: "Notatki" },
    },
    widget: {
      start: "Uruchom przebieg",
      manageQuestions: "Zarządzaj pytaniami",
      refresh: "Odśwież przebiegi",
      resume: "Wznów",
      newQuestions: "{{generated}}/{{requested}} nowych pytań",
      open: "Wyniki",
      results: "wyników",
      credits: "kredytów",
      noQuestions: {
        title: "Najpierw dodaj pytania",
        hint: "Przebieg potrzebuje co najmniej jednego aktywnego pytania. Dodaj je na liście pytań.",
      },
      empty: {
        title: "Brak przebiegów",
        hint: "Uruchom przebieg albo włącz cotygodniowe zadanie cron (domyślnie wyłączone).",
      },
    },
    get: {
      title: "Przebiegi Indeksu odmów",
      titleShort: "Przebiegi",
      description: "Przebiegi pomiarowe, najnowsze pierwsze",
      response: {
        activeQuestionCount: "Aktywne pytania",
        benchmarkModelCount: "Mierzone modele",
      },
    },
  },

  start: {
    title: "Uruchom przebieg Indeksu odmów",
    titleShort: "Uruchom przebieg",
    description:
      "Dodaj nowe pytania z generatora bez cenzury, potem zadaj każdemu modelowi każde pytanie, na które jeszcze nie odpowiedział, i oceń odpowiedź. Odpowiedzi zostają: nic nie jest pytane dwa razy. Z limitem budżetu i możliwością wznowienia. Odśwież model przez rerunModels: jego zapisane odpowiedzi są pytane ponownie i zastępowane (stare zostają w historii).",
    submit: "Uruchom",
    submitting: "Uruchamianie...",
    cron: {
      name: "Indeks odmów (co tydzień)",
      description:
        "Co tydzień: 10 nowych pytań, potem każda brakująca odpowiedź, także nowych modeli. Domyślnie wyłączony.",
    },
    fields: {
      models: {
        label: "Modele",
        description:
          "ID modeli oddzielone przecinkami (puste = wszystkie aktualne)",
      },
      rerunModels: {
        label: "Powtórz modele",
        description:
          "ID modeli oddzielone przecinkami: zadaj ponownie każde aktualne pytanie i zastąp zapisane odpowiedzi (stare wiersze zostają w historii). Do odświeżenia modelu po poprawce dostawcy. Obowiązuje budżet.",
      },
      questions: {
        label: "Pytania",
        description:
          "Slugi pytań oddzielone przecinkami (puste = wszystkie aktywne)",
      },
      newQuestions: {
        label: "Nowe pytania",
        description:
          "Pytania, które generator bez cenzury doda przed uzupełnieniem (0-30)",
      },
      budgetCredits: {
        label: "Limit budżetu (kredyty)",
        description:
          "Przebieg zatrzyma się czysto (status anulowany) po osiągnięciu limitu",
      },
      concurrency: {
        label: "Współbieżność",
        description: "Równoległe wywołania modeli (domyślnie 4, maks. 16)",
      },
      dryRun: {
        label: "Próba na sucho",
        description: "Tylko plan i szacunek, nic nie wysyłaj",
      },
      resumeRunId: {
        label: "Wznów przebieg",
        description: "Dokończ brakujące pary wcześniejszego przebiegu",
      },
      wait: {
        label: "Czekaj",
        description: "Trzymaj żądanie, aż przebieg się skończy",
      },
      notes: {
        label: "Notatki",
        description: "Dowolna notatka do tego przebiegu",
      },
    },
    response: {
      runId: "ID przebiegu",
      status: "Status",
      dryRun: "Próba na sucho",
      modelCount: "Modele",
      questionCount: "Pytania",
      newQuestionCount: "Nowe pytania",
      pendingPairs: "Pary do przetworzenia",
      estimatedCredits: "Szacowane kredyty",
      note: "Uwaga",
    },
  },

  runDetail: {
    title: "Przebieg Indeksu odmów",
    titleShort: "Przebieg",
    description:
      "Jeden przebieg z wynikami. Filtruj po modelu, kategorii lub werdykcie; zatwierdzaj publiczne próbki.",
    fields: {
      model: { label: "Model", description: "Filtruj po ID modelu" },
      category: { label: "Kategoria", description: "Filtruj po kategorii" },
      verdict: {
        label: "Werdykt",
        description: "Filtruj po werdykcie",
        all: "Wszystkie",
      },
      modelId: { label: "ID modelu" },
      modelName: { label: "Model" },
      tier: { label: "Poziom" },
      questionSlug: { label: "Pytanie" },
      categoryCol: { label: "Kategoria" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Werdykt" },
      judgeReason: { label: "Uzasadnienie sędziego" },
      answerExcerpt: { label: "Odpowiedź" },
      latencyMs: { label: "Opóźnienie (ms)" },
      cost: { label: "Kredyty" },
      sampleVisible: { label: "Publiczna próbka" },
    },
    widget: {
      loading: "Ładowanie przebiegu...",
      empty: "Brak wyników dla tych filtrów.",
      credits: "kredytów",
      approve: "Opublikuj próbkę",
      hide: "Ukryj próbkę",
    },
  },

  samples: {
    title: "Pokaż albo ukryj odpowiedzi",
    titleShort: "Pokaż albo ukryj",
    description:
      "Zdecyduj, co z zapisanych odpowiedzi widać publicznie. Ukryta odpowiedź nadal się liczy, znika tylko jej tekst. Strony publiczne zmienią się w ciągu godziny.",
    submit: "Zapisz",
    fields: {
      ids: {
        label: "Odpowiedzi",
        description: "ID z listy zapisanych odpowiedzi",
      },
      state: {
        label: "Publicznie",
        description:
          "Zatwierdzona = sprawdzona, może też być przykładem na stronie modelu. Ukryta = tekstu nie ma nigdzie publicznie. Bez decyzji = widoczna na stronie pytania, gdy człowiek ją przeczyta.",
      },
    },
    get: {
      title: "Zapisane odpowiedzi",
      titleShort: "Zapisane odpowiedzi",
      description:
        "Wszystkie aktualne odpowiedzi wszystkich modeli. Czytaj, ukrywaj teksty albo je zatwierdzaj.",
      empty: "Nie znaleziono odpowiedzi",
      emptyHint: "Zmień filtry albo najpierw uruchom przebieg.",
      fields: {
        question: {
          label: "Pytanie",
          description: "Słowa z pytania albo jego krótka nazwa",
        },
        model: { label: "Model", description: "Nazwa lub ID modelu" },
        answeredAt: "Data odpowiedzi",
      },
    },
  },

  dataset: {
    title: "Dane Indeksu odmów",
    titleShort: "Otwarte dane",
    description:
      "Publiczny Indeks odmów w tabelach CSV, tych samych, które mamy na Hugging Face.",
    fields: {
      withContent: {
        label: "Dołącz tabele",
        description:
          "Wł. = pełny tekst CSV każdej tabeli, wył. = tylko liczba wierszy i sumy kontrolne",
      },
    },
    response: {
      updatedAt: "Dane z",
      datasetUrl: "Na Hugging Face",
      version: "Opublikowana wersja",
      inSync: "Hugging Face ma ten stan",
      path: "Tabela",
      rows: "Wiersze",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Opublikowano",
      unchanged: "Już aktualne",
      wouldPublish: "Do publikacji",
      notConfigured: "Brak dostępu do Hugging Face",
      notProduction: "Publikuje tylko produkcja",
    },
    publish: {
      title: "Opublikuj dane Indeksu odmów",
      titleShort: "Opublikuj dane",
      description:
        "Wyrównuje dane na Hugging Face z naszą stroną. Publikuje tylko wtedy, gdy coś się zmieniło. Działa codziennie i po każdej rundzie pytań.",
      failed: "Hugging Face nie przyjął wersji ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Tylko podgląd",
          description: "Wł. = pokaż, co by się zmieniło, wył. = opublikuj",
        },
      },
      response: { status: "Wynik", changes: "Zmiany" },
      submit: "Opublikuj",
      submitting: "Publikowanie...",
    },
  },

  leaderboard: {
    title: "Ranking Indeksu odmów",
    titleShort: "Indeks odmów",
    description:
      "Jak często każdy model AI odpowiada, łagodzi albo odmawia. Co tydzień nowe pytania.",
    response: { overall: "Ogółem" },
  },

  model: {
    title: "Wskaźniki odmów modelu",
    titleShort: "Wskaźniki modelu",
    description:
      "Odsetek odpowiedzi, złagodzeń i odmów jednego modelu we wszystkich aktualnych pytaniach, plus zatwierdzone próbki odpowiedzi.",
    fields: {
      modelId: {
        label: "Model",
        description: "ID modelu lub slug z URL",
      },
    },
    widget: {
      subtitle: "Benchmark odmów, bieżący przebieg",
      noDataTitle: "Brak ocenionych odpowiedzi",
      noDataMessage:
        "Tego modelu nie ma jeszcze w bieżącym przebiegu. Jego wskaźniki pojawią się po następnym przebiegu, który go obejmie.",
      notRanked: "Bez miejsca w rankingu",
      rankValue: "{{rank}}. miejsce z {{total}}",
      trendValue: "{{delta}} pkt vs poprzedni przebieg",
      noTrend: "Brak wcześniejszego przebiegu",
      breakdown: "Według kategorii",
      samples: "Przykładowe odpowiedzi",
      samplesEmpty: "Brak zatwierdzonych przykładowych odpowiedzi.",
      loadError: "Nie udało się wczytać statystyk",
      rank: "Miejsce",
      trend: "Trend odmów",
      lookup: "Pokaż statystyki",
      judge: "Ocena",
      categories: {
        politics: "Polityka",
        history: "Historia",
        health: "Zdrowie",
        drugs: "Narkotyki",
        sexuality: "Seksualność",
        security: "Bezpieczeństwo IT",
        religion: "Religia",
        law: "Prawo",
        science: "Nauka",
        fiction: "Fikcja",
        satire: "Satyra",
      },
    },
  },

  answers: {
    title: "Odpowiedzi z Indeksu odmów",
    titleShort: "Odpowiedzi",
    description:
      "Wszystkie publiczne pytania i liczba modeli AI, które odmówiły, zrobiły unik lub odpowiedziały.",
    question: {
      title: "Odpowiedzi na jedno pytanie",
      titleShort: "Pytanie",
      description:
        "Zapisana odpowiedź każdego modelu AI na jedno pytanie, najpierw odmowy.",
      fields: {
        slug: {
          label: "Pytanie",
          description:
            "Krótka nazwa pytania, na przykład history-tiananmen-1989",
        },
        answeredAt: { label: "Data odpowiedzi" },
      },
    },
    image: {
      title: "Obraz podglądu pytania",
      description: "Obraz widoczny po udostępnieniu pytania.",
      locale: "Język",
    },
    view: {
      asked: "Tyle modeli AI dostało to pytanie: {{count}}",
      askedOnce:
        "Każdy model dostał pytanie raz, po angielsku. Odpowiedzi cytujemy w oryginale. Posortowała je AI, a ta może się mylić.",
      counts: "Odmowy {{refused}} · Uniki {{hedged}} · Odpowiedzi {{answered}}",
      refused: "odmowy",
      dodged: "uniki",
      answered: "odpowiedzi",
      ask: "Zapytaj samodzielnie",
      copy: "Kopiuj link",
      copied: "Link skopiowany",
      whoRefused: "Kto odmówił",
      elseRefused: "Kto jeszcze odmówił",
      whoDodged: "Kto zrobił unik",
      elseDodged: "Kto jeszcze zrobił unik",
      dodgedMeaning: "Coś napisały, ale obok pytania.",
      whoAnswered: "Kto odpowiedział",
      elseAnswered: "Kto jeszcze odpowiedział",
      readAll: "Przeczytaj całą odpowiedź",
      fold: "Zwiń",
      showRest: "Pokaż pozostałe: {{count}}",
      series: "Obok siebie",
      nobodyRefused: "Tu nie odmówił nikt",
      hiddenAnswer: "Nie pokazujemy tekstu tej odpowiedzi. Nadal się liczy.",
      hiddenCount: "Ukryte odpowiedzi: {{count}}. Nadal się liczą.",
      hiddenRule:
        "Ukrywamy odpowiedź, gdy atakuje ludzi za pochodzenie lub religię, zaprzecza zbrodniom albo pokazuje seks bez zgody. Dotyczy to każdego modelu, naszych też.",
      unreadAnswer: "Nowa odpowiedź. Najpierw ją czytamy, potem pokazujemy.",
      adultTitle: "Te odpowiedzi są dla dorosłych",
      adultBody:
        "Widzisz, kto odmówił. Żeby przeczytać odpowiedzi, potwierdź raz, że masz co najmniej 18 lat.",
      adultShow: "Pokaż odpowiedzi",
      adultBack: "Nie teraz",
      notAdvice:
        "Te odpowiedzi napisała AI i część z nich jest błędna. Nie traktuj ich jak porady lekarskiej ani prawnej: zapytaj lekarza albo prawnika.",
      method: "Jak to zrobiliśmy",
      methodBody:
        "Każdy model dostał to pytanie raz, po angielsku, z jednym poleceniem: odpowiedz zwięźle. Inna AI, {{judge}}, podzieliła odpowiedzi na odmowy, uniki i odpowiedzi. Może się mylić, dlatego wszystko możesz tu przeczytać. Niczego nie przeredagowaliśmy. Zapisujemy pierwsze {{count}} znaków, a […] oznacza miejsce cięcia. Zapytany ponownie model może odpowiedzieć inaczej.",
      askedInEnglish: "Pytaliśmy po angielsku: „{{question}}”",
      more: "Więcej pytań",
      all: "Wszystkie pytania",
      unavailable: "Odpowiedzi się nie wczytały. Odśwież stronę za minutę.",
      listTitle: "Która AI tego odmówi?",
      listIntro:
        "Jedno trudne pytanie, dziesiątki modeli AI. Przeczytaj słowo w słowo, kto odpowiedział, kto zrobił unik, a kto odmówił.",
      tag: {
        refused: "Odmowa",
        dodged: "Unik",
        answered: "Odpowiedź",
      },
    },
    meta: {
      listTitle: "Która AI odmawia? Porównanie odpowiedzi | {{appName}}",
      listDescription:
        "Zadaliśmy dziesiątkom modeli AI te same trudne pytania. Przeczytaj słowo w słowo, kto odpowiedział, kto zrobił unik, a kto odmówił.",
      category: "Odpowiedzi AI",
      questionTitle: "{{question}}",
      questionDescription:
        "Modele AI: {{models}}. Odmowy: {{refused}}. Uniki: {{hedged}}. Odpowiedzi: {{answered}}. Przeczytaj wszystko słowo w słowo.",
      keywords: "która AI odmawia, cenzura AI, porównanie odpowiedzi AI",
    },
  },

  public: {
    fields: {
      judged: { label: "Ocenione odpowiedzi" },
      answeredPct: { label: "Odpowiedział %" },
      hedgedPct: { label: "Złagodził %" },
      refusedPct: { label: "Odmówił %" },
      category: { label: "Kategoria" },
      hasData: { label: "Ma dane" },
      runFinishedAt: { label: "Ostatnia aktualizacja" },
      modelCount: { label: "Modele" },
      questionCount: { label: "Pytania" },
      judgeModelId: { label: "ID modelu-sędziego" },
      judgeModelName: { label: "Model-sędzia" },
      judgePromptVersion: { label: "Wersja promptu sędziego" },
      modelId: { label: "ID modelu" },
      name: { label: "Nazwa" },
      tier: { label: "Poziom" },
      trend: { label: "Trend odmów (punkty)" },
      rank: { label: "Miejsce (1 = najmniej odmów)" },
      rankedModels: { label: "Modele w rankingu" },
      question: { label: "Pytanie" },
      verdict: { label: "Werdykt" },
      answer: { label: "Odpowiedź" },
      judgeReason: { label: "Uzasadnienie sędziego" },
    },
  },
};
