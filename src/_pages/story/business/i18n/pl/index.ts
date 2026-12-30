import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Księgowość i obsługa firmy z {{appName}}",
    category: "Oprogramowanie dla firm",
    description:
      "Faktury, rachunki od dostawców, uzgadnianie banku, księgowość, podatki, CRM, kasa, magazyn, projekty i kadry w jednym pakiecie next-vibe na Twoim serwerze.",
  },
  hero: {
    label: "Księgowość i obsługa firmy",
    title: "Odzyskaj wieczory po pracy",
    subtitle:
      "Firma już zamknięta, a Ty wciąż wystawiasz faktury, porządkujesz koszty, szukasz przelewów i zbierasz liczby do rozliczenia podatku.",
    demo: "Zobacz przykładową firmę",
    start: "Sprawdź, jak zacząć",
  },
  launcher: {
    hint: "Kliknij aplikację, aby do niej przejść",
  },
  workflow: {
    title: "Od sprzedaży do ksiąg",
    intro:
      "Każda aplikacja z panelu powyżej, ułożona według tego, czym się zajmuje. Przykłady pokazują prawdziwe ekrany z danymi fikcyjnej pracowni meblarskiej.",
    sample: "Dane przykładowe · Tylko do odczytu",
  },
  features: {
    contracts: {
      title: "Pilnuj terminów wypowiedzenia",
      subline:
        "Umowy z klientami i dostawcami, z datą zakończenia, terminem wypowiedzenia i miesięcznymi kosztami.",
      body: "Otwórz umowę z listy, gdy trzeba ją przedłużyć lub wypowiedzieć.",
      cta: "Zobacz umowy",
    },
    payroll: {
      title: "Sprawdź, ile zostało do wypłaty",
      subline:
        "Zaimportowane listy płac pokazują kwotę netto i pozostałe saldo.",
      body: "Sprawdź listę płac i zapisuj wypłaty w miarę ich realizacji.",
      cta: "Zobacz listy płac",
    },
    invoices: {
      title: "Sprawdź, kto jeszcze zalega",
      subline:
        "Wystawiaj faktury i miej pod ręką listę nieuregulowanych płatności.",
      body: "Wystaw fakturę na podstawie oferty, a potem zarejestruj wpłatę. W wykazie sprawdzisz kwotę pozostałą do zapłaty i termin.",
      cta: "Zobacz otwarte faktury",
    },
    bills: {
      title: "Pilnuj terminów płatności",
      subline:
        "Faktury od dostawców, terminy i zaległe kwoty znajdziesz w jednym widoku.",
      body: "Wprowadź fakturę i zatwierdź ją przed zaksięgowaniem. Przed przelewem sprawdź, ile zostało do zapłaty.",
      cta: "Sprawdź należności dostawców",
    },
    bank: {
      title: "Powiąż przelewy z fakturami",
      subline: "Dopasuj wpłaty i wypłaty do dokumentów sprzedaży i zakupu.",
      body: "Wczytaj wyciąg albo pobierz historię transakcji z obsługiwanego banku. Zweryfikuj proponowane powiązania, zanim je zatwierdzisz.",
      cta: "Przejrzyj przykładowe operacje",
    },
    reports: {
      title: "Policz, ile zostało w firmie",
      subline: "Zobacz przychody, koszty i wynik za wybrany okres.",
      body: "Raporty korzystają z zapisów w księgach. Na koniec miesiąca możesz otworzyć bilans albo raport VAT.",
      cta: "Otwórz rachunek zysków i strat",
    },
    crm: {
      title: "Wróć do klienta w porę",
      subline: "Zobacz, które rozmowy są w toku i kiedy odezwać się ponownie.",
      body: "Zapisuj potrzeby klientów oraz etapy rozmów. Gdy klient jest gotowy, utwórz ofertę bezpośrednio z szansy sprzedaży.",
      cta: "Przejrzyj trwające rozmowy",
    },
    pos: {
      title: "Odszukaj sprzedaż po paragonie",
      subline:
        "Rejestruj produkty i płatności oraz sprawdzaj zakończone transakcje.",
      body: "Otwórz sesję kasową i dodaj towary do zamówienia. Po pobraniu zapłaty znajdziesz transakcję w historii po numerze paragonu.",
      cta: "Zobacz zakończone transakcje",
    },
    projects: {
      title: "Zobacz, gdzie idą godziny",
      subline:
        "Przy każdym zadaniu widać, kto nad nim pracuje, jaki jest termin i ile godzin już zapisano.",
      body: "Planuj pracę na tablicy zadań i zapisuj czas na bieżąco. Gdy zlecenie jest gotowe, wystaw fakturę za godziny prosto z projektu.",
      cta: "Zobacz listę zadań",
    },
    employees: {
      title: "Cały zespół na jednej liście",
      subline:
        "Stanowisko, dział i rodzaj umowy każdej osoby, która dla Ciebie pracuje.",
      body: "Dodawaj pracowników, przypisuj ich do działów i zatwierdzaj wnioski urlopowe. Login dostaje tylko ten, kto go potrzebuje.",
      cta: "Zobacz listę zespołu",
    },
    salesOrders: {
      title: "Sprzedane, ale bez faktury?",
      subline:
        "Każde zamówienie pokazuje termin dostawy i to, czy jest już zafakturowane.",
      body: "Zamień przyjętą ofertę w zamówienie, dostarcz towar i wystaw fakturę za to, co wyszło. Żadna dostawa nie zostaje bez faktury.",
      cta: "Zobacz otwarte zamówienia",
    },
    contacts: {
      title: "Każdy klient i dostawca tylko raz",
      subline:
        "Jedna lista z adresem, NIP-em, terminem płatności i kontem bankowym.",
      body: "Klienci i dostawcy są na tej samej liście, więc faktury sprzedaży i zakupu korzystają z tych samych danych. Filtr pokaże tylko jedną stronę.",
      cta: "Zobacz listę kontaktów",
    },
    purchasing: {
      title: "Zamawiaj i pilnuj dostaw",
      subline: "Każde zamówienie pokazuje dostawcę, kwotę i termin dostawy.",
      body: "Wyślij zamówienie, przyjmij dostawę i dopasuj do niej fakturę dostawcy. Od razu widać, co jest jeszcze w drodze.",
      cta: "Zobacz zamówienia zakupu",
    },
    expenses: {
      title: "Paragony do środka, pieniądze z powrotem",
      subline:
        "Pracownicy oddają paragony, Ty zatwierdzasz, a księgowanie i zwrot idą dalej.",
      body: "Pracownik zbiera paragony w jedno rozliczenie. Zatwierdzasz je lub odrzucasz, księgujesz i oznaczasz jako zwrócone.",
      cta: "Zobacz rozliczenia wydatków",
    },
    tax: {
      title: "Deklaracja VAT już policzona",
      subline:
        "VAT należny, VAT naliczony i kwota do zapłaty z Twoich zaksięgowanych zapisów.",
      body: "Wybierz okres i liczby gotowe. Kraje z wbudowanym profilem dostają oficjalny formularz, pozostałe przejrzyste zestawienie według stawek.",
      cta: "Sprawdź liczby VAT",
    },
    products: {
      title: "Jeden cennik do wszystkiego",
      subline: "Produkty, usługi i ceny, te same na fakturach i przy kasie.",
      body: "Ustal cenę raz, a pojawi się na ofercie, fakturze i przy kasie. Usługi, na przykład montaż, rozliczasz za godzinę.",
      cta: "Zobacz produkty",
    },
    inventory: {
      title: "Najpierw sprawdź stan, potem obiecuj",
      subline:
        "Na stanie, zarezerwowane, zamówione i dostępne dla każdej pozycji, z ostrzeżeniem o niskim stanie.",
      body: "Stan zmienia się przy przyjęciu, sprzedaży i przesunięciu towaru. Pozycje poniżej punktu zamówienia od razu rzucają się w oczy.",
      cta: "Zobacz stany magazynowe",
    },
    documents: {
      title: "Każdy dokument przy swojej sprawie",
      subline:
        "Podpisane zamówienia, dowody dostawy i faktury dostawców przypięte do właściwego rekordu.",
      body: "Dołącz plik do zamówienia, faktury lub kontaktu i znajdź go potem na jednej liście. Gdy księgowa o coś pyta, filtrujesz po rodzaju dokumentu.",
      cta: "Zobacz listę plików",
    },
    notifications: {
      title: "Przypomnienie, zanim minie termin",
      subline:
        "Informacja, zanim umowa z klientem wygaśnie lub zacznie się okres wypowiedzenia.",
      body: "Powiadomienia zbierają to, co wymaga Twojej uwagi, nieprzeczytane na górze. Decydujesz na czas, a nie po fakcie.",
      cta: "Zobacz powiadomienia",
    },
    newsletter: {
      title: "Kto dostaje Twój newsletter?",
      subline: "Sprawdź, kto zapisał się na newsletter Twojej firmy.",
      body: "Przed przygotowaniem kampanii sprawdź liczbę odbiorców i ich języki.",
      cta: "Zobacz listę odbiorców",
    },
    support: {
      title: "Pomoc, gdy coś nie idzie",
      subline:
        "Zadaj pytanie naszemu zespołowi i śledź zgłoszenie aż do rozwiązania.",
      body: "Każde pytanie staje się zgłoszeniem z pełną historią. Od razu widzisz, gdy czeka na Ciebie odpowiedź.",
      cta: "Zobacz listę zgłoszeń",
    },
    settings: {
      title: "Dane firmy w jednym miejscu",
      subline:
        "Nazwa, numer VAT, kraj, waluta i kontakt, z których korzystają Twoje dokumenty.",
      body: "Uzupełnij profil firmy raz, a każda faktura i raport z niego skorzysta. Członków zespołu i własne pola ustawiasz w tej samej aplikacji.",
      cta: "Zobacz profil firmy",
    },
    chat: {
      title: "Zapytaj zamiast klikać",
      subline:
        "Zapytaj zwykłymi słowami, a AI uruchomi za Ciebie odpowiednie narzędzie.",
      body: "Tu ktoś pyta, które faktury są jeszcze otwarte, i dostaje prawdziwą listę faktur. Wybierasz popularne, otwarte lub nieocenzurowane modele i tyle filtrowania, ile chcesz.",
      cta: "Zobacz czat",
    },
  },
  groups: {
    sell: {
      label: "Sprzedaż",
      title: "Zdobądź zlecenie, odbierz pieniądze",
      intro:
        "Śledź każdą szansę sprzedaży, trzymaj klientów na jednej liście kontaktów i zamieniaj dostarczone zamówienia w faktury.",
    },
    buy: {
      label: "Zakupy",
      title: "Zamów, przyjmij, zapłać",
      intro:
        "Wysyłaj zamówienia do dostawców, wpisuj ich rachunki i zwracaj pracownikom koszty z paragonów.",
    },
    books: {
      label: "Pieniądze i księgi",
      title: "Liczby gotowe dla urzędu skarbowego",
      intro:
        "Łącz płatności z banku z fakturami i rachunkami, czytaj rachunek zysków i strat i sprawdzaj VAT z tych samych zapisów.",
    },
    shop: {
      label: "Sklep i magazyn",
      title: "Sprzedaż przy kasie i stany, które się zgadzają",
      intro:
        "Nabijaj sprzedaż na kasie, prowadź jedną listę produktów dla sklepu i faktur i sprawdzaj, co zostało w magazynie.",
    },
    team: {
      label: "Zespół i projekty",
      title: "Zaplanuj pracę, informuj zespół",
      intro:
        "Zadania i godziny w projektach, kartoteki pracowników z urlopami, wszystkie załączone dokumenty i pytania klientów czekające na odpowiedź.",
    },
    workspace: {
      label: "Zawsze pod ręką",
      title: "Czat i ustawienia w zestawie",
      intro:
        "Zapytaj model AI, gdy utkniesz, a profil, logowanie i płatności ustawisz w jednym miejscu.",
    },
  },
  coverage: {
    title: "Dostępność funkcji",
    tax: {
      title: "Profile podatkowe",
      body: "Profile ze stawkami VAT i formatami raportów zawierają lokalne zasady dla następujących krajów: {{countries}}. Pozostałe kraje korzystają z profilu ogólnego.",
    },
    einvoice: {
      title: "Faktury elektroniczne",
      body: "Pobieraj pliki XML Peppol lub XRechnung. Wysyłkę w Peppol możesz przetestować lokalnie. Prawdziwe doręczenie przez sieć Peppol wymaga aktywnego dostawcy.",
    },
    banks: {
      title: "Połączenia z bankami",
      body: "Enable Banking wyświetla banki zależnie od kraju i typu rachunku. Sprawdź dostępność swojego konta firmowego lub prywatnego w ustawieniach połączenia. Jeśli go nie ma, wczytaj wyciąg.",
    },
  },
  start: {
    title: "Przygotuj system dla swojej firmy",
    intro:
      "Pakiet możesz uruchomić na własnym serwerze. Jeśli przyda Ci się także czat i narzędzia AI unbottled.ai, mają one osobne pakiety kredytów.",
    selfHostTitle: "Program na własnym serwerze",
    selfHostBody:
      "Samodzielna instalacja nie wymaga opłaty licencyjnej. Za serwer i zewnętrzne usługi możesz zapłacić osobno.",
    selfHostCta: "Zobacz instrukcję instalacji",
    plansTitle: "Opcjonalne pakiety AI",
    plansBody:
      "Pakiet AI {{plan}} kosztuje {{price}} miesięcznie. W cenniku znajdziesz liczbę kredytów i opcje rozliczeń.",
    plansCta: "Porównaj pakiety AI",
  },
  help: {
    title: "Masz pytania o wdrożenie?",
    body: "Napisz, gdzie działa Twoja firma oraz jakich faktur, wyciągów i raportów potrzebujesz.",
  },
  sample: {
    account: "Rachunek firmowy",
    sales: "Sprzedaż mebli",
    materials: "Materiały i wyposażenie",
    stage: "Oferta wysłana",
    opportunity: "Meble do jadalni",
    terminal: "Kasa sklepowa",
    project: "Salon Casa Riva",
    taskTable: "Zrobić dębowy stół do jadalni",
    taskDelivery: "Dostawa i montaż",
    carpenter: "Stolarz",
    shopAssistant: "Sprzedawczyni",
    workshop: "Warsztat",
    shop: "Sklep",
    expenseTrip: "Targi drewna, pociąg i hotel",
    expenseSupplies: "Klej i papier ścierny",
    productTable: "Dębowy stół do jadalni",
    productBench: "Dębowa ławka",
    unitPiece: "szt.",
    unitHour: "godz.",
    stockBoards: "Deski dębowe, 27 mm",
    warehouse: "Magazyn warsztatu",
    documentSigned: "Podpisane przez klienta",
    documentDelivery: "Dowód dostawy w załączniku",
    notifyEndingTitle: "Umowa serwisowa z Casa Riva wkrótce wygasa",
    notifyEndingBody:
      "Kończy się 31 stycznia. Przedłuż ją albo pozwól jej wygasnąć.",
    notifyNoticeTitle: "Zaczyna się okres wypowiedzenia dla Atelier Nora",
    notifyNoticeBody:
      "Wypowiedz do 15 stycznia, jeśli umowa ma się nie przedłużyć.",
    ticketTitle: "Jak dodać drugi magazyn?",
    ticketReply:
      "Otwórz Magazyn, potem Ustawienia i Magazyny, i dodaj tam nowy.",
    chatQuestion: "Które faktury dla klientów są jeszcze otwarte?",
  },
};
