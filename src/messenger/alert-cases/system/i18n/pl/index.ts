import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  area: {
    client: "Przeglądarka",
    server: "Serwer",
    named: "{{area}}: {{name}}",
  },
  cases: {
    errors: {
      subject: "Otwarte błędy: {{count}}, nowe od wczoraj: {{fresh}}",
      summary:
        "Otwartych jest {{count}} różnych błędów, razem wystąpiły {{hits}} razy. W ostatnich 24 godzinach doszło {{fresh}} nowych, dzień wcześniej {{before}}.",
      cause: "Najczęstszy to {{share}} całości: {{name}}.",
      ifNothing: "Ludzie dalej trafiają na te błędy, a nowe giną na liście.",
    },
    recovery: {
      subject:
        "Automatyczne naprawy: {{count}} w godzinę, dzień wcześniej średnio {{average}}",
      summary:
        "W godzinie od {{time}} {{count}} stron lub zapytań potrzebowało drugiej próby. Wszyscy dostali wynik, tylko później.",
      ifNothing:
        "Nic się nie psuje. Jeśli tak zostanie, ludzie zauważą wolne strony.",
    },
    connections: {
      subject:
        "Połączenia na żywo zerwane po naszej stronie: {{ours}} w godzinę",
      summary:
        "Od {{time}} strony otworzyły w godzinę {{opened}} połączeń na żywo. Zerwanych: {{lost}} ({{share}}), stron: {{pages}}, z naszej winy: {{ours}}. Te strony znów są połączone i mają wszystko, co je ominęło.",
      ifNothing:
        "Dopóki strona nie połączy się znowu, ci ludzie dłużej czekają na odpowiedzi.",
    },
    connectionsOutside: {
      subject:
        "{{share}} połączeń na żywo zerwanych w godzinę, u nas nie znaleziono błędu",
      ifNothing:
        "Dopóki ich łącze się nie ustabilizuje, ci ludzie dłużej czekają na odpowiedzi.",
    },
    scheduler: {
      subject: "Zaplanowane zadania stoją od {{time}}",
      summary:
        "Główny serwer od {{lasts}} nie uruchomił żadnego zaplanowanego zadania. {{standby}}",
      ifNothing:
        "Maile, księgowania, przypomnienia i agenci czekają, aż harmonogram ruszy.",
    },
    covered: {
      subject:
        "Główny serwer od {{time}} nie uruchamia zadań, robi to drugi serwer",
      ifNothing:
        "Dopóki zadania uruchamia drugi serwer, nic nie czeka. Jeśli i on stanie, staną maile, księgowania, przypomnienia i agenci.",
    },
    missed: {
      subject: "Zadania, które nie ruszyły {{day}}: {{count}}",
      summary:
        "Te zadania miały ruszyć i nie ruszyły ani na głównym, ani na drugim serwerze.",
      cause: "Żaden z serwerów nie zapisał startu o tych godzinach.",
      ifNothing:
        "Praca z tych uruchomień przepadnie, dopóki ktoś jej nie nadrobi.",
    },
    mail: {
      subject: "{{provider}} odsyła nasze maile",
      summary:
        "{{provider}} od {{since}} odrzuca nasze maile, dotyczy to {{count}} osób.",
      ifNothing:
        "Kto ma tam adres, nie dostanie kodu do rejestracji ani potwierdzenia płatności.",
    },
  },
  standby: {
    runs: "Drugi serwer przejął zadania o {{time}}, więc nadal działają.",
    silent: "Drugi serwer też nic nie uruchomił.",
  },
  cause: {
    restart:
      "Aplikacja została zrestartowana o {{restart}}. Otwarte strony miały jeszcze starą wersję.",
    noRestart:
      "Aplikacja działa od {{restart}}, więc to nie nowa wersja. Przyczyny jeszcze nie znamy.",
    connectionsOurs: "U nas najczęściej: {{name}} ({{count}}).",
    connectionsOutside:
      "Nic nie wskazuje na to, że nasze serwery któreś zamknęły lub odrzuciły.",
    schedulerRestart:
      "Aplikacja została zrestartowana o {{restart}} i od tej pory harmonogram nie ruszył.",
    schedulerHangs:
      "Aplikacja działa od {{restart}}, więc to nie restart. Harmonogram się zawiesił.",
    blocked: "Nasz adres nadawcy jest na liście blokad {{provider}}: {{code}}",
    refused: "{{provider}} odrzuca według własnych zasad: {{code}}",
  },
  repairs: {
    chunkReload: "Strony przeładowane do nowej wersji",
    fetchRequest: "Strony pobrane drugą metodą",
    fetchBrowser: "Strony pobrane pełną przeglądarką",
    fetchStatusless: "Strony dostarczone bez statusu",
    live: "Przywrócone połączenia na żywo",
  },
  connections: {
    closed: "Zamknął je nasz serwer",
    refused: "Nasz serwer odrzucił połączenie",
    unanswered: "Nasz serwer nie odpowiedział stronie",
    together: "Kilka osób rozłączonych w tej samej sekundzie",
    release: "Przeniesione na drugi serwer na czas wydania",
    visitor: "Urządzenie uśpione, offline lub w nowej sieci",
    line: "Łącze zerwane między użytkownikiem a nami, nasze serwery niczego nie zamknęły",
    unknown: "Przyczyna nieznana",
    visits: "Wizyty w tej godzinie",
  },
  steps: {
    topError: {
      title: "Zobacz najczęstszy błąd",
      effect: "Pokazuje treść, miejsce w kodzie i osoby. Niczego nie zmienia.",
      link: "Otwórz błąd",
    },
    newest: {
      title: "Najpierw zobacz nowe błędy",
      effect:
        "Nowy błąd często pochodzi z ostatniej wersji. Niczego nie zmienia.",
      link: "Otwórz listę błędów",
    },
    close: {
      title: "Zamknij, gdy poprawka już działa",
      effect: "Zdejmuje błąd z listy. Jeśli wystąpi znowu, sam wróci.",
      undo: "Uruchom to samo polecenie z --resolved=false.",
      link: "Zamknij błąd",
      note: "Poprawka już działa.",
    },
    pulse: {
      title: "Uruchom zaległe zadania ręcznie",
      effect:
        "Uruchamia raz każde zaległe zadanie. Jeśli to działa, zawiesił się tylko zegar i pomoże restart aplikacji.",
      link: "Otwórz harmonogram",
    },
    status: {
      title: "Sprawdź harmonogram",
      effect: "Pokazuje ostatnie starty i to, co czeka. Niczego nie zmienia.",
      link: "Otwórz stan harmonogramu",
    },
    runTask: {
      title: "Uruchom teraz {{task}}",
      effect: "Uruchamia zadanie raz, ze zwykłymi ustawieniami.",
      link: "Otwórz zadanie",
    },
    bounces: {
      title: "Przeczytaj odesłane maile",
      effect:
        "Pokazuje, co odpowiedział {{provider}} i do kogo pisaliśmy. Niczego nie zmienia.",
      link: "Otwórz odesłane maile",
    },
    delist: {
      title: "Poproś {{provider}} o zdjęcie blokady",
      effect: "Podaj w formularzu nasz adres nadawcy i treść odesłanego maila.",
      link: "Otwórz formularz",
    },
  },
  figures: {
    open: "Otwarte błędy",
    fresh: "Nowe w 24 godziny",
    hits: "Wystąpienia",
    repaired: "Naprawy w godzinę",
    lastStart: "Ostatni start",
    missed: "Zadania bez startu",
    affected: "Osoby bez naszego maila",
  },
  tables: {
    errors: "Najczęstsze błędy",
    hits: "Ile razy",
    firstSeen: "Pierwszy raz",
    lastSeen: "Ostatnio",
    id: "ID",
    tasks: "Zadania bez startu",
    due: "Termin",
  },
  over: {
    subject: "Rozwiązane: {{subject}}",
    errors: "Otwarte błędy: zostało {{count}}",
    summary: "Ustało. Nie trzeba już nic robić.",
  },
};
