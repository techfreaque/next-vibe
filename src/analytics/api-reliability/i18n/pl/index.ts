import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} zgłasza błędy u {{provider}}",
    outageEvidence:
      "W ciągu {{hours}} godzin zarejestrowano {{count}} nieudanych żądań. Brak potwierdzonego ukończenia na tej trasie.",
    outageConcurrency: "HTTP 429. Dostawca osiągnął limit jednoczesnych żądań.",
    outageContext: "HTTP 400. Żądanie przekroczyło okno kontekstu dostawcy.",
    outageWorker: "HTTP 546. Dostawca osiągnął limit procesów roboczych.",
    outageStream: "Odpowiedź dostawcy zakończyła się błędem strumienia.",
    outageHttp: "Dostawca zwrócił HTTP {{status}}.",
    action: "Co zrobić",
    dailySpend: "Dzisiejsze wydatki",
    dailyCap: "Limit dzienny",
    remaining: "Pozostało",
    impact: "Skutek",
    zone: "Strefa czasowa",
    creditAmount: "{{amount}} kredytów",
    capHit: "Klucz {{provider}} osiągnął dzienny limit",
    lowBalance: "Saldo u dostawcy {{provider}} nie wystarczyło na żądanie",
    reached:
      "Klucz {{provider}} wykorzystał {{percent}} dziennego limitu {{cap}}",
    statusCap:
      "O {{date}} dostawca zgłosił limit wydatków dla żądania (429, api_key_usd_limit).",
    statusPayment:
      "O {{date}} dostawca odmówił rezerwacji kredytów dla żądania (402, insufficient_balance).",
    spent:
      "Dzisiejsze wydatki u dostawcy {{provider}} według rejestru: {{amount}}.",
    recorded: "Dzisiejsze zarejestrowane zużycie limitu Gab: {{credits}}.",
    gab: "Gab /v1/credits w chwili alertu: łącznie {{total}} ({{plan}} miesięcznie + {{purchased}} zakupionych).",
    gabUnknown: "Gab /v1/credits w chwili alertu: brak danych.",
    reported:
      "Zgłoszone saldo u dostawcy {{provider}}: dostępne {{available}}{{required}}.",
    required: " (żądanie wymagało do {{amount}})",
    unavailable: "brak danych",
    consequence:
      "Po osiągnięciu limitu dostawca zwraca 429 do 00:00 UTC. Żądania /v1 zwracają 503 model_overloaded, a próby czatu z tymi modelami kończą się błędem.",
    unexpected:
      "W PROVIDER_DAILY_CAPS nie ma dziennego limitu dla tego klucza. Usuń limit w panelu dostawcy.",
    raiseCap:
      "Zwiększ limit w panelu dostawcy i zaktualizuj PROVIDER_DAILY_CAPS (teraz {{cap}} dziennie) w {{file}}.",
    compare:
      "Porównaj rezerwację kredytów z saldem konta i sprawdź dostępność kredytów oraz trwające rezerwacje.",
    retry:
      "Nowe żądania chwilowo pomijają {{provider}}, po czym ponawiają próbę. Modele z inną trasą zmieniają trasę. Pozostałe żądania kończą się błędem bez opłat.",
    topup:
      "Podnieś próg i kwotę automatycznego doładowania powyżej największej rezerwacji albo doładuj konto teraz.",
    checked: "Sprawdzono o {{date}}.",
    usage:
      "Dzisiejsze wydatki u dostawcy {{provider}} według rejestru: {{spent}} z {{cap}} ({{percent}}).",
    ledger:
      "Rejestr używa kosztu podanego przez dostawcę, a w razie jego braku ceny katalogowej bez narzutu. Licznik dostawcy może wskazywać wyższą wartość.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Niezawodność",
  },

  get: {
    title: "Niezawodność API",
    titleShort: "Niezawodność API",
    description:
      "Odsetek udanych żądań, opóźnienia i klasy błędów dla /v1, w podziale na modele i klucze API.",
    hours: "Okres (godziny)",
    since: "Od",
    empty: "Brak żądań /v1 w tym okresie.",
    successRateHint:
      "Błędy po stronie klienta (złe żądanie, brak klucza, brak kredytów) nie wliczają się do odsetka udanych.",
    totals: {
      requests: "Żądania",
      ok: "Udane",
      successRate: "Odsetek udanych",
      p50Ms: "p50 łącznie",
      p95Ms: "p95 łącznie",
      ttftP50Ms: "p50 do pierwszego tokena",
      ttftP95Ms: "p95 do pierwszego tokena",
      latency: "p50 / p95 łącznie",
      firstToken: "p50 / p95 do pierwszego tokena",
      credits: "Naliczone kredyty",
    },
    sections: {
      models: "Według modelu",
      keys: "Według klucza API",
      errors: "Błędy według klasy",
    },
    columns: {
      model: "Model",
      provider: "Dostawca",
      key: "Klucz API",
      user: "Konto",
      requests: "Żądania",
      successRate: "Udane",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 pierwszy token",
      ttftP95Ms: "p95 pierwszy token",
      retries: "Ponowienia",
      topErrorClass: "Najczęstszy błąd",
      status: "Status",
      errorClass: "Klasa",
      errorCode: "Kod",
      count: "Liczba",
      credits: "Kredyty",
    },
    success: {
      title: "Raport wczytany",
      description: "Wyniki /v1 dla wybranego okresu.",
    },
  },

  cleanup: {
    title: "Usuń stare wpisy wyników /v1",
    titleShort: "Czyszczenie wyników",
    description:
      "Usuwa wpisy wyników żądań /v1 starsze niż okres przechowywania.",
    taskName: "Czyszczenie wyników /v1",
    taskDescription:
      "Codziennie: usuwa wpisy wyników żądań /v1, którym minął okres przechowywania.",
    deleted: "Usunięte wpisy",
    retentionDays: "Przechowywanie (dni)",
    success: {
      title: "Wyczyszczono",
      description: "Stare wpisy wyników zostały usunięte.",
    },
  },

  capAlert: {
    title: "Alert dziennego limitu dostawcy",
    titleShort: "Alert limitu",
    description:
      "Wysyła maila do zespołu ops, gdy klucz dostawcy osiągnie 80% lub 100% dziennego limitu wydatków. Jeden mail na dostawcę, próg i dzień UTC.",
    taskName: "Alert dziennego limitu dostawcy",
    taskDescription:
      "Co 15 minut: porównuje dzisiejsze wydatki z ledgera dla każdego dostawcy z dziennym limitem jego klucza.",
    alertsSent: "Wysłane alerty",
    providersChecked: "Sprawdzeni dostawcy",
    success: {
      title: "Limity sprawdzone",
      description: "Wydatki dostawców porównano z dziennymi limitami.",
    },
  },

  errors: {
    validation: {
      title: "Nieprawidłowe dane",
      description: "Sprawdź wartości i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Żądanie nie dotarło do serwera.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się jako admin, aby kontynuować.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Tylko dla adminów.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nic nie znaleziono.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wczytać ani zmienić danych o wynikach.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Stało się coś nieoczekiwanego.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description: "W międzyczasie dane się zmieniły.",
    },
  },
  figures: {
    title: "Niezawodność API",
    description: "Ile żądań API przyszło, ile się udało i jak długo trwały.",
    requests: "Żądania API",
    successRate: "Udane żądania API",
    slowRequests: "95% żądań API kończy się w",
    firstToken: "95% odpowiedzi API zaczyna się w",
    overTime: "Żądania API w czasie",
    byModel: "Żądania API według modelu",
    succeeded: "Udane",
    failed: "Nieudane",
    callerError: "Błąd po stronie klienta",
  },
};
