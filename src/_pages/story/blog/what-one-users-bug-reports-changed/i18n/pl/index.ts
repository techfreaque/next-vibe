import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Co zmieniły u nas zgłoszenia jednego użytkownika",
    description:
      "Jeden użytkownik, ponad 50 zgłoszeń w dziesięć dni. Co naprawiliśmy, co wymagało kilku podejść, co wciąż czeka i ile kredytów daje dobre zgłoszenie.",
    category: "Za kulisami",
    imageAlt: "Jak zgłoszenia jednego użytkownika zmieniły {{appName}}",
    keywords:
      "zgłoszenia błędów, opinie użytkowników, błędy w czacie AI, wsparcie, agent AI, {{appName}}",
  },
  hero: {
    backToBlog: "Wróć do bloga",
    category: "Za kulisami",
    readTime: "5 min czytania",
    title: "Ponad 50 zgłoszeń od jednej osoby. Wyszło nam to na dobre.",
    subtitle:
      "Czasem wystarczyło jedno podejście. Przy jednym problemie mamy ich już pięć. Kilka błędów wciąż czeka. Oto cała historia.",
  },
  intro: {
    lead: "Prowadzę unbottled.ai. Między 17 a 26 grudnia jeden użytkownik wysłał nam ponad 50 zgłoszeń: błędy, pytania, pomysły. Nazywa się Travis G. Dale i zgodził się, żebyśmy podali jego nazwisko.",
    p2: "Ponad 40 zmian w kodzie, które już działają, wzięło się z tych zgłoszeń. Przyjmowała je Thea, nasza AI od operacji, a przyczyn szukali agenci programiści. Opisuję te, o których warto opowiedzieć. Także te, przy których daliśmy plamę.",
  },
  quote: {
    title: "Co mówi on sam",
    translation:
      "Po polsku: „Regularnie używam unbottled.ai, żeby mocno przetestować procesy, przypadki brzegowe i wieloetapową pracę narzędzi, kiedy potrzebuję konkretnych, pewnych wyników bez zbędnych przeszkód. [...] kilka powtarzalnych błędów, które opisałem w zgłoszeniach, naprawiono w ciągu paru dni. Miło widzieć zespół AI, który naprawdę wypuszcza poprawki i słucha najaktywniejszych użytkowników”.",
    disclosure:
      "Travis napisał to sam, a [...] oznacza skrót. Za wypowiedź nic mu nie zapłaciliśmy. Za zgłoszenia błędów dostał kredyty, a jak to działa, wyjaśniam niżej.",
  },
  queue: {
    title: "Wiadomość, która nie doczekała się odpowiedzi",
    p1: "Wysłał wiadomość, gdy AI jeszcze odpowiadała. Aplikacja wstawiła ją do kolejki, wyjęła i zgubiła. Czat dalej pokazywał, że pracuje. A nie działo się nic.",
    p2: "Sami to sobie zrobiliśmy. 14 grudnia dodaliśmy zabezpieczenie, żeby wiadomość nie zapisała się dwa razy. Wiadomości z kolejki brało za duplikaty i odpowiedź przepadała.",
    p3: "Oberwało się też innym. Wcześniej bez odpowiedzi zostawało od 4 do 13 wiadomości dziennie, potem od 23 do 53. Zgłoszenie przyszło 19 grudnia rano. Jakieś 70 minut później poprawka już działała.",
    p4: "Na tym kolejka się nie skończyła. 20 grudnia naprawiliśmy wiadomości, które mimo zmiany modelu szły jeszcze do starego. 25 grudnia te, które zostawały wyszarzone. To ostatnie zgłosił ktoś inny.",
  },
  selection: {
    title: "Czat, który zapominał, jaki model wybrałeś",
    p1: "Wybierasz model w nowym czacie, wracasz do starszego, a tam też się zmienił. Następna wiadomość szła do niewłaściwego modelu i po jego cenie.",
    p2: "Pierwsza poprawka, z 19 grudnia, pamiętała wybór, dopóki karta była otwarta, a potem zgadywała na podstawie ostatniej odpowiedzi. Dzień później wyrzuciliśmy ją i zrobiliśmy to porządnie. Wybór zapisuje się teraz w samym czacie.",
  },
  rules: {
    title: "Stałe zasady: na razie pięć podejść",
    intro:
      "Stałą zasadę podajesz raz i ma obowiązywać do końca czatu. Na przykład to, jak czat ma się nazywać. Do niczego nie wracaliśmy tyle razy.",
    titles: {
      date: "18 gru",
      title: "Twój tytuł zostaje",
      body: "Aplikacja kazała modelowi zmieniać nazwę czatu, gdy tylko temat się przesunął. Nadpisywała też tytuły, o które sam prosiłeś. Teraz ich nie rusza.",
    },
    wording: {
      date: "21 gru",
      title: "Zasady nazywania się liczą",
      body: "Zasada w stylu „zmieniaj nazwę czatu przy każdym wydaniu” nadal się gubiła. Teraz mówimy modelowi wprost, że taka zasada obowiązuje.",
    },
    pinned: {
      date: "22 gru",
      title: "Przypięte zasady idą na początek",
      body: "Przypięte zasady otwierają teraz także każde zapytanie do modelu, więc skracanie długiego czatu już ich nie wypchnie.",
    },
    summary: {
      date: "23 gru",
      title: "Streszczenie pamięta o zasadach",
      body: "Długie czaty są streszczane, żeby zmieściły się w modelu. Teraz zasady muszą trafić do streszczenia. Na to zwrócił uwagę inny użytkownik.",
    },
    pin: {
      date: "26 gru",
      title: "Pinezka, która odpadała",
      body: "Gdy AI przepisywała przypięty plik, przypięcie znikało i zasada przestawała docierać do modelu. Teraz zostaje na miejscu.",
    },
    callout:
      "Czy to już załatwione? Nie będę tak twierdzić. Możemy dopilnować, żeby zasada dotarła do modelu. Nie zagwarantujemy, że się do niej zastosuje. Zgłoszenie pozostaje otwarte.",
  },
  runaway: {
    title: "Kiedy model sypie się w połowie odpowiedzi",
    p1: "23 grudnia Travis zgłosił odpowiedź, która rozpadła się na luźne, podobne do siebie słowa. Ani jednego zdania. Dodaliśmy kontrolę, która ucinała taką odpowiedź i zostawiała dobry fragment sprzed rozpadu.",
    p2: "Następnego ranka model powtórzył jeden znak około 12 000 razy. Nowa kontrola patrzyła tylko na słowa, więc by tego nie wyłapała. Dodaliśmy drugą.",
    p3: "26 grudnia usunęliśmy obie. Żadna kontrola nie odróżni na pewno zepsutej odpowiedzi od po prostu nietypowej, a ucięcie niczego nie leczy. Teraz pracujemy nad przyczynami. Wciąż nie znamy wszystkich powodów, dla których model tak się rozsypuje.",
  },
  small: {
    title: "Drobiazgi też się liczą",
    intro: "Nikomu nie uniemożliwiły pracy. Wkurzały za to skutecznie.",
    balance: "Na telefonie długi stan kredytów wystawał poza kartę.",
    toolCard: "Na wąskich ekranach etykiety stanu narzędzia zasłaniały tekst.",
    picker:
      "Lista narzędzi wracała na samą górę po każdym włączeniu lub wyłączeniu narzędzia.",
    code: "Jedne bloki kodu miały kolory i numery wierszy, inne nie.",
  },
  open: {
    title: "Co wciąż czeka",
    intro:
      "Stan na 26 grudnia. Gdyby ta lista była pusta, sam bym w nią nie uwierzył.",
    overloaded:
      "Czasem przy krótkim pytaniu czat pisze, że model jest przeciążony. 21 grudnia jeden z dostawców raz po raz zrywał zapytania po około minucie, nawet te najkrótsze. Jeśli model działa też u innego dostawcy, odpowiedź powstaje teraz tam. Jeśli nie, błąd nadal może się pojawić.",
    repeats:
      "Niektóre odpowiedzi przychodzą dwa razy. Nie udało nam się tego odtworzyć.",
    continue:
      "Gdy dostawca wypadnie w połowie pracy, „Kontynuuj” nie zawsze gładko podejmuje wątek. Część już naprawiliśmy, część jeszcze nie.",
  },
  report: {
    title: "Co pomaga w dobrym zgłoszeniu",
    intro:
      "Nie musisz znać naszego kodu. Z tymi czterema rzeczami szybciej dojdziemy do przyczyny:",
    steps: "Co zrobiłeś tuż przed błędem.",
    expected: "Czego się spodziewałeś i co dostałeś.",
    setup: "Jakiego skilla i jakiego modelu używałeś.",
    time: "Mniej więcej o której to było, żebyśmy znaleźli błąd w logach.",
    privacy:
      "Szukając błędów, nie czytamy twoich czatów. Jeśli liczy się sam czat, dołącz go do zgłoszenia. To twoja decyzja.",
  },
  rewards: {
    title: "Co daje zgłoszenie",
    intro:
      "Gdy potwierdzimy błąd i poprawka zacznie działać, na twoje konto trafiają kredyty. Ile, zależy od wagi sprawy:",
    critical: "kredytów za błąd krytyczny",
    bug: "kredytów za błąd",
    feature: "kredytów za pomysł, który wdrożymy",
    small: "kredytów za drobną poprawkę",
    p1: "Jedno zgłoszenie, jedna nagroda. Dlatego każdy błąd zgłaszaj osobno.",
  },
  cta: {
    title: "Coś nie działa? Napisz.",
    subtitle:
      "Czytamy każde zgłoszenie i dajemy znać, gdy poprawka już działa.",
    report: "Zgłoś błąd",
    chat: "Otwórz czat",
  },
};
