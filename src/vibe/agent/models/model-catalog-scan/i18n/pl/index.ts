import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agent",
  tags: {
    models: "Modele",
  },

  get: {
    title: "Skan katalogu modeli",
    titleShort: "Skan katalogu",
    description:
      "Ostatnie porównanie list modeli wszystkich dostawców: nowe modele, których jeszcze nie oferujemy, zmiany cen, usunięte ID i zapowiedziane wyłączenia. Tylko odczyt.",
    success: {
      title: "Skan wczytany",
      description: "Wczytano ostatni skan katalogu modeli.",
    },
  },

  post: {
    title: "Uruchom skan katalogu modeli",
    titleShort: "Uruchom skan",
    description:
      "Pobiera teraz listy modeli i aktualne ceny od wszystkich dostawców, porównuje je z naszymi definicjami, zapisuje raport i wysyła go do skrzynek ops. Nigdy nie zmienia kodu.",
    fields: {
      force: {
        label: "Uruchom mimo świeżego skanu",
        description:
          "Uruchamia nowy skan, nawet jeśli jest już dzisiejszy raport. Bez tej opcji dostajesz dzisiejszy raport.",
      },
      sendEmail: {
        label: "Wyślij raport mailem",
        description: "Wysyła raport na hi@ i thea@unbottled.ai.",
      },
    },
    success: {
      title: "Skan zakończony",
      description: "Zapisano skan katalogu modeli.",
    },
  },

  response: {
    scan: "Skan",
    report: "Raport",
    history: "Poprzednie skany",
    skipped: "Pominięto (świeży skan)",
    reportText: "Raport",
  },

  widget: {
    model: "Model",
    providerModel: "Dostawca i identyfikator modelu",
    details: "Szczegóły",
    kind: "Typ",
    publishedAt: "Data publikacji",
    expiresAt: "Data wyłączenia",
    back: "Wróć",
    runNow: "Skanuj teraz",
    running: "Skanuję...",
    empty: {
      title: "Jeszcze nie było skanu",
      message:
        "Pierwszy skan ruszy zgodnie z harmonogramem. Uruchom go teraz i zobacz, co zmieniło się u dostawców.",
    },
    skipped:
      'Jest już dzisiejszy raport, więc niczego nie pobrano ponownie. Zaznacz "Uruchom mimo świeżego skanu", żeby zrobić nowy.',
    scannedAt: "Zeskanowano",
    newSince: "Nowe od",
    emailedTo: "Wysłano do",
    notEmailed: "Nie wysłano",
    emailError: "Wysyłka nie powiodła się",
    metrics: {
      newModels: "Nowe modele",
      uncensored: "Wyglądają na bez cenzury",
      priceChanges: "Zmiany cen",
      missing: "Zniknęły u dostawcy",
      deprecations: "Zapowiedziane wyłączenia",
      sourceErrors: "Błędne źródła",
    },
    sections: {
      newModels: "Nowe modele u dostawców",
      priceChanges: "Zmiany cen i kontekstu",
      missing: "Usunięte u dostawcy",
      deprecations: "Zapowiedziane wyłączenia",
      sources: "Źródła",
      history: "Poprzednie skany",
    },
    legacy: "legacy",
    suspect: "podejrzane, sprawdź fetcher",
    uncensored: "bez cenzury",
    ok: "ok",
    failed: "błąd",
    models: "modeli",
    perMillion: "za 1M",
    context: "kontekst",
  },

  reportEmail: {
    subject:
      "Przegląd katalogu modeli z {{date}}: {{new}} nowych modeli, {{changes}} zmian cen{{underPriced}}, {{gone}} wycofanych",
    since:
      "Nowe modele u dostawców od {{date}}. Przegląd nie wprowadził żadnych zmian automatycznie.",
    underPriced: "{{count}} z zaniżoną ceną",
    belowLive: "Cena w katalogu niższa od aktualnej",
    rises: "Podwyżki do czasu następnego wydania",
    riseRates: "stara → nowa cena",
    riseUnits: {
      tokens: "wejście / wyjście / cache, USD za 1 mln tokenów",
      imageTokens: "za 1 mln tokenów obrazu",
      image: "za obraz",
      clip: "za utwór",
      second: "za sekundę",
      character: "za 1000 znaków",
      request: "za zapytanie",
    },
    riseCost: "przy obecnym użyciu kosztuje nas około {{cost}} dziennie",
    riseCostUnknown: "koszt dzienny nieznany",
    observed: "Cena w katalogu niższa od zmierzonych kosztów",
    observedRow:
      "Mediana kosztu odpowiedzi wyniosła {{ratio}} razy tyle, ile wynosi cena katalogowa ({{samples}} odpowiedzi, suma według katalogu {{listed}}, szacowany koszt {{observed}})",
    additional: "Więcej pozycji w zapisanym raporcie: {{count}}",
    fullReport: "Pełny raport: {{command}}",
    input: "wejście",
    output: "wyjście",
  },

  task: {
    name: "Skan katalogu modeli",
    description:
      "Codziennie: porównuje listy modeli i ceny dostawców z naszym katalogiem, zapisuje raport i wysyła go, gdy pojawi się coś nowego.",
  },

  errors: {
    scanFailed: "Skan katalogu modeli nie powiódł się: {{error}}",
    loadFailed: "Nie udało się wczytać skanu katalogu modeli: {{error}}",
    server: {
      title: "Błąd serwera",
      description: "Nie udało się dokończyć skanu. Sprawdź logi serwera.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak.",
    },
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź opcje skanu.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się jako admin, żeby zobaczyć skany katalogu.",
    },
    forbidden: {
      title: "Tylko dla adminów",
      description: "Skany katalogu widzą i uruchamiają tylko admini.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Brak skanu katalogu.",
    },
    conflict: {
      title: "Konflikt",
      description: "Trwa inny skan. Spróbuj za chwilę.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
  },
};
