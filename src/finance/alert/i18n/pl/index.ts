import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} kredytów",
  unknown: "nieznane",
  more: "jeszcze {{count}}",
  open: "Otwórz {{provider}}",
  nothingEarned: "brak przychodu",
  allModels: "Wszystkie modele",
  allProviders: "Wszyscy dostawcy",
  steps: {
    topUp: {
      title: "Doładuj {{amount}} u {{provider}}",
      effect:
        "Razem z tym, co zostało, starczy przy obecnym zużyciu na około {{covers}}. Zapłacić może tylko Max. Wpłacone pieniądze zostają na koncie.",
    },
    assign: {
      title: "Przypisz {{unassigned}} do klucza API u {{provider}}",
      effect:
        "Kredyty są kupione, ale zapytania korzystają tylko z tego, co jest na kluczu. Nic nie kosztuje.",
    },
    reread: {
      title: "Odczytaj salda jeszcze raz",
      effect:
        "Zrób to po wpłacie. Sprawa zamknie się sama w ciągu godziny, gdy pieniędzy starczy na {{enough}}.",
      link: "Odczytaj salda",
    },
    usage: {
      title: "Zobacz, kto korzysta z {{provider}}",
      effect:
        "Pokazuje osoby, modele i koszty z ostatnich 7 dni. Niczego nie zmienia.",
      link: "Otwórz raport zużycia",
    },
    compare: {
      title: "Porównaj wywołania u {{provider}} z naszymi",
      effect:
        "Szukaj godzin i modeli, których nie znamy. Jeśli są, utwórz tam nowy klucz, wpisz go w {{setting}} na obu serwerach i usuń stary. To od razu zatrzyma skradziony klucz.",
    },
    key: {
      title: "Sprawdź dostęp u {{provider}}",
      effect:
        "Zaloguj się i zobacz, czy klucz nadal działa. Jest w ustawieniu {{setting}}.",
    },
    write: {
      title: "Napisz do {{provider}}",
      effect:
        "Daj im znać, że skończyły im się środki u {{hosts}}. Tylko oni mogą je uzupełnić.",
    },
    absorbed: {
      title: "Zobacz, za co zapłaciliśmy i nikogo nie obciążyliśmy",
      effect:
        "Pokazuje nieudane i przerwane odpowiedzi według dostawcy i dnia. Niczego nie zmienia.",
      link: "Otwórz pokryte koszty",
    },
    margins: {
      title: "Przelicz marżę każdego modelu",
      effect:
        "Pokazuje koszt i przychód według dostawcy i modelu za ostatni pełny dzień. Niczego nie zmienia.",
      link: "Otwórz kontrolę marży",
    },
    prices: {
      title: "Porównaj nasze ceny z cenami dostawców",
      effect:
        "Pokazuje nieaktualne ceny z cennika. Z --write wpisuje nowe do kodu, a działają od następnego wydania.",
    },
    reconcile: {
      title: "Porównaj jeszcze raz ostatnie 3 dni",
      effect:
        "Pokazuje kwoty z rachunku i z naszych zapisów dla każdego modelu. Spóźnione zapisy znikają z listy. Niczego nie zapisuje.",
      link: "Otwórz porównanie",
    },
    refunds: {
      title: "Zobacz zwroty z ostatnich 7 dni",
      effect:
        "Pokazuje, kto dostał zwrot i za którą płatność. Niczego nie zmienia.",
      link: "Otwórz zwroty",
    },
    disputes: {
      title: "Odpowiedz na spory",
      effect:
        "Pokazuje każdy otwarty spór i dzień, do którego bank czeka na naszą odpowiedź.",
      link: "Otwórz spory",
    },
    cancellations: {
      title: "Zobacz zakończone plany",
      effect:
        "Pokazuje, kto odszedł, z jakiego planu i jak płacił. Niczego nie zmienia.",
      link: "Otwórz zakończone plany",
    },
    supplier: {
      title: "Znajdź płatności do tych rachunków",
      effect:
        "Pokazuje rachunki, które czekają na bank. Wczytaj najnowszy wyciąg albo przypisz płatność ręcznie.",
      link: "Otwórz rachunki",
    },
    checkout: {
      title: "Policz zakupy jeszcze raz",
      effect:
        "Pokazuje, ilu kupujących próbowało i ilu zapłaciło. Niczego nie wysyła.",
      link: "Policz ponownie",
    },
    attempts: {
      title: "Zobacz ostatnie próby płatności kartą",
      effect: "Pokazuje każdą próbę z odpowiedzią banku. Niczego nie zmienia.",
      link: "Otwórz próby",
    },
    topUpOpen: {
      title: "Doładuj konto u {{provider}}",
      effect: "Zapłacić może tylko Max. Wpłacone pieniądze zostają na koncie.",
    },
    freeLimit: {
      title: "Zobacz dzisiejszy limit darmowych kredytów",
      effect:
        "Pokazuje, ile już zużyto i kto z niego korzysta. Niczego nie zmienia.",
      link: "Otwórz limit",
    },
  },
  cause: {
    unassigned:
      "Kupione kredyty za {{unassigned}} nie są przypisane do klucza API, więc zapytania nie mogą z nich korzystać.",
    autoTopUpFailed:
      "Poniżej {{trigger}} konto powinno doładować się samo, ale to się nie udało.",
    autoTopUpDue:
      "Saldo jest poniżej {{trigger}}, a automatyczne doładowanie jeszcze nie przyszło.",
    moreUse:
      "Zużycie większe niż zwykle: {{spend}} w ostatnich 24 godzinach zamiast {{normal}}.",
    normalUse: "Zwykłe zużycie. Ostatnie doładowanie prawie się skończyło.",
    unreadable: "Dostawca odpowiedział: {{reason}}",
    hosts:
      "{{provider}} przekazuje nasze zapytania innym hostom, a jego środki u {{hosts}} się skończyły. Nasze są w porządku.",
    unexplained:
      "Wywołania, których nie zapisaliśmy, albo ktoś inny używa naszego klucza.",
    absorbed:
      "{{absorbed}} poszło na odpowiedzi, za które nikt nie zapłacił. Ceny nie są przyczyną.",
    onePerson: "Jedno konto odpowiada za {{share}} tej kwoty.",
    manyPeople: "Kilka osób naraz zużywa więcej, liczba kont: {{accounts}}.",
    nothingBooked: "Tego dnia nie zapisaliśmy nic dla tych modeli.",
    bookedLess: "Dostawca naliczył więcej, niż zapisaliśmy.",
    bookedMore: "Zapisaliśmy więcej, niż naliczył dostawca.",
    declined: "Liczba prób odrzuconych przez banki: {{declines}}.",
    notReached:
      "Żadna próba nie dotarła do banku. Być może strona płatności nie działa albo nie docierają do nas powiadomienia od operatora.",
    usedUp: "Zwykłe zużycie. Ostatnie doładowanie się skończyło.",
    free: "{{freeShare}} tego zużycia to darmowe kredyty, a za nie płacimy my.",
  },
  ifNothing: {
    bookedMore:
      "Nikt nie traci pieniędzy. Pokazywana marża jest o tę kwotę niższa niż prawdziwa.",
    stop: "Przestaną odpowiadać modele, których nie ma żaden inny dostawca ({{stopCount}}): {{stopNames}}.",
    noStop:
      "Żaden model nie przestanie działać, bo wszystkie są też u innych dostawców.",
    move: "Modele, które przejdą do innego dostawcy: {{moveCount}}. To może kosztować więcej.",
    unreadable:
      "Nie zauważymy, gdy skończą się tam pieniądze, a zapytania zaczną zawodzić bez ostrzeżenia.",
    hosts: "Modele nadal odpowiadają, ale każda odpowiedź kosztuje nas więcej.",
    covered:
      "Nic się nie psuje, przychód to pokrywa. Saldo {{left}} tylko skończy się szybciej.",
    loss: "Na każdej takiej odpowiedzi tracimy pieniądze.",
    unexplained:
      "Jeśli to skradziony klucz, potrwa to, aż skończą się tam pieniądze.",
    search:
      "Wyszukiwanie w sieci działa dalej na innej wyszukiwarce. Błąd zobaczą tylko osoby, które same wybrały {{provider}}.",
    searchStops:
      "Wyszukiwanie w sieci przestanie działać, bo nie ma skonfigurowanej innej wyszukiwarki.",
  },
  proof: {
    calls: "Wywołania: {{calls}}, konta: {{accounts}}",
    split:
      "Wyjaśnione naszymi zapisami: {{explained}}. Jeszcze w zapisie: {{timing}}. Niewyjaśnione: {{unexplained}}",
    estimate: "Koszt obliczony z naszych zapisów, bo dostawca go nie podaje",
    read: "Saldo odczytane {{time}}: {{left}}",
    prices: "Ceny za 1 mln tokenów, wejście/wyjście: {{prices}}",
    lastPaid: "Ostatnia płatność: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} starczy na {{lasts}}",
      summary: "Przy obecnym zużyciu to wystarczy. Nie trzeba nic robić.",
    },
    subject: "{{provider}}: wszystko wróciło do normy",
    named: "Po sprawie: {{subject}}",
    summary: "Kontrole już tego nie znajdują. Nie trzeba nic robić.",
  },
  figures: {
    left: "Zostało",
    lasts: "Starczy na",
    daySpend: "Wydane w 24 godziny",
    stop: "Modele, które przestaną działać",
    paid: "Zapłacili nasi użytkownicy",
    loss: "Strata",
    unexplained: "Niewyjaśnione",
    limit: "Próg ostrzeżenia",
    topAccount: "Największe konto",
    window: "Okres",
    missing: "Brakuje do celu",
    margin: "Marża: {{name}}",
    billed: "Naliczył dostawca",
    booked: "Zapisaliśmy",
    refunded: "Zwrócono klientom",
    sales: "Sprzedaż tego dnia",
    protective: "Zwroty ochronne przed oszustwem",
    disputes: "Spory",
    atRisk: "Zagrożona kwota",
    ended: "Zakończone plany",
    receipts: "Rachunki bez płatności",
    buyers: "Kupujący, którzy próbowali",
    paying: "Kupujący, którzy zapłacili",
    cost: "Zapłacono dostawcom",
    earned: "Przychód",
  },
  tables: {
    below: "Poniżej celu",
    gaps: "Naliczone powyżej naszego cennika",
    perModel: "Według modelu",
    margin: "Marża",
    cost: "Koszt",
    earned: "Przychód",
    why: "Dlaczego",
    host: "Host",
    listed: "Według cennika",
    billed: "Naliczone",
    answers: "Odpowiedzi",
    difference: "Różnica",
  },
  cases: {
    low: {
      subject: "{{provider}} będzie puste za {{lasts}}: zostało {{left}}",
      summary:
        "U {{provider}} zostało {{left}}, a zużycie to {{rate}}. Starczy na {{lasts}}.",
    },
    spent: {
      subject: "{{provider}}: saldo jest puste",
      summary:
        "Saldo u {{provider}} wynosi {{left}}. Wywołania nie przejdą, dopóki nie doładujemy konta.",
    },
    empty: {
      subject: "{{provider}} odrzuca nasze zapytania: skończyły się pieniądze",
      summary:
        "{{provider}} odrzuca zapytania od {{since}}, bo skończyły się tam nasze pieniądze. Zostało: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: salda nie widać od {{stale}}",
      summary: "Od {{stale}} nie możemy odczytać salda u {{provider}}.",
    },
    hosts: {
      subject:
        "{{provider}} nie ma środków u hosta: odpowiedzi kosztują więcej",
      summary:
        "{{provider}} nie ma już środków u {{hosts}} i obsługuje nas przez droższe hosty.",
    },
    covered: {
      subject:
        "{{provider}}: wydatki {{ratio}} razy większe niż zwykle, pokryte",
      summary:
        "{{provider}} kosztował {{spend}} w {{hours}}, zwykle {{normal}}. Nasi użytkownicy zapłacili za to {{billed}}, więc nic nie tracimy.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} w {{hours}}, pokryte",
      summary:
        "{{provider}} kosztował {{spend}} w {{hours}}. W poprzednim tygodniu nikt z niego nie korzystał. Nasi użytkownicy zapłacili za to {{billed}}, więc nic nie tracimy.",
    },
    loss: {
      subject: "{{provider}}: strata {{loss}} w {{hours}}",
      summary:
        "{{provider}} kosztował {{spend}} w {{hours}}, a nasi użytkownicy zapłacili za to tylko {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} wydane bez wyjaśnienia",
      summary:
        "{{provider}} pobrał {{spend}} z naszego salda w {{hours}}. Nasze zapisy nie wyjaśniają {{unexplained}}.",
    },
    margin: {
      subject: "{{name}} zarabia {{margin}} zamiast {{target}}",
      summary:
        "{{day}}: dostawcy lub modele poniżej {{target}}: {{count}}. Do celu brakuje {{missing}}.",
      cause: "Ceny nie pokrywają kosztów.",
      ifNothing:
        "Ta sama strata wraca każdego dnia, gdy ktoś używa tych modeli.",
    },
    listPrice: {
      subject:
        "{{name}} kosztuje więcej niż w naszym cenniku, {{missing}} dziennie",
      summary:
        "{{day}}: hosty, które naliczyły więcej, niż pokazujemy: {{count}}. Użytkownicy płacą pokazaną cenę, więc dopłaciliśmy {{missing}}.",
      cause: "Dostawca zmienił cenę, a nasz cennik ma jeszcze starą.",
      ifNothing: "Dopłacamy do każdej odpowiedzi.",
    },
    dayMargin: {
      subject: "{{day}}: marża {{margin}}",
      summary:
        "{{day}} dostawcy pochłonęli więcej naszych przychodów, niż planowaliśmy. Zostało: {{amount}}.",
      cause:
        "Darmowe użycie, odpowiedzi, za które nikt nie zapłacił, albo za niskie ceny.",
      ifNothing: "Jutro może być tak samo.",
    },
    billingGap: {
      subject: "{{provider}} i nasze zapisy różnią się o {{amount}}",
      summary:
        "{{day}} rachunek {{provider}} i nasze zapisy różnią się dla modeli: {{count}}. Największa różnica: {{name}}.",
      cause: "Część wywołań naliczono, ale ich nie zapisano.",
      ifNothing:
        "Pokazywana marża jest o tyle błędna, a takie wywołania zostają nieopłacone.",
    },
    refunds: {
      subject: "Zwrócono {{rate}} płatności z {{day}}",
      summary:
        "Zwrócono {{refunded}} z {{paid}} płatności z {{day}}, razem {{amount}}. Zwrotów ochronnych nie liczymy.",
      cause: "Jeszcze nie wiadomo. Powody są przy zwrotach.",
      ifNothing:
        "Nic się nie psuje. Jeśli jest wspólna przyczyna, kolejne osoby poproszą o zwrot.",
    },
    disputes: {
      subject: "Spory kartowe {{day}}: {{count}}, razem {{amount}}",
      summary:
        "{{day}} posiadacze kart zakwestionowali płatności: {{count}}, razem {{amount}}.",
      cause: "Skradzione karty albo klienci, którzy nie rozpoznali obciążenia.",
      ifNothing:
        "Bez odpowiedzi bank zwykle staje po stronie posiadacza karty. Zbyt wiele sporów może odebrać nam płatności kartą.",
    },
    cancellations: {
      subject: "Zakończone płatne plany {{day}}: {{count}}, zwykle {{normal}}",
      summary:
        "{{day}} skończyły się płatne plany klientów: {{count}}. Zwykle jest to {{normal}} dziennie.",
      cause: "Wypowiedziane plany w ostatnim dniu i nieudane odnowienia.",
      ifNothing: "Klienci odeszli, a my nie wiemy dlaczego.",
    },
    supplier: {
      subject: "{{supplier}}: rachunki bez płatności: {{count}}",
      summary:
        "Rachunki {{supplier}} bez płatności w banku: {{count}}, najstarszy z {{since}}.",
      cause:
        "Wyciąg nie jest jeszcze wczytany albo płatność wyszła z innego konta.",
      ifNothing:
        "Księgi pozostają otwarte dla tych rachunków, a kosztów brakuje w uzgodnieniu z bankiem.",
    },
    checkout: {
      subject: "Od {{lasts}} nikt nie zapłacił przez {{provider}}",
      summary:
        "Kupujący, którzy próbowali zapłacić przez {{provider}}: {{buyers}}. Nikt nie skończył, a zwykle płaci {{normal}}.",
      cause: "Płatność nie dochodzi do końca.",
      ifNothing: "Dopóki płatność nie działa, tracimy każdą sprzedaż.",
    },
    lowUnknown: {
      subject: "{{provider}}: kończą się środki, zostało {{left}}",
      summary:
        "U {{provider}} zostało {{left}}. Próg ostrzeżenia to {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Koszt powyżej wyświetlonej ceny",
    paidPrice: "Cena płatnego użycia nie zapewnia docelowej marży",
    ledgerMargin: "Zaksięgowane użycie poniżej docelowej marży",
    absorbed: "Nieudane lub nienaliczone żądania",
    unsettled: "Brak rozliczeń dostawcy w rejestrze",
    unexplained: "Niewyjaśnione obciążenia portfela",
  },
  perHour: "{{amount}} na godzinę",
  perDay: "{{amount}} dziennie",
};
