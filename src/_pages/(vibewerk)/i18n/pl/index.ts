import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "{{name}}: jeden program dla całej firmy. Czego brakuje, dorobi AI.",
    description:
      "Faktury, zakupy, magazyn, projekty i pracownicy w jednym miejscu. Liczba aplikacji: {{count}}. Brakuje którejś? Wystarczy opisać ją jednym zdaniem, a AI ją zbuduje. Jedna cena za cały zespół.",
    category: "Program dla firm i urzędów",
  },
  nav: {
    label: "Menu główne",
    apps: "Aplikacje",
    industries: "Branże",
    prices: "Cennik",
    contact: "Zapytaj o ofertę",
    /** The same on a phone, where the whole menu shares one line: 9 letters at most. */
    contactShort: "Zapytaj",
    home: "Strona główna",
    toContent: "Przejdź do treści",
    account: "Konto",
  },
  hero: {
    title: "Wyjść z pracy\nz czystym biurkiem.",
    text: "Vibewerk to jeden program dla całej firmy: faktury, godziny, magazyn, ludzie. Śmiało, proszę wziąć kartkę z biurka.",
    action: "Zapytaj o ofertę",
    price: "Jedna cena za cały zespół, nie od osoby",
  },
  /** An evening at the sample company. Each note opens the real app. */
  desk: {
    left: "Kartki na biurku: {{count}}.",
    lastOne: "Została jedna kartka.",
    clear: "Biurko puste.",
    evening: "Można iść do domu.",
    again: "Rozłóż kartki od nowa",
    back: "Odłóż kartkę",
    /** The button that ends a finished job, and the note with it. */
    away: "Zdejmij kartkę",
    yours: "A co leży u Państwa?",
    write: "Proszę napisać tutaj.",
    send: "Zapytaj o wycenę tego",
    /** What lies on the desk of each company, the easiest first. */
    companies: {
      /** The evening on the start page. It is the trade company too. */
      start: {
        sample: "Wieczór w firmie Elektro Wrzosek, 12 osób. Dane przykładowe.",
        notes: {
          reminder: {
            text: "Gabinet dr Sikorki dalej nie zapłacił.",
            done: "Przypomnienie wysłane.",
          },
          payment: {
            text: "Modrzewianka zapłaciła. Tylko za którą fakturę?",
            done: "Wpłata przypisana do faktury.",
          },
          cable: {
            text: "Kabel się kończy.",
            done: "Zamówienie przygotowane. Rano tylko wysłać.",
          },
          leave: {
            text: "Lena prosi o urlop.",
            done: "Lena ma już odpowiedź.",
          },
        },
      },
      trade: {
        sample: "Wieczór w firmie Elektro Wrzosek, 12 osób. Dane przykładowe.",
        notes: {
          signOff: {
            text: "Hotel Złota Szyszka odebrał światło na korytarzu.",
            done: "Odbiór odhaczony.",
          },
          extra: {
            text: "Pani Jabłońska chce jeszcze jedną ładowarkę do auta.",
            done: "Oferta na dodatkową pracę wysłana.",
          },
          hours: {
            text: "15 godzin nie ma na żadnej fakturze.",
            done: "Projekt faktury czeka.",
          },
          quoteToInvoice: {
            text: "Ładowarki u Borkowicza działają. Faktury brak.",
            done: "Faktura wysłana.",
          },
        },
      },
      townHall: {
        sample:
          "Wieczór w urzędzie gminy Jesionowy Jar, 12 osób. Dane przykładowe.",
        notes: {
          quoteToInvoice: {
            text: "Orkiestra miała zabawę. Faktury jeszcze nie ma.",
            done: "Faktura wysłana.",
          },
          payment: {
            text: "Modrzewianka przelała pieniądze. Tylko za co?",
            done: "Wpłata przypisana do faktury.",
          },
          cable: {
            text: "Sól drogowa się kończy.",
            done: "Zamówienie przygotowane. Rano tylko wysłać.",
          },
          key: {
            text: "Orkiestra wciąż ma klucz od sali.",
            done: "Klucz znów wisi na haczyku.",
          },
        },
      },
      office: {
        sample:
          "Wieczór w Pracowni Projektowej Sokolnik, 12 osób. Dane przykładowe.",
        notes: {
          reminder: {
            text: "Gabinet dr Sikorki dalej nie zapłacił.",
            done: "Przypomnienie wysłane.",
          },
          quoteToInvoice: {
            text: "Pomiary gotowe. Faktury jeszcze nie ma.",
            done: "Faktura wysłana.",
          },
          cable: {
            text: "Papier do ksero się kończy.",
            done: "Zamówienie przygotowane. Rano tylko wysłać.",
          },
          cancel: {
            text: "Wypowiedzieć telefon teraz albo płacić kolejny rok.",
            done: "Wypowiedzenie odnotowane. Pismo trzeba jeszcze wysłać.",
          },
        },
      },
      security: {
        sample:
          "Wieczór w firmie Wilczek Bezpieczeństwo IT, 12 osób. Dane przykładowe.",
        notes: {
          quoteToInvoice: {
            text: "Test u Borkowicza skończony. Faktury brak.",
            done: "Faktura wysłana.",
          },
          payment: {
            text: "Modrzewianka zapłaciła. Tylko za którą fakturę?",
            done: "Wpłata przypisana do faktury.",
          },
          cable: {
            text: "Kabel sieciowy się kończy.",
            done: "Zamówienie przygotowane. Rano tylko wysłać.",
          },
          finding: {
            text: "Stare konta administratorów nadal nie są zablokowane.",
            done: "Przypomnienie do Emila Kalinowskiego wysłane.",
          },
        },
      },
    },
  },
  wall: {
    title: "Gotowe aplikacje: {{count}}.\nNastępna jest Państwa.",
    text: "Wszystkie są w cenie. Niepotrzebne można po prostu wyłączyć.",
    yours: { name: "Państwa aplikacja", question: "Czego jeszcze brakuje?" },
  },
  day: {
    letter: "Tak brzmi przypomnienie:",
    approve: "Dobrze, wyślij",
    decline: "Nie wysyłaj",
  },
  jobs: {
    names: {
      money: "Pieniądze",
      customers: "Klienci",
      stock: "Magazyn i zakupy",
      people: "Ludzie",
      projects: "Projekty i biuro",
    },
    all: "Wszystkie aplikacje ({{count}})",
  },
  sample: {
    note: "Dane przykładowe",
    scheduleQuestion: "Co robisz codziennie bez proszenia?",
    scheduleAnswer:
      "Codziennie o 7 przeglądam otwarte zadania. Dzisiejszy przegląd się udał.",
    schedule: "Otwarte zadania z rana",
    contractQuestion: "Do kiedy możemy wypowiedzieć telefon?",
    contractAnswer: "Do {{date}}. Potem umowa się przedłuża.",
    invoiceQuestion: "Które faktury są jeszcze niezapłacone?",
    invoiceAnswer:
      "Po terminie jest jedna: {{invoice}}, {{customer}}, {{amount}}. Pozostałe mają jeszcze czas.",
  },
  yours: {
    get: "AI buduje",
  },
  talk: {
    message:
      "{{customer}} nadal nie płaci. Wyślij uprzejme przypomnienie o płatności.",
    confirmed:
      "Przypomnienie wysłane do: {{customer}}, z fakturą w załączniku.",
    again: "Jeszcze raz",
    reminder:
      "Dzień dobry,\n\ntermin płatności faktury {{invoice}} na kwotę {{amount}} minął {{due}}. Pewnie po prostu umknęła w natłoku spraw. Prosimy o przelew do {{until}}.\n\nPozdrawiamy\n{{company}}",
    denied: "Dobrze, nic nie wysyłam.",
    finding: {
      message: "Przypomnij o kontach administratorów. Adresat: {{name}}.",
      letter:
        "Dzień dobry,\n\nz raportu z audytu została jeszcze jedna sprawa: {{task}}. Termin to {{due}}. Czy uda się do tego czasu?",
      confirmed: "Przypomnienie wysłane do: {{name}}.",
    },
  },
  tools: {
    tag: "Przykład",
    save: "Zapisz",
    note: "Proszę spróbować. Po odświeżeniu strony wpis znika.",
    added: "Zapisane. Wpis jest już na liście.",
    pickDay: "Wybierz dzień",
    saved: "Zapisane.",
    failed: "Nie udało się.",
    keys: {
      list: "Wydane klucze",
      until: "zwrot do {{date}}",
      paid: "kaucja {{amount}}",
      entries: {
        first: { key: "Urząd, boczne wejście" },
        second: { key: "Świetlica", holder: "Orkiestra" },
      },
      title: "Wydaj klucz",
      key: "Klucz",
      holder: "Kto bierze",
      back: "Zwrot do",
      deposit: "Kaucja",
      sample: { key: "Sala gimnastyczna", holder: "Klub sportowy" },
    },
    siteReport: {
      list: "Raporty z tego tygodnia",
      worked: "godziny: {{hours}}",
      missing: "brakuje: {{what}}",
      entries: {
        first: {
          site: "Pensjonat Modrzewianka",
          material: "6 gniazdek",
          open: "dwóch ramek",
        },
        second: {
          site: "Auto Borkowicz",
          material: "8 lamp LED",
          open: "odbioru",
        },
      },
      title: "Raport dzienny",
      site: "Budowa",
      hours: "Godziny",
      material: "Zużyty materiał",
      open: "Czego brakuje",
      sample: {
        site: "Rodzina Jabłońskich",
        material: "12 m kabla",
        open: "zaślepki",
      },
    },
    calls: {
      list: "Do oddzwonienia",
      returns: "oddzwania: {{name}}",
      until: "do {{date}}",
      entries: {
        first: { about: "Pytanie o fakturę" },
        second: { about: "Chce przełożyć spotkanie" },
      },
      title: "Zapisz telefon",
      caller: "Kto dzwonił",
      about: "W jakiej sprawie",
      who: "Kto oddzwoni",
      due: "Oddzwonić do",
      sample: { about: "Chce ofertę" },
    },
    snags: {
      list: "Usterki przed odbiorem",
      until: "do {{date}}",
      entries: {
        first: { room: "Kuchnia", what: "Ramka od włącznika" },
        second: { room: "Piwnica", what: "Opisy w rozdzielnicy" },
      },
      title: "Zgłoś usterkę",
      room: "Pomieszczenie",
      what: "Czego brakuje",
      who: "Kto poprawi",
      due: "Gotowe do",
      sample: { room: "Korytarz na piętrze", what: "Czujnik dymu" },
    },
    weakness: {
      list: "Otwarte luki",
      until: "usunąć do {{date}}",
      entries: {
        first: {
          system: "Usługa katalogowa",
          what: "Stare konta administratorów",
        },
        second: { system: "Serwer WWW", what: "Certyfikat zaraz wygaśnie" },
      },
      title: "Dodaj lukę",
      system: "System",
      severity: "Waga",
      what: "Opis",
      due: "Usunąć do",
      levels: { high: "Wysoka", medium: "Średnia", low: "Niska" },
      sample: { system: "Serwer pocztowy", what: "Otwarty port" },
    },
  },
  /** For the one who runs the servers. */
  technology: {
    metaTitle: "Technika, na której działa {{name}}",
    title: "Dla Państwa informatyka.",
    text: "Co gdzie działa, co wychodzi poza firmę i jak można od nas odejść.",
    source: "Kod źródłowy na GitHub",
    drawing: {
      server: "Państwa serwer",
      stays: {
        database: "Baza danych: wszystkie wpisy i klienci",
        files: "Wszystkie pliki i dokumenty",
        access: "Konta, uprawnienia i zatwierdzenia",
      },
      asks: "Tylko gdy korzystają Państwo z AI",
      provider: "Dostawca AI",
      gets: "Żeby odpowiedzieć, dostaje:",
      leaves: {
        question: "Państwa pytanie",
        read: "To, co AI odczyta w aplikacjach",
      },
    },
    items: {
      server: {
        title: "Serwer",
        text: "Każda firma dostaje własny serwer z własną bazą danych. Program działa tam w Dockerze z PostgreSQL. Serwer zapewniamy w Niemczech albo korzystamy z Państwa serwera.",
      },
      models: {
        title: "Co trafia do AI",
        text: "Modele działają u swoich dostawców. Dostawca widzi pytanie i to, co AI odczyta, żeby odpowiedzieć. Które modele są dozwolone, decydują Państwo.",
      },
      rights: {
        title: "Uprawnienia",
        text: "Państwo ustalają, kto co może. AI nigdy nie może więcej niż osoba, która ją pyta.",
      },
      ask: {
        title: "Zatwierdzenia",
        text: "Przy każdej czynności osobno można ustawić, czy AI ma najpierw zapytać.",
      },
      budgets: {
        title: "Limity wydatków",
        text: "Limit na dzień, tydzień albo miesiąc: jeden dla wszystkich lub osobny dla każdej osoby.",
      },
      export: {
        title: "Inne programy",
        text: "Wszystko, co da się zrobić w programie, inny program może zrobić przez API. Sklep internetowy może na przykład składać zamówienia. Takie połączenie budujemy w godzinach wdrożeniowych.",
      },
      exit: {
        title: "Odejście",
        text: "Dostają Państwo bazę danych i wszystkie pliki. Kod źródłowy jest otwarty (rdzeń na GPL-3.0, reszta na MIT) i nazywa się next-vibe. Mając jedno i drugie, można prowadzić system bez nas.",
      },
      contract: {
        title: "Powierzenie danych",
        text: "Zanim dostaniemy jakiekolwiek dane, podpisujemy z Państwem umowę powierzenia przetwarzania.",
      },
    },
  },
  duties: {
    title: "{{country}}: co działa, a czego jeszcze nie ma.",
    general: "Podatki, e-faktury\ni przenosiny.",
    states: { full: "Działa", partly: "Częściowo" },
    /** Under the title: which country the answers are for. */
    country: {
      own: "Stan na dziś. Kraj: {{country}}.",
      general:
        "Przepisów podatkowych dla Państwa kraju jeszcze nie wbudowaliśmy. Tyle działa już dziś.",
      other:
        "{{country}}: przepisów podatkowych dla tego kraju jeszcze nie mamy. Poniżej stan dla: {{shown}}.",
      open: "Proszę wybrać kraj na górze strony, żeby zobaczyć, co tam działa.",
      list: "Na razie wbudowane dla: {{countries}}.",
    },
    items: {
      eInvoice: {
        DE: {
          title: "E-faktury",
          text: "Program wystawia i wczytuje ZUGFeRD i XRechnung. Brakuje tylko wysyłki przez Peppol.",
        },
        AT: {
          title: "E-faktury",
          text: "Program tworzy i wczytuje pliki ZUGFeRD i Peppol. Na razie przekazują je Państwo dalej sami.",
        },
        SK: {
          title: "eFaktúra",
          text: "Na Słowacji będzie obowiązkowa od {{from}}. {{name}} tworzy i odczytuje plik. Doręczyć go musi certyfikowany dostawca.",
        },
        XX: {
          title: "E-faktury",
          text: "Program tworzy i wczytuje pliki Factur-X i Peppol. Jeśli Państwa kraj ma własną platformę, fakturę zgłaszają Państwo tam sami.",
        },
        PL: {
          title: "E-faktury",
          text: "Program tworzy i wczytuje pliki Factur-X i Peppol. {{name}} nie wysyła jeszcze faktur do KSeF.",
        },
        IT: {
          title: "E-faktury",
          text: "Program tworzy i wczytuje pliki Factur-X i Peppol. {{name}} nie wysyła jeszcze faktur do SdI.",
        },
        GLOBAL: {
          title: "E-faktury",
          text: "Program tworzy i wczytuje pliki Factur-X i Peppol. Na razie przekazują je Państwo dalej sami.",
        },
      },
      books: {
        DE_HGB: {
          title: "DATEV",
          text: "Księgowość dostaje zapisy i dokumenty w formacie DATEV, dla SKR03 albo SKR04. Zapisy z zamknięcia roku wracają do programu plikiem.",
        },
        AT_UGB: {
          title: "Księgowość",
          text: "Plan kont, bilans oraz rachunek zysków i strat są zgodne z austriackim UGB. Doradca podatkowy dostaje zapisy w pliku CSV, nie w formacie BMD.",
        },
        SK_MUJ: {
          title: "Księgowość",
          text: "Słowacki plan kont i zamknięcie roku dla małych firm są wbudowane. Pierwsze zamknięcie warto przejść z księgowym.",
        },
        IFRS: {
          title: "Księgowość",
          text: "Zaczynają Państwo od ogólnego planu kont i dopasowują go do siebie. Urzędowego planu kont dla Państwa kraju jeszcze nie ma.",
        },
        GLOBAL: {
          title: "Księgowość",
          text: "Zaczynają Państwo od ogólnego planu kont i dopasowują go do siebie. Krajowe plany kont są wbudowane dla: {{countries}}.",
        },
      },
      vat: {
        DE_USTVA: {
          title: "ELSTER",
          text: "{{name}} liczy niemiecką deklarację VAT i daje plik do Mein ELSTER. Wysyłają go tam Państwo sami.",
        },
        AT_UVA: {
          title: "Deklaracja VAT (UVA)",
          text: "{{name}} wylicza każde pole formularza U30. Liczby wpisują Państwo do FinanzOnline sami.",
        },
        SK_DPH: {
          title: "Deklaracja VAT (DPH)",
          text: "{{name}} liczy deklarację VAT wiersz po wierszu. Informacja kontrolna powstaje jako plik. Jedno i drugie składają Państwo sami.",
        },
        GENERIC: {
          title: "Deklaracja VAT",
          text: "Wpisują Państwo swoje stawki, {{name}} sumuje podatek. Liczby do deklaracji przenoszą Państwo sami.",
        },
      },
      audit: {
        GDPDU: {
          title: "GoBD",
          text: "Wystawionej faktury nikt już nie zmieni. Na kontrolę podatkową eksportują Państwo cały rok. Certyfikatu z audytu nie mamy.",
        },
        NONE: {
          title: "Kontrola skarbowa",
          text: "Wystawionej faktury nikt już nie zmieni. Do kontroli przekazują Państwo zapisy w pliku CSV, nie w formacie Państwa urzędu skarbowego.",
        },
      },
      people: {
        RATES: {
          title: "Płace i delegacje",
          text: "Płace liczy biuro płacowe, Państwo je wczytują. {{name}} zna diety i stawki za kilometr obowiązujące w Państwa kraju.",
        },
        NO_RATES: {
          title: "Płace i delegacje",
          text: "Płace liczy biuro płacowe, Państwo je wczytują. Przy wyjazdach wpisuje się faktycznie poniesione koszty.",
        },
      },
      move: {
        DE: {
          title: "Przeniesienie danych",
          text: "Klientów, dostawców i towary przenosi się z lexoffice, sevdesk albo Excela. Przed zapisaniem widać każdy wiersz.",
        },
        AT: {
          title: "Przeniesienie danych",
          text: "Klientów, dostawców i towary przenosi się z sevdesk albo Excela. Przed zapisaniem widać każdy wiersz.",
        },
        SK: {
          title: "Przeniesienie danych",
          text: "Klientów i towary przenosi się z Excela, faktury od dostawców z programu POHODA. Przed zapisaniem widać każdy wiersz.",
        },
        XX: {
          title: "Przeniesienie danych",
          text: "Klientów, dostawców i towary przenosi się z listy w Excelu albo CSV. Przed zapisaniem widać każdy wiersz.",
        },
      },
    },
    /** Goes on behind the text about wages and travel. */
    holidays: {
      KNOWN: "Dni wolne od pracy są już w programie.",
      NONE: "Dni wolne od pracy wpisują Państwo sami.",
    },
  },
  wish: {
    /** What people ask for. Each part in brackets becomes a field, in this order. */
    examples: {
      siteReport: {
        sentence:
          "Chcę, żeby ekipa co wieczór wpisywała, [gdzie była], [jak długo] i [co zamontowała].",
        question: "Czy mają też zapisywać, co zostało do zrobienia?",
      },
      snags: {
        sentence:
          "Przed odbiorem chcę mieć wszystkie usterki na jednej liście: [w którym pomieszczeniu], [czego brakuje] i [kto poprawi].",
        question: "Czy każda ma mieć termin?",
      },
      keys: {
        sentence:
          "Chcę wiedzieć, [który klucz] jest wydany, [kto go ma] i [kiedy wróci].",
        question: "Mam też pilnować kaucji?",
      },
      calls: {
        sentence:
          "Przy każdym telefonie chcę wiedzieć, [kto dzwonił], [w jakiej sprawie] i [kto oddzwoni].",
        question: "Dodać datę, do której oddzwonić?",
      },
      weakness: {
        sentence:
          "Przy każdej luce chcę wiedzieć, [którego systemu dotyczy], [jak jest groźna] i [co dokładnie nie gra].",
        question: "Dać każdej z nich termin?",
      },
    },
    title: "Jedno zdanie.\nNowa aplikacja.",
    text: "Proszę napisać, czego brakuje. AI to zbuduje, a Państwo wypróbują.",
    asks: "AI dopytuje",
    yes: "Tak",
    no: "Nie",
    added: "Dodane.",
    left: "Dobrze, bez tego.",
    sample: "Gotowy przykład",
    own: "Napisz własne zdanie",
    how: "Wdrożenie obejmuje godziny na takie rzeczy: {{hours}}. Później godzina kosztuje {{price}} i płacą Państwo tylko wtedy, gdy ją zamówią.",
  },
  job: {
    title: "Wpisane raz. Wystarczy.",
    text: "Auto Borkowicz przyjmuje ofertę. Z oferty robi się zlecenie, ze zlecenia faktura. Gdy przyjdą pieniądze, wgrywają Państwo plik z banku, a program wie, za co to wpłata.",
    label: "Jedno zlecenie, od oferty do pieniędzy",
    steps: {
      quote: "Oferta",
      order: "Zlecenie",
      invoice: "Faktura",
      bank: "Pieniądze",
    },
    /** Where the sale stands, above each of the four screens. */
    state: {
      accepted: "Przyjęta",
      toInvoice: "Wykonane, bez faktury",
      invoiced: "Wykonane i zafakturowane",
      noInvoice: "Nikt jej jeszcze nie wystawił",
      sent: "{{number}} wysłana",
      noMoney: "Najpierw faktura",
      arrived: "Pieniądze są. Przypisać?",
      matched: "Zapłacone i przypisane",
    },
    open: "Wystaw fakturę samodzielnie",
    openBank: "Przypisz wpłatę samodzielnie",
    see: "Zobacz fakturę",
    sent: "Faktura wysłana.",
    next: "Zobacz na stronie",
  },
  cost: {
    amount: "miesięcznie.\nZa wszystkich razem.",
    text: "Do tego jednorazowo {{setup}} za wdrożenie. Za AI płaci się według zużycia: zespół ({{people}} os.) wyda na przykład od {{low}} do {{high}} miesięcznie, nigdy więcej niż ustalony limit. Ceny netto. Rezygnacja w każdej chwili, ze skutkiem na koniec miesiąca.",
    ai: "Do tego AI według zużycia, nigdy ponad ustalony limit. Zespół ({{people}} os.) wyda na przykład od {{low}} do {{high}} miesięcznie.",
    term: "Rezygnacja w każdej chwili, na koniec miesiąca",
    exit: {
      server: {
        title: "Własny serwer",
        text: "Państwa firma dostaje własny serwer i własną bazę danych. Dane należą do Państwa.",
      },
      word: {
        title: "Ostatnie słowo należy do Państwa",
        text: "Państwo decydują, o co AI ma najpierw zapytać. I nikomu nie pokaże tego, czego nie wolno mu widzieć.",
      },
      source: {
        title: "Kod źródłowy jest otwarty",
        text: "Gdyby nas kiedyś zabrakło, program działa dalej. Może go przejąć każda firma informatyczna.",
      },
    },
    includes: {
      install: {
        title: "Własny system",
        text: "Skonfigurowany i gotowy do pracy, na naszym serwerze albo na Państwa.",
      },
      access: {
        title: "Konta dla całego zespołu",
        text: "Każdy ma własne logowanie i widzi tylko to, co powinien.",
      },
      hours: {
        title: "Nasza praca w cenie, godziny: {{hours}}",
        text: "Na przykład na przeniesienie danych albo pierwszą własną aplikację. Później godzina kosztuje {{price}} netto i tylko wtedy, gdy ją Państwo zamówią.",
      },
    },
    all: "Pełny cennik",
  },
  prices: {
    metaTitle: "Cennik {{name}}",
    text: "Trzy osoby czy trzydzieści, jedna aplikacja czy wszystkie ({{count}}): cena ta sama.",
    start: "{{price}} na start.\nTyle dostają Państwo w zamian:",
    terms:
      "Netto, na naszym serwerze. Rezygnacja w każdej chwili, na koniec miesiąca.",
    perMonthNet: "miesięcznie netto",
    cloud: {
      name: "Na naszym serwerze",
      text: "Serwer tylko dla Państwa firmy. Wdrażamy go z Państwem osobiście. Hosting, aktualizacje i konserwacja są w cenie.",
    },
    server: {
      name: "Na Państwa serwerze",
      text: "Wszystko działa u Państwa w firmie. My konfigurujemy i dbamy o system. Do dostawcy modelu trafia tylko to, czego AI potrzebuje do odpowiedzi.",
      cta: "Zapytaj o ofertę",
      enquiry: "Chcemy korzystać z {{name}} na własnym serwerze.",
    },
    self: {
      text: "Mają Państwo własnych informatyków? Oprogramowanie, na którym stoi {{name}}, jest otwarte, więc można je za darmo postawić i prowadzić samodzielnie.",
      cta: "Więcej o technice",
    },
    setup: "Wdrożenie, jednorazowo",
    safety: {
      title: "A co, jeśli…",
      items: {
        backup: {
          title: "serwer padnie?",
          text: "Jeśli to nasz serwer, uruchamiamy go ponownie bez dodatkowych opłat. Dane wracają z kopii zapasowej. W ofercie jest napisane, jak często ją robimy i gdzie ją trzymamy. Zanim Państwo zaczną, na próbę odtwarzamy dane z kopii.",
        },
        help: {
          title: "coś nie działa?",
          text: "Wystarczy e-mail do nas i zajmujemy się sprawą. Infolinii telefonicznej nie mamy.",
        },
        leave: {
          title: "zechcą Państwo zrezygnować?",
          text: "Wystarczy e-mail, a umowa kończy się z końcem miesiąca. Na życzenie oddajemy wszystko: bazę danych i każdy plik. Kopię trzymamy jeszcze 90 dni, potem ją usuwamy.",
        },
        gone: {
          title: "{{name}} przestanie istnieć?",
          text: "Kod źródłowy jest otwarty, a dane należą do Państwa. Każda firma informatyczna może dalej prowadzić program.",
        },
      },
    },
    detailsTitle: "Jeszcze jakieś pytania o cenę?",
    details: {
      usage: {
        title: "Ile kosztuje AI?",
        text: "Przykład: liczba osób {{people}}, każda zadaje jej dziennie tyle pytań: {{questions}}, dni robocze w miesiącu: {{days}}. Z modelem {{small}} to około {{low}} miesięcznie, z {{large}} około {{high}}. Kwoty netto i nigdy więcej niż ustalony limit.",
      },
      pay: {
        title: "Jak się płaci?",
        text: "Co miesiąc wystawiamy fakturę. Płatność przelewem albo kartą. Pierwszy miesiąc liczy się od dnia, w którym system jest gotowy.",
      },
      who: {
        title: "Kto może zostać klientem?",
        text: "Firmy i urzędy. Osobom prywatnym nie sprzedajemy.",
      },
    },
  },
  contact: {
    /** What the page was about decides what it asks at the end. */
    about: {
      desk: {
        title: "Co jeszcze leży na biurku?",
        text: "Wystarczy jedno zdanie. Odpisujemy najpóźniej następnego dnia roboczego.",
      },
      prices: {
        title: "Czego Państwo potrzebują?",
        text: "Wystarczy jedno zdanie. Odpisujemy najpóźniej następnego dnia roboczego.",
      },
      technology: {
        title: "Zostały jakieś pytania?",
        text: "Proszę pytać albo najpierw pokazać tę stronę informatykowi. Odpisujemy najpóźniej następnego dnia roboczego.",
      },
    },
    direct: "Wolą Państwo e-mail?",
    reads: "Zapytanie czyta właściciel i Thea, nasza asystentka AI.",
    plain: "Interesuje nas {{name}}. Proszę o kontakt.",
    fields: {
      message: "Jedno zdanie (nieobowiązkowe)",
      name: "Imię i nazwisko",
      email: "Adres e-mail",
    },
    problems: {
      message: "Tekst jest za długi. Proszę go skrócić.",
      name: "Proszę podać imię i nazwisko.",
      email: "Proszę podać poprawny adres e-mail, żebyśmy mogli odpisać.",
    },
    send: "Wyślij zapytanie",
    failed:
      "Zapytanie nie dotarło. Proszę spróbować jeszcze raz albo napisać na adres z noty prawnej.",
    sent: {
      title: "Dziękujemy, zapytanie dotarło.",
      text: "Odpiszemy e-mailem najpóźniej następnego dnia roboczego.",
    },
  },
  footer: {
    imprint: "Nota prawna",
    privacy: "Prywatność",
    technology: "Technika",
  },
  missing: {
    metaTitle: "Nie znaleziono strony",
    title: "Takiej strony\nnie ma.",
    text: "Może zmieniła adres. Wszystkie aplikacje i cennik są tutaj:",
  },
  imprint: {
    title: "Nota prawna",
    description: "Kto prowadzi {{name}} i jak się z nami skontaktować.",
    provider: "Usługodawca",
    contact: "Kontakt",
    responsible: "Osoba odpowiedzialna za treść",
  },
  privacy: {
    title: "Prywatność",
    description: "Jakie dane przetwarza ta strona i po co.",
    controller: {
      title: "Administrator danych",
    },
    visit: {
      title: "Gdy odwiedzają Państwo stronę",
      text: "Przy pierwszej wizycie nasz serwer tworzy zapis: losowy identyfikator przeglądarki, adres IP i kraj, do którego należy, przeglądarkę, urządzenie i język oraz stronę, z której Państwo przyszli. Używamy go, by chronić witrynę przed atakami, a formularz przed nadużyciami, i by widzieć, jak trafiają do nas odwiedzający. To nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO). Nie korzystamy z narzędzi analitycznych firm trzecich.",
    },
    cookies: {
      title: "Pliki cookie",
      text: "Dwa pliki cookie przechowują identyfikator przeglądarki i zostają do dziesięciu lat. Jeden chroni formularze przed sfałszowanymi żądaniami i wygasa po jednym dniu. Pozostałe zapamiętują język i kraj. Reklamowych plików cookie tu nie ma.",
    },
    form: {
      title: "Gdy Państwo do nas piszą",
      text: "Zapisujemy imię i nazwisko, adres e-mail, wiadomość, godzinę oraz stronę, z której wysłano formularz. Potrzebujemy tego, żeby odpowiedzieć i przygotować ofertę (art. 6 ust. 1 lit. b RODO).",
    },
    readers: {
      title: "Kto czyta Państwa zapytanie",
      text: "Zapytanie jest zapisywane w naszej bazie danych i trafia e-mailem do dwóch skrzynek na naszym serwerze pocztowym. Jedna należy do operatora, druga do naszej asystentki AI o imieniu Thea. Gdy Thea je czyta, treść trafia do dostawcy jej modelu językowego w USA, firmy Anthropic lub OpenAI.",
    },
    hosting: {
      title: "Gdzie są dane",
      text: "Serwery wynajmujemy od firmy Hostinger w centrach danych w Niemczech. Nasz serwer pocztowy stoi u hosttech w Szwajcarii, którą obejmuje decyzja UE o odpowiednim stopniu ochrony. E-maile na adresy w Microsoft i Deutsche Telekom wysyłamy przez Amazon SES w Szwecji.",
    },
    storage: {
      title: "Jak długo przechowujemy dane",
      text: "Dzienniki błędów usuwamy po 180 dniach. Zapis o odwiedzającym usuwamy, jeśli nigdy do nas nie pisał i nie był tu od dwunastu miesięcy. Zapytania nie usuwamy automatycznie, tylko gdy Państwo o to poproszą.",
    },
    rights: {
      title: "Państwa prawa",
      text: "Mogą Państwo żądać dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania i przeniesienia oraz sprzeciwić się przetwarzaniu. Skargę można złożyć w bawarskim urzędzie ochrony danych (BayLDA) w Ansbach.",
    },
  },
};
