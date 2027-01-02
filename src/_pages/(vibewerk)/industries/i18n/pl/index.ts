import type { translations as enTranslations } from "../en";

/** Four fields: why they come, and one day there. */
export const translations: typeof enTranslations = {
  apps: "Aplikacje, które tu pasują",
  open: "Wypróbuj samodzielnie",
  know: "Warto wiedzieć",
  duties: "Księgowość i Państwa dane",
  enquiry:
    "Chcemy zobaczyć, co {{name}} może dla nas zrobić. Nasza branża: {{field}}.",
  /** Takes the place of a fact below where a country has its own rules. */
  country: {
    DE: {
      trade: {
        first: {
          title: "Pracują Państwo jako podwykonawca?",
          text: "Jeśli VAT rozlicza zleceniodawca (§ 13b), wystarczy zaznaczyć to na fakturze. Program dopisze wymaganą prawem adnotację. Zaliczki odejmuje faktura końcowa.",
        },
        second: {
          title: "E-faktury stają się obowiązkowe",
          text: "Od 1 stycznia 2027 r. niemieckie firmy, które w poprzednim roku miały ponad 800 000 € obrotu, muszą wysyłać klientom biznesowym e-faktury. Pozostałe od 2028 r. {{name}} tworzy ZUGFeRD i XRechnung.",
        },
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Wczytuje katalogi DATANORM 4 i 5, ale nie pliki GAEB. Obmiarów też jeszcze nie robi. Jeśli któraś z tych rzeczy jest potrzebna, proszę to napisać w zapytaniu.",
        },
      },
      townHall: {
        first: {
          title: "E-faktury od dostawców",
          text: "Pliki XRechnung można wczytać albo pobrać prosto z e-maila. Kwota wpisuje się sama.",
        },
      },
      office: {
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Nie liczy ustawowych opłat niemieckich adwokatów ani architektów (RVG, HOAI) i nie łączy się ze skrzynką adwokacką beA.",
        },
      },
    },
    AT: {
      trade: {
        second: {
          title: "Faktury czytelne dla programu",
          text: "Każda faktura w PDF niesie w sobie swoje dane, więc program klienta odczyta je bez przepisywania. W Austrii e-faktura jest obowiązkowa tylko przy pracy dla administracji federalnej.",
        },
      },
    },
    SK: {
      trade: {
        second: {
          title: "E-faktury stają się obowiązkowe",
          text: "Od {{from}} podatnicy VAT na Słowacji muszą wymieniać między sobą e-faktury. {{name}} tworzy plik. Do doręczenia potrzebny jest jeszcze certyfikowany dostawca.",
        },
      },
    },
  },
  items: {
    trade: {
      name: "Rzemiosło",
      /** Leads from the example on the start page to this page. */
      more: "Więcej dla fachowców",
      pageTitle: "{{name}} dla fachowców",
      hook: "Kartka została w busie.",
      text: "Oferta, zamówienie, godziny, materiał, faktura: jedna robota w jednym miejscu, od biura po budowę.",
      things: {
        first: {
          title: "Najpierw oferta",
          text: "Auto Borkowicz dostaje ją e-mailem i od razu się zgadza. Z oferty robi się zamówienie i nikt nie przepisuje tego drugi raz.",
        },
        second: {
          title: "Potem godziny",
          text: "Marek i Tomek wpisują je w telefonie, na miejscu u Borkowicza. Niezafakturowane godziny wiszą na liście, aż trafią na fakturę.",
        },
        third: {
          title: "Na koniec faktura",
          text: "Z zamówienia albo z godzin powstaje faktura dla Auto Borkowicz. Gdy wpłynie przelew, przypisuje się go tutaj.",
        },
      },
      know: {
        first: {
          title: "Pracują Państwo jako podwykonawca?",
          text: "Jeśli VAT rozlicza zleceniodawca (odwrotne obciążenie), wystarczy zaznaczyć to na fakturze. Program dopisze wymaganą prawem adnotację. Zaliczki odejmuje faktura końcowa.",
        },
        second: {
          title: "Faktury czytelne dla programu",
          text: "Każda faktura w PDF niesie w sobie swoje dane, więc program klienta odczyta je bez przepisywania. To, czy trzeba wysyłać e-faktury, zależy od kraju.",
        },
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Nie wczytuje plików przetargowych i nie robi jeszcze obmiarów. Jeśli któraś z tych rzeczy jest potrzebna, proszę to napisać w zapytaniu.",
        },
      },
    },
    townHall: {
      name: "Urząd gminy",
      /** Leads from the example on the start page to this page. */
      more: "Więcej dla urzędów",
      pageTitle: "{{name}} dla urzędów",
      hook: "To kto właściwie ma ten klucz?",
      text: "Uchwały, umowy, klucze: w każdym urzędzie wie o tym dokładnie jedna osoba. I akurat ma urlop.",
      things: {
        first: {
          title: "Rada uchwala nową latarnię",
          text: "Na placu zabaw jest ciemno. Z uchwały robi się zadanie z nazwiskiem i terminem. Na następnej sesji wiadomo, czy latarnia już świeci.",
        },
        second: {
          title: "Zuzanna Kolska prosi o urlop",
          text: "Prosi, przełożony zatwierdza i gotowe. Latarnia ma być przed jej wyjazdem, a na tej samej liście widać, kogo jeszcze nie będzie.",
        },
        third: {
          title: "Latarnia stoi, przyszła faktura",
          text: "Lampa i Przewód dostaje pieniądze po zatwierdzeniu faktury. Do tego czasu czeka tutaj, z kwotą i terminem.",
        },
      },
      know: {
        first: {
          title: "E-faktury od dostawców",
          text: "Plik można wczytać albo pobrać prosto z e-maila. Kwota wpisuje się sama.",
        },
        second: {
          title: "Gdzie są dane",
          text: "Na osobnym systemie u nas w Niemczech albo na własnym serwerze w budynku. Zanim coś dostaniemy, podpisujemy umowę powierzenia przetwarzania.",
        },
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Nie łączy się z programami budżetowymi i kasowymi gmin i nie ma modułu do zamówień publicznych.",
        },
      },
    },
    office: {
      name: "Biuro",
      /** Leads from the example on the start page to this page. */
      more: "Więcej dla biur",
      pageTitle: "{{name}} dla biur",
      hook: "Jest w umowie. Tylko w której?",
      text: "Dla projektantów, agencji, kancelarii i wszystkich, którym brakuje już półek na segregatory.",
      things: {
        first: {
          title: "Jest w umowie. A umowa jest tutaj.",
          text: "Telefon, ksero, baza danych: jedna lista z kontrahentem, kosztem i terminem. Bez segregatorów i bez dopytywania kolegów.",
        },
        second: {
          title: "Do kiedy możemy się wycofać?",
          text: "Pytają Państwo, do kiedy można wypowiedzieć telefon. AI sprawdza listę i pokazuje, skąd ma odpowiedź.",
        },
        third: {
          title: "Termin sam się przypomni",
          text: "Zanim umowa telefoniczna się przedłuży, przyjdzie wiadomość. Nawet gdy nikt o tym nie pamięta.",
        },
      },
      know: {
        first: {
          title: "Co widzi AI",
          text: "Dostawca modelu widzi pytanie i to, co AI odczyta, żeby odpowiedzieć. Dozwolone modele wybierają Państwo. Reszta działa bez AI.",
        },
        second: {
          title: "Rozliczenie godzinowe",
          text: "Stawkę za godzinę ustawia się dla projektu, a w razie potrzeby dla pojedynczych godzin. Z niezafakturowanych godzin powstaje projekt faktury.",
        },
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Nie liczy ustawowych opłat dla prawników ani architektów i nie łączy się ze skrzynkami sądowymi.",
        },
      },
    },
    security: {
      name: "Bezpieczeństwo IT",
      /** Leads from the example on the start page to this page. */
      more: "Więcej dla firm od bezpieczeństwa",
      pageTitle: "{{name}} dla firm od bezpieczeństwa IT",
      hook: "Raport z audytu leży w szufladzie.",
      text: "Tu z każdego ustalenia robi się zadanie z nazwiskiem i terminem. Nic nie czeka do następnego audytu.",
      things: {
        first: {
          title: "Każde ustalenie ma właściciela",
          text: "W raporcie stoi: stare konta administratorów. Zablokować je ma Emil Kalinowski. Termin jest obok i każdy widzi, na jakim to etapie.",
        },
        second: {
          title: "O siódmej sprawdza AI",
          text: "Co rano przegląda otwarte sprawy. Jeśli konta dalej nie są zablokowane, są na liście.",
        },
        third: {
          title: "Potem przypomina Emilowi",
          text: "E-mail jest napisany i czeka na Państwa zgodę. Państwo decydują, o co AI ma najpierw pytać. Proszę spróbować.",
        },
      },
      know: {
        first: {
          title: "Na życzenie we własnym budynku",
          text: "System działa na Państwa serwerze albo na takim, który prowadzimy tylko dla Państwa. Kod źródłowy jest otwarty, więc zespół może go przeczytać przed użyciem.",
        },
        second: {
          title: "Ktoś odchodzi z zespołu",
          text: "Wystarczy usunąć jego konto, a z nim kończy się dostęp do wszystkich danych.",
        },
        missing: {
          title: "Czego jeszcze nie umie",
          text: "Sam nie wczytuje wyników ze skanerów. Proszę napisać, z jakiego skanera Państwo korzystają, a zbudujemy import.",
        },
      },
    },
  },
  own: {
    trade: {
      title: "Jeden dzień na budowie.",
      text: "Kto gdzie jedzie, wiadomo już w piątek. Ile to trwało, wiadomo jeszcze tego samego dnia.",
      office: "W biurze",
      plan: {
        when: "W piątek",
        title: "Tydzień jest gotowy.",
        text: "Ktoś ma dwie roboty naraz albo urlop? Widać to na czerwono, zanim ktoś będzie czekał na darmo.",
      },
      start: {
        title: "{{name}} wie, dokąd jechać.",
        text: "Swój tydzień ma w telefonie. Dziś: {{customer}}, do {{until}}.",
      },
      end: {
        title: "Koniec na dziś.",
        text: "Początek, koniec, przerwa. Program sam liczy. Godziny pracy: {{hours}}.",
      },
      pause: {
        title: "A przerwa?",
        text: "Przy ponad {{hours}} godzinach pracy trzeba zrobić {{minutes}} minut przerwy. Jeśli jej brakuje, program to powie.",
      },
      open: {
        title: "Żadna godzina nie przepada.",
        text: "Czego nie ma jeszcze na fakturze, zostaje na liście.",
      },
    },
    office: {
      title: "Każda umowa ma\nswój ostatni dzień.",
      text: "Kto go przegapi, płaci dalej. Program sam go wylicza i przypomina wcześniej.",
      by: "Wypowiedzieć do {{date}}",
    },
    security: {
      title: "Kto co zrobił\ni kiedy?",
      text: "Przy następnym audycie ktoś o to zapyta. Przy zadaniu jest każdy krok: kto, którego dnia, o której. Te od AI też.",
      progress:
        "Trzy z pięciu kont są zablokowane. Dwa są jeszcze potrzebne księgowości, do końca tygodnia.",
      check:
        "Dwa konta są nadal otwarte. Przypomnienie jest napisane i czeka na zgodę.",
    },
    townHall: {
      title: "Od uchwały\ndo lampy.",
      text: "Na placu zabaw jest ciemno. Rada głosuje. I co dalej?",
      order: {
        title: "Lampa jest zamówiona",
        text: "Cena, ilość i termin dostawy są w zamówieniu. Kto chce wiedzieć, kiedy przyjdzie, po prostu sprawdza.",
      },
      after: "A na następnej sesji wystarczy powiedzieć: świeci.",
    },
  },
};
