import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "zakupy",
    vendorPrice: "cena dostawcy",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, której cenniki dostawców prowadzisz.",
      placeholder: "Wybierz firmę",
    },
    vendorId: {
      label: "Dostawca",
      description: "Dostawca, od którego kupujesz ten produkt.",
      placeholder: "Wybierz dostawcę",
    },
    productId: {
      label: "Produkt",
      description: "Produkt, który kupujesz u tego dostawcy.",
      placeholder: "Wybierz produkt",
    },
    vendorProductCode: {
      label: "Kod produktu u dostawcy",
      description: "Numer katalogowy dostawcy. Trafia na zamówienie.",
      placeholder: "np. ACM-4711",
    },
    vendorProductName: {
      label: "Nazwa produktu u dostawcy",
      description: "Pod tą nazwą dostawca sprzedaje ten produkt.",
      placeholder: "np. Krzesło biurowe, czarne",
    },
    currency: {
      label: "Waluta",
      description: "Waluta ceny. Domyślnie waluta dostawcy.",
      placeholder: "EUR",
    },
    price: {
      label: "Cena jednostkowa",
      description: "Cena netto za sztukę od tej ilości.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Minimalna ilość",
      description:
        "Cena obowiązuje od tej ilości. Uzupełnianie zapasów nigdy nie zamawia mniej.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Czas dostawy (dni)",
      description: "Liczba dni od zamówienia do dostawy.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Preferowany dostawca",
      description:
        "Uzupełnianie zapasów zamawia najpierw u tego dostawcy. Dla jednego produktu tylko jeden dostawca może być preferowany.",
    },
    validFrom: {
      label: "Ważna od",
      description:
        "Pierwszy dzień obowiązywania ceny. Puste pole: obowiązuje już teraz.",
    },
    validTo: {
      label: "Ważna do",
      description:
        "Ostatni dzień obowiązywania ceny. Puste pole: bez daty końcowej.",
    },
    search: {
      label: "Szukaj",
      description: "Dostawca, produkt lub kod produktu u dostawcy.",
      placeholder: "Szukaj cen",
    },
    includeArchived: {
      label: "Pokaż zarchiwizowane",
      description: "Pokaż też zarchiwizowane ceny.",
    },
    priceId: {
      label: "Cena dostawcy",
      description: "Cena dostawcy do zmiany.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Dostawca",
    productName: "Produkt",
    isActive: "Aktywna",
    canWrite: "Możesz edytować",
    total: "Ceny",
  },
  list: {
    title: "Cenniki dostawców",
    titleShort: "Cenniki dostawców",
    description:
      "Ile każdy dostawca bierze za produkt, od jakiej ilości i jak szybko dostarcza.",
    success: {
      title: "Cenniki dostawców wczytane",
      description: "Ceny dostawców są aktualne.",
    },
    widget: {
      import: "Importuj DATANORM",
      add: "Dodaj cenę dostawcy",
      edit: "Edytuj",
      archive: "Archiwizuj",
      empty:
        "Brak cen dostawców. Dodaj pierwszą, żeby zamówienia zakupu i uzupełnianie zapasów wiedziały, ile płacić.",
      preferred: "Preferowany",
      archived: "Zarchiwizowana",
      expired: "Wygasła",
      fromQuantity: "od {{quantity}}",
      leadTime: "{{days}} dni",
      validRange: "{{from}} do {{to}}",
      validFromOnly: "od {{from}}",
      validToOnly: "do {{to}}",
      always: "Bezterminowo",
      noCompany: "Nie należysz jeszcze do żadnej firmy.",
      panelTitle: "Cenniki dostawców",
    },
  },
  create: {
    title: "Dodaj cenę dostawcy",
    titleShort: "Nowa cena dostawcy",
    description:
      "Zapisz, ile dostawca bierze za produkt. Korzystają z tego pozycje zamówień zakupu i uzupełnianie zapasów.",
    success: {
      title: "Cena dostawcy zapisana",
      description: "Nowe pozycje zamówień dla tego produktu dostaną tę cenę.",
    },
  },
  update: {
    title: "Edytuj cenę dostawcy",
    titleShort: "Edytuj cenę",
    description: "Zmień cenę, ilość, czas dostawy lub okres ważności.",
    success: {
      title: "Cena dostawcy zaktualizowana",
      description: "Zmiana dotyczy nowych pozycji zamówień zakupu.",
    },
  },
  archive: {
    title: "Archiwizuj cenę dostawcy",
    titleShort: "Archiwizuj",
    description: "Ta cena nie będzie już używana w nowych zamówieniach.",
    consequence:
      "Istniejące zamówienia zakupu zachowują swoje ceny. Nowe pozycje i uzupełnianie zapasów pominą tę cenę.",
    success: {
      title: "Cena dostawcy zarchiwizowana",
      description: "Nowe zamówienia nie używają już tej ceny.",
    },
  },
  widget: {
    back: "Wstecz",
    cancel: "Anuluj",
    create: "Zapisz cenę",
    save: "Zapisz zmiany",
    more: "Kod dostawcy, ilość minimalna i daty",
  },
  datanorm: {
    title: "Import katalogu DATANORM",
    titleShort: "DATANORM",
    description:
      "Wczytaj artykuły, ceny i grupy towarowe swojej hurtowni. Przed zapisem widzisz, co się zmieni.",
    enter: "Importuj",
    entered: "Zaimportowano",
    version: "Wersja DATANORM",
    articles: "Artykuły",
    changeNew: "Nowe",
    changePrice: "Nowa cena",
    changeSame: "Bez zmian",
    changeArchived: "Zarchiwizowane",
    changeNumber: "Nowy numer",
    charset: "Kodowanie",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Odczytano jako {{charset}}. Sprawdź polskie i niemieckie znaki na liście poniżej.",
    tiers: "Ceny progowe",
    categories: "Grupy towarowe",
    unknown: "Nieznane artykuły",
    withoutPrice: "Bez ceny",
    withoutListPrice: "Bez ceny katalogowej",
    withoutDiscount: "Bez rabatu",
    missingGroups: "Grupy rabatowe bez rabatu",
    unreadable: "Nieczytelne wiersze",
    choose: "Wybierz pliki",
    other: "Wybierz inne pliki",
    done: "Katalog zaimportowany.",
    show: "Pokaż ceny dostawcy",
    summary: "Wynik",
    check: "Co się zmieni",
    nothing: "Nic się nie zmienia.",
    noteDiscount:
      "Artykuły z ceną katalogową, ale bez rabatu: {{count}} (grupy: {{groups}}). Nowe zapiszą się z ceną katalogową. Dodaj plik .RAB, aby dostać swoją cenę.",
    noteListPrice:
      "Nowe artykuły bez ceny katalogowej: {{count}}. Ich cena sprzedaży to 0, dopóki jej nie ustawisz.",
    notePrice: "Nowe artykuły bez ceny, pominięte: {{count}}.",
    noteUnknown:
      "Wiersze cen dla artykułów, których ten dostawca jeszcze nie przysłał: {{count}}. Najpierw zaimportuj DATANORM.001.",
    noteUnreadable: "Nieczytelne wiersze, pominięte: {{count}} ({{lines}})",
    noteKept:
      "Nazwy i ceny sprzedaży istniejących produktów zostają bez zmian.",
    unit: "Jednostka",
    listPrice: "Cena katalogowa",
    yourPrice: "Twoja cena",
    change: "Zmiana",
    more: "Widać pierwsze artykuły: {{count}}.",
    import: "Importuj teraz",
    entering: "Importowanie…",
    files: {
      label: "Pliki DATANORM",
      description:
        "Pliki z hurtowni: DATANORM.001 oraz, jeśli je masz, .RAB, .WRG i DATPREIS. Wybierz wszystkie naraz.",
    },
    success: {
      title: "Pliki odczytane",
      description: "Wynik pokazuje, co się zmieniło.",
    },
    errors: {
      tooLarge: "Pliki są za duże lub jest ich za dużo. Importuj mniej naraz.",
      notDatanorm: "To nie są pliki DATANORM 4 ani 5.",
      noArticles: "W plikach nie ma artykułów ani cen.",
      partial:
        "Import przerwał się w połowie. Zaimportuj te same pliki jeszcze raz: nic nie zostanie dodane podwójnie.",
      tooMany: "Ponad {{max}} artykułów. Importuj katalog w częściach.",
    },
  },
  errors: {
    validation: {
      title: "Sprawdź cenę",
      description: "Brakuje co najmniej jednego pola lub jest ono niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby zarządzać cenami dostawców.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Potrzebujesz uprawnień do edycji zakupów w tej firmie.",
    },
    notFound: {
      title: "Nie znaleziono ceny dostawcy",
      description: "Ta cena dostawcy nie istnieje lub należy do innej firmy.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać ceny dostawcy. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ktoś w międzyczasie zmienił tę cenę. Odśwież stronę i spróbuj ponownie.",
    },
    vendorNotFound:
      "Ten dostawca nie istnieje, jest nieaktywny lub należy do innej firmy.",
    productNotFound: "Ten produkt nie istnieje lub należy do innej firmy.",
    invalidValidity:
      "Data końcowa nie może być wcześniejsza niż data początkowa.",
    noCompany: "Nie należysz jeszcze do żadnej firmy.",
  },
};
