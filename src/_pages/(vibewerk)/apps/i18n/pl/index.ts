import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "Gotowe aplikacje: {{count}}.\nI miejsce na własne.",
  text: "Wszystkie są od pierwszego dnia, bez dopłat. Niepotrzebne można po prostu wyłączyć.",
  metaTitle: "Wszystkie aplikacje {{name}}",
  metaDescription:
    "Faktury, księgowość, zakupy, magazyn, projekty i pracownicy. Liczba aplikacji: {{count}}. Wszystkie w cenie, bez względu na liczbę osób.",
  pageTitle: "{{app}}: {{question}}",
  /** On the note or button that opens the app to use it. */
  open: "Wypróbuj samodzielnie",
  all: "Wszystkie aplikacje",
  worksWith: "Współpracuje z",
  duties: "Warto wiedzieć",
  enquiry: "Interesuje nas aplikacja {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Wszystko dla księgowości w jednej paczce",
        text: "Jedno pobranie w formacie DATEV, z zapisami i dokumentami. Wcześniej widać, czego jeszcze brakuje.",
      },
    },
    tax: {
      DE_USTVA: {
        answer: "VAT prosto z własnych zapisów, obok terminów.",
        title: "Deklaracja VAT gotowa do przepisania",
        text: "VAT należny, naliczony i różnica. Do tego plik do przesłania w niemieckim portalu podatkowym.",
      },
      AT_UVA: {
        answer: "VAT prosto z własnych zapisów, obok terminów.",
        title: "Deklaracja UVA gotowa do przepisania",
        text: "VAT należny, naliczony i różnica, każda kwota z numerem pola do FinanzOnline.",
      },
      SK_DPH: {
        answer: "VAT prosto z własnych zapisów, obok terminów.",
        title: "Deklaracja VAT gotowa do przepisania",
        text: "VAT należny, naliczony i różnica, wiersz po wierszu jak w formularzu. Do tego informacja kontrolna jako plik.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Umowa na telefon do wypowiedzenia.",
      done: "Wypowiedzenie odnotowane. Pismo trzeba jeszcze wysłać.",
    },
    cash: {
      text: "Piekarnia Kminkowa Górka zapłaciła gotówką.",
      done: "Wpłata zapisana.",
    },
    delivery: {
      text: "Kabel przyszedł. Tylko czy cały?",
      done: "To, co przyszło, jest na magazynie.",
    },
    expense: {
      text: "Kuba zapłacił za ropę z własnej kieszeni.",
      done: "Zwrot za paliwo zatwierdzony.",
    },
    handover: {
      text: "Księgowa czeka na dokumenty.",
      done: "Plik dla księgowej gotowy.",
    },
    logHours: {
      text: "Kuba był 3 godziny u pani Jabłońskiej. Nigdzie tego nie ma.",
      done: "3 godziny zapisane.",
    },
    newNumber: {
      text: "Kablik Północ ma nowy numer: {{phone}}.",
      done: "Nowy numer zapisany.",
    },
    nextCall: {
      text: "Dzwoniła Zagroda Miodunka. Zanim wyleci z głowy…",
      done: "Telefon zapisany.",
    },
    payBill: {
      text: "Kablik Północ opłacony. Wie o tym tylko bank.",
      done: "Oznaczone jako zapłacone.",
    },
    price: {
      text: "Białe gniazdko drożeje.",
      done: "Nowa cena ustawiona.",
    },
    vatReturn: {
      text: "Urząd skarbowy czeka na deklarację VAT.",
      done: "Plik do systemu ELSTER jest gotowy.",
    },
  },
  items: {
    businessDocuments: {
      question: "Kto jeszcze zalega z płatnością?",
      answer:
        "Faktury, pilnowanie zaległości i przypomnienia o płatności z klasą.",
      things: {
        first: {
          title: "Widać, co niezapłacone",
          text: "Każda faktura z kwotą, terminem i tym, ile jeszcze zostało. Spóźnione rzucają się w oczy.",
        },
        second: {
          title: "Uprzejme przypomnienie",
          text: "AI je pisze. Państwo czytają i zatwierdzają.",
        },
        third: {
          title: "Wiadomo, co wpłynęło",
          text: "Gdy przyjdzie przelew, przypisuje się go do faktury. Wpłata częściowa? Reszta zostaje otwarta.",
        },
      },
    },
    bills: {
      question: "Co trzeba zapłacić w tym tygodniu?",
      answer: "Wszystkie faktury od dostawców, od wpływu do zapłaty.",
      things: {
        first: {
          title: "Żadna faktura nie umknie",
          text: "Każdy dostawca, każda kwota, każdy termin. Najbliższe płatności są na wierzchu.",
        },
        second: {
          title: "Prosto z zamówienia",
          text: "Z zamówienia robi się faktura zakupu, bez przepisywania. Jeśli coś się nie zgadza, od razu to widać.",
        },
        third: {
          title: "Płatności przy fakturach",
          text: "Do każdej płatności należy faktura. Tu widać która.",
        },
      },
    },
    bank: {
      question: "Za co to był przelew?",
      answer:
        "Operacje z banku po jednej stronie, faktury po drugiej. Tu się spotykają.",
      things: {
        first: {
          title: "Wyciąg z banku w programie",
          text: "Wgrywają Państwo plik z banku i przechodzą pozycja po pozycji. Pozycje bez dokumentu od razu rzucają się w oczy.",
        },
        second: {
          title: "Wpływy przy fakturach",
          text: "Klient zapłacił tylko część? Na jego fakturze widać, ile zostało.",
        },
        third: {
          title: "Wydatki wyjaśnione",
          text: "Faktura z hurtowni i przelew za nią. Tu widać jedno i drugie.",
        },
      },
    },
    accounting: {
      question: "Co zostaje na koniec?",
      answer: "Przychody, koszty i zysk z zapisów w księgach.",
      things: {
        first: {
          title: "Zysk i strata",
          text: "Za dowolny okres. Miejsca powstawania kosztów pokazują, dokąd idą pieniądze.",
        },
        second: {
          title: "Operacje bankowe na swoim miejscu",
          text: "Przechodzi się przez konto i mówi, co do czego należy. Z tego robi się księgowość.",
        },
        third: {
          title: "Wszystko dla biura rachunkowego",
          text: "Zapisy wychodzą jako plik CSV. Każdy dokument jest przy swojej fakturze, więc nikt nie musi o niego dopytywać.",
        },
      },
    },
    tax: {
      question: "Czego znowu chce skarbówka?",
      answer: "VAT prosto z własnych zapisów, zsumowany według stawek.",
      things: {
        first: {
          title: "VAT zsumowany",
          text: "VAT należny, naliczony i różnica. Liczby przenoszą Państwo do deklaracji.",
        },
        second: {
          title: "VAT z Państwa faktur",
          text: "To, co naliczają Państwo klientom, jest już policzone.",
        },
        third: {
          title: "VAT z faktur zakupu",
          text: "To, co naliczają Państwu dostawcy, też.",
        },
      },
    },
    expenses: {
      question: "Kto płacił za paliwo?",
      answer: "Wydatki, delegacje i ewidencja przebiegu w jednym miejscu.",
      things: {
        first: {
          title: "Zwrot wydatków",
          text: "Paliwo, wiertła, parking: oddać paragon, dostać zatwierdzenie i zwrot.",
        },
        second: {
          title: "Szukanie dokumentów do kart",
          text: "Stacja jest na wyciągu, ale gdzie rachunek? Tu widać, czego brakuje.",
        },
        third: {
          title: "Co ile kosztuje",
          text: "Auta, materiał, płace: w księgach są rozdzielone.",
        },
      },
    },
    sales: {
      question: "Kto jeszcze nie odpowiedział na ofertę?",
      answer:
        "Oferta, zamówienie, dostawa, faktura: jedno prowadzi do drugiego.",
      things: {
        first: {
          title: "Oferty pod kontrolą",
          text: "Widać, kto się zgodził i która oferta zaraz wygaśnie. Klient może ją przyjąć prosto z e-maila.",
        },
        second: {
          title: "Faktura za to, co dostarczone",
          text: "Z zamówienia robi się faktura. Zaliczki odejmuje faktura końcowa.",
        },
        third: {
          title: "Najpierw magazyn, potem obietnica",
          text: "Widać, co jest wolne, a co już odłożone pod inne zamówienia.",
        },
      },
    },
    crm: {
      question: "Do kogo dziś zadzwonić?",
      answer: "Każde zapytanie z etapem, wartością i następnym terminem.",
      things: {
        first: {
          title: "Żadne zapytanie nie przepada",
          text: "Od pierwszego telefonu po zamówienie. Widać też, ile pracy się szykuje.",
        },
        second: {
          title: "Klient już znany",
          text: "Adres i warunki płatności są przy kontakcie, więc do oferty nie trzeba ich wpisywać.",
        },
        third: {
          title: "Następny krok zapisany",
          text: "Kto się odzywa i do kiedy? Z tego robi się zadanie z nazwiskiem i terminem.",
        },
      },
    },
    contacts: {
      question: "Jak się nazywał ten z hurtowni?",
      answer: "Klienci i dostawcy. Wpisani raz, dostępni wszędzie.",
      things: {
        first: {
          title: "Wpisane raz",
          text: "Adres, NIP i numer konta w jednym miejscu. Klienci i dostawcy mają osobne listy.",
        },
        second: {
          title: "Do wyboru w zamówieniu",
          text: "Oferty i zamówienia korzystają z tego samego kontaktu, więc nic nie wpisuje się dwa razy.",
        },
        third: {
          title: "Jest też na fakturze",
          text: "Nazwa i adres wstawiają się tam same.",
        },
      },
    },
    messenger: {
      question: "Co dziś nowego?",
      answer: "Wiadomości ze wszystkich aplikacji na jednej liście.",
      things: {
        first: {
          title: "Wiadomość w porę",
          text: "Gdy umowa zaraz się przedłuży, przeczytają Państwo o tym tutaj, zanim minie termin.",
        },
        second: {
          title: "Prosto do umowy",
          text: "Jedno dotknięcie i już widać, o co chodzi.",
        },
        third: {
          title: "Zatwierdzanie płatności",
          text: "Gdy paczka przelewów czeka na zgodę, przychodzi wiadomość.",
        },
      },
    },
    purchasing: {
      question: "Czy materiał już zamówiony?",
      answer: "Zapytanie o cenę, zamówienie, dostawa, sprawdzenie faktury.",
      things: {
        first: {
          title: "Zamówienia pod kontrolą",
          text: "Każde zamówienie z dostawcą, kwotą i terminem dostawy.",
        },
        second: {
          title: "Zamówione, zanim zabraknie",
          text: "Gdy stan spada poniżej minimum, pozycja pojawia się tutaj z ilością, dostawcą i ceną.",
        },
        third: {
          title: "Z zamówienia faktura zakupu",
          text: "Z zamówienia powstaje faktura od dostawcy. Nikt niczego nie przepisuje.",
        },
      },
    },
    contracts: {
      question: "Do kiedy można wypowiedzieć?",
      answer: "Każda umowa z czasem trwania, terminem i kosztem miesięcznym.",
      things: {
        first: {
          title: "Widać terminy",
          text: "Ostatni dzień na wypowiedzenie stoi przy umowie. I ile kosztuje miesięcznie.",
        },
        second: {
          title: "Przypomnienie na czas",
          text: "Wiadomość przychodzi, zanim minie termin.",
        },
        third: {
          title: "Rozliczanie serwisu",
          text: "Co miesiąc to samo pisze się raz. Potem wychodzi jako faktura cykliczna.",
        },
      },
    },
    inventory: {
      question: "Starczy nam kabla?",
      answer: "Co jest, co odłożone i co w drodze.",
      things: {
        first: {
          title: "Wiadomo, co jest",
          text: "Na magazynie i w busie. To, co odłożone na zlecenie, nie liczy się już jako wolne.",
        },
        second: {
          title: "Domawianie na czas",
          text: "Gdy czegoś zaczyna brakować, pojawia się tu z ilością, dostawcą i ceną. Zostaje tylko zamówić.",
        },
        third: {
          title: "Wiadomo, co jedzie",
          text: "W zamówieniu jest termin dostawy. Po przyjściu towaru przyjmuje się go na stan.",
        },
      },
    },
    products: {
      question: "Po ile to było?",
      answer: "Towary, usługi i ceny, te same dla wszystkich.",
      things: {
        first: {
          title: "Ceny ustawione raz",
          text: "Roboczogodzina stoi obok gniazdka. Stali klienci mogą mieć własny cennik.",
        },
        second: {
          title: "Prosto do zamówienia",
          text: "Wybrać towar, wpisać ilość. Cena wstawia się sama.",
        },
        third: {
          title: "Od razu widać stan",
          text: "Przy towarach widać też, ile leży na magazynie.",
        },
      },
    },
    projects: {
      question: "Kto co robi i do kiedy?",
      answer: "Zadania z nazwiskiem, terminem i przepracowanymi godzinami.",
      things: {
        first: {
          title: "Podział pracy",
          text: "Każde zadanie ma nazwisko i termin. Godziny planowane i przepracowane stoją obok siebie.",
        },
        second: {
          title: "Zapis godzin",
          text: "Zespół wpisuje je sam, także w telefonie. W biurze nikt nie przepisuje karteczek.",
        },
        third: {
          title: "Godziny na fakturze",
          text: "Z niezafakturowanych godzin powstaje projekt faktury. Po sprawdzeniu wychodzi do klienta.",
        },
      },
    },
    documents: {
      question: "Gdzie jest WZ-ka?",
      answer: "Tam, gdzie trzeba: przy zamówieniu albo przy fakturze.",
      things: {
        first: {
          title: "Plik od ręki",
          text: "Wpisać nazwę i jest, razem ze sprawą, do której należy.",
        },
        second: {
          title: "Dokumenty przy fakturze",
          text: "WZ-ka jest podpięta do swojej faktury.",
        },
        third: {
          title: "Podpisane trafia na miejsce",
          text: "Podpisane potwierdzenie zamówienia wisi przy zamówieniu, nie na tablicy korkowej.",
        },
      },
    },
    hr: {
      question: "Kto jest w poniedziałek?",
      answer: "Urlopy, szkoła, nowe wnioski: widać, kogo nie będzie.",
      things: {
        first: {
          title: "Zatwierdzanie urlopów",
          text: "Ktoś prosi, szef zatwierdza. Zanim ułoży się dzień, widać, kogo brakuje.",
        },
        second: {
          title: "Zespół na jednej liście",
          text: "Stanowisko, dział i data zatrudnienia. Kto może się logować, decydują Państwo.",
        },
        third: {
          title: "Płace też widać",
          text: "Wczytuje się listę płac z biura płacowego. Brutto, netto i kwoty do zapłaty, miesiąc po miesiącu.",
        },
      },
    },
    payroll: {
      question: "Ile kosztuje zespół miesięcznie?",
      answer: "Lista płac z biura płacowego i to, co zostało do zapłaty.",
      things: {
        first: {
          title: "Lista płac z pliku",
          text: "Wgrywa się plik z biura płacowego zamiast przepisywać. Liczenie płac zostaje po ich stronie.",
        },
        second: {
          title: "Płace obok innych kosztów",
          text: "W rachunku zysków i strat stoją zaraz pod materiałem.",
        },
        third: {
          title: "Wiadomo, kto jest w zespole",
          text: "Kto przychodzi, a kto odchodzi, widać na liście pracowników.",
        },
      },
    },
    aiChat: {
      question: "Gdzie to było?",
      answer:
        "Wystarczy pytanie. AI zagląda do aplikacji, odpowiada i robi to, co Państwo zatwierdzą.",
      things: {
        first: {
          title: "Wystarczy zapytać",
          text: "Pisze się tak, jak się mówi. AI sprawdza i pokazuje, skąd ma odpowiedź.",
        },
        second: {
          title: "Ostatnie słowo należy do Państwa",
          text: "Państwo decydują, kiedy AI ma najpierw zapytać. Tutaj czeka na zgodę. Proszę spróbować.",
        },
        third: {
          title: "Co rano to, co pilne",
          text: "To, co się powtarza, działa według harmonogramu, nawet gdy nikt nie pamięta.",
        },
      },
    },
  },
};
