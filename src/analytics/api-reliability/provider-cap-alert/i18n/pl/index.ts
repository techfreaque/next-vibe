import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} odrzuca nasze zapytania: brak środków",
      summary:
        "{{provider}} odrzuca nasze zapytania, bo skończyły się tam nasze środki. Tego salda nie możemy odczytać sami.",
    },
    outage: {
      subject: "{{model}} nie odpowiada przez {{provider}}",
      summary:
        "Nieudane zapytania: {{count}} ({{hours}}), ani jedno nie przeszło. {{others}}",
    },
    near: {
      subject: "{{provider}}: wykorzystano {{percent}} dziennego limitu",
      summary:
        "Dziś wydano {{spent}} z {{cap}}. Po osiągnięciu limitu {{provider}} odrzuca wszystko do północy UTC.",
    },
    cap: {
      subject: "{{provider}} osiągnął dzienny limit",
      summary:
        "{{provider}} odrzuca nasze zapytania do północy UTC, bo nasz klucz osiągnął dzienny limit. Wydano dziś: {{spent}}.",
    },
  },
  others: {
    some: "Mają go też inni dostawcy: {{names}}.",
    none: "Nie ma go żaden inny dostawca, więc nikt nie może go używać.",
  },
  cause: {
    empty:
      "{{provider}} sam podaje, że nasze środki nie wystarczą na to zapytanie.",
    concurrency: "{{provider}} nie przyjmuje więcej zapytań naraz (429).",
    context: "Zapytania są dłuższe, niż pozwala {{provider}} (400).",
    worker: "{{provider}} nie ma na to wolnej maszyny (546).",
    stream: "{{provider}} urywa odpowiedzi.",
    http: "{{provider}} odpowiada błędem {{status}}.",
    cap: "Limit jest ustawiony na naszym koncie w {{provider}}, nie w aplikacji.",
  },
  ifNothing: {
    empty: "Modele, które ma tylko {{provider}}, nadal nie odpowiadają.",
    some: "Każde zapytanie najpierw traci czas w {{provider}}.",
    none: "Kto wybierze {{model}}, zobaczy błąd.",
    cap: "Modele, które ma tylko {{provider}}, nie działają do północy UTC.",
  },
  steps: {
    topUp: {
      title: "Doładuj {{provider}}",
      effect: "Modele odpowiedzą znowu kilka minut po płatności.",
    },
    errors: {
      title: "Przeczytaj komunikaty błędów",
      effect: "Pokazuje błędy tego modelu. Niczego nie zmienia.",
      link: "Otwórz błędy",
    },
    provider: {
      title: "Sprawdź nasze konto w {{provider}}",
      effect: "Poszukaj awarii, limitu albo nowej nazwy modelu.",
      link: "Otwórz {{provider}}",
    },
    off: {
      title: "Wyłącz model u {{provider}}",
      effect: "Wyłącz tę trasę na liście modeli i wydaj wersję.",
      undo: "Włącz trasę z powrotem.",
    },
    raise: {
      title: "Podnieś lub usuń dzienny limit",
      effect:
        "Ustaw to na naszym koncie w {{provider}}. Modele od razu znów odpowiadają.",
    },
  },
  figures: {
    failed: "Nieudane zapytania",
    spent: "Wydane dziś",
    cap: "Dzienny limit",
    route: "Trasa",
  },
  over: {
    empty:
      "{{provider}} od {{hours}} nie odrzucił żadnego zapytania z braku środków.",
    unused:
      "Od {{hours}} nic nie szło przez {{provider}} do {{model}}, więc nie wiadomo, czy znowu odpowiada.",
    subject: "Rozwiązane: {{subject}}",
    outage: "{{model}} znów odpowiada przez {{provider}}.",
    cap: "Od północy UTC limit liczy się od zera.",
  },
};
